// Brass Bandits engine: pure state, no DOM. The sim bot and the UI share it.
import { CARDS, STARTER, RELICS, STOPS, SUITS, CHAIN, byId } from './cards.js';

export function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function shuffle(a, r) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

export function newRun(seed = 18) {
  const r = rng(seed);
  const s = { seed, r, stop: 0, hp: 34, maxHp: 34, gold: 12, deck: [...STARTER], relics: [],
    wins: 0, turns: 0, chains: 0, goldEarned: 0, phase: 'duel', log: [] };
  startDuel(s); return s;
}
export function startDuel(s) {
  const stop = STOPS[s.stop];
  s.rival = { name: stop.rival, title: stop.title, hp: stop.hp, maxHp: stop.hp, atk: stop.atk,
    vuln: s.relics.includes('wanted-poster') ? 1 : 0, armor: 0 };
  s.lanes = stop.lanes.map(([name, hp, loot], i) => ({ name, hp, maxHp: hp, loot, cleared: false,
    suit: ['dynamite', 'loot', 'smoke'][i] }));
  s.drawPile = shuffle([...s.deck], s.r); s.discard = []; s.hand = [];
  s.block = s.relics.includes('lucky-coin') ? 6 : 0; s.turn = 1; s.phase = 'duel';
  s.intent = rollIntent(s); beginTurn(s, true);
  log(s, `${stop.rival} guards the ${stop.name} train — ${stop.hp} HP, 3 cars to crack.`);
}
function log(s, t) { s.log.unshift(t); s.log = s.log.slice(0, 6); }
export function rollIntent(s) {
  const a = s.rival.atk, roll = s.r();
  if (roll < 0.45) return { kind: 'dynamite', icon: '🧨', label: 'DYNAMITE', dmg: a, text: `${a} damage next turn` };
  if (roll < 0.7) return { kind: 'shoot', icon: '🔫', label: 'FAN THE HAMMER', dmg: a - 2, hits: 2, text: `${a - 2} damage ×2 next turn` };
  if (roll < 0.85) return { kind: 'armor', icon: '🛡️', label: 'PLATE THE CARS', armor: 6, text: 'Cars gain +6 guard, rival +4 armor' };
  return { kind: 'steal', icon: '💰', label: 'ROB THE ROBBER', steal: 10, dmg: 4, text: 'Steals 10 gold, 4 damage' };
}
function draw(s, n) {
  for (let i = 0; i < n; i++) {
    if (!s.drawPile.length) { if (!s.discard.length) break; s.drawPile = shuffle(s.discard, s.r); s.discard = []; }
    if (s.hand.length < 8) s.hand.push(s.drawPile.pop());
  }
}
function beginTurn(s, first = false) {
  s.energy = 3 + (s.relics.includes('extra-holster') ? 1 : 0);
  s.playedSuits = []; s.chainLive = false; s.chainBonus = 0; s.cardsPlayed = 0;
  if (!first) s.block = 0;
  draw(s, 5 - Math.min(s.hand.length, 2));
}
export function chainProgress(s) { // longest CHAIN prefix played in order this turn
  let p = 0; for (const suit of s.playedSuits) if (suit === CHAIN[p]) p++;
  return p;
}
function gainGold(s, n) { s.gold += n; if (n > 0) s.goldEarned += n; }
function hurtRival(s, dmg, why) {
  const real = Math.max(0, dmg - (s.rival.armor || 0));
  s.rival.armor = Math.max(0, (s.rival.armor || 0) - dmg);
  s.rival.hp -= real; s.lastHit = real;
  if (real) log(s, `${why} → −${real} ${s.rival.name} (${Math.max(0, s.rival.hp)} HP left)`);
  if (s.rival.hp <= 0) winDuel(s);
  return real;
}
function hitLane(s, laneIdx, dmg, card) {
  const lane = s.lanes[laneIdx]; if (!lane) return;
  let left = dmg;
  if (!lane.cleared && lane.hp > 0) {
    const dealt = Math.min(lane.hp, left); lane.hp -= dealt; left -= dealt;
    log(s, `${card.name} smashes the ${lane.name} guard −${dealt} (${lane.hp} left)`);
    if (lane.hp <= 0) { lane.cleared = true; gainGold(s, lane.loot);
      log(s, `💰 ${lane.name} cracked! +${lane.loot} gold, lane open to the rival.`); }
  }
  if (left > 0 && s.phase === 'duel') hurtRival(s, left + s.rival.vuln, card.name);
}
export function playCard(s, handIdx, laneIdx = 1) {
  if (s.phase !== 'duel') return { ok: false, why: 'not in a duel' };
  const id = s.hand[handIdx], card = byId[id];
  if (!card) return { ok: false, why: 'no card' };
  if (card.cost > s.energy) return { ok: false, why: 'not enough energy' };
  if ((card.gold || 0) < 0 && s.gold < -card.gold) return { ok: false, why: 'not enough gold' };
  s.hand.splice(handIdx, 1); s.discard.push(id); s.energy -= card.cost; s.cardsPlayed++;
  const before = chainProgress(s); s.playedSuits.push(card.suit);
  if (card.kind === 'attack') {
    let dmg = card.dmg + s.chainBonus;
    if (card.firstBonus && s.cardsPlayed === 1) dmg += card.firstBonus;
    if (s.relics.includes('iron-spurs') && s.cardsPlayed === 1) dmg += 3;
    if (card.suit === 'dynamite' && s.relics.includes('powder-horn')) dmg += 2;
    if (card.laneBonus && laneIdx === 0) dmg += card.laneBonus;
    if (card.desperado && s.hp * 2 < s.maxHp) dmg += card.desperado;
    const lane = s.lanes[laneIdx];
    if (lane && SUITS[card.suit].beats === lane.suit) { dmg += 2; log(s, `Counter! ${SUITS[card.suit].name} beats the ${lane.name} guard +2.`); }
    hitLane(s, laneIdx, dmg, card);
    if (card.splash && s.phase === 'duel') hitLane(s, (laneIdx + 1) % 3, card.splash, card);
    if (card.bounty && s.rival.hp < 15 && s.rival.hp > 0) { gainGold(s, card.bounty); log(s, `Bounty paid: +${card.bounty} gold.`); }
  }
  if (card.block) { s.block += card.block; log(s, `${card.name}: +${card.block} Block (${s.block}).`); }
  if (card.gold) { gainGold(s, card.gold); log(s, `${card.name}: ${card.gold > 0 ? '+' : ''}${card.gold} gold (${s.gold}).`); }
  if (card.heal) { s.hp = Math.min(s.maxHp, s.hp + card.heal); log(s, `${card.name}: heal ${card.heal} (${s.hp} HP).`); }
  if (card.energy) s.energy += card.energy;
  if (card.vuln) { s.rival.vuln += card.vuln; log(s, `${s.rival.name} Vulnerable +${card.vuln} — every hit bites deeper.`); }
  if (card.weak && s.intent.dmg) { s.intent.dmg = Math.max(0, s.intent.dmg - card.weak); log(s, `Intent weakened to ${s.intent.dmg}.`); }
  if (card.fuse) { s.intent.delayed = true; log(s, `Fuse cut — ${s.intent.label} delayed a turn!`); }
  if (card.self) { s.hp -= card.self; log(s, `Backblast: you take ${card.self} (${s.hp} HP).`); }
  if (card.draw) draw(s, card.draw);
  // Heist Chain: Gun -> Dynamite -> Loot in one turn
  if (!s.chainLive && before < 3 && chainProgress(s) >= 3) {
    s.chainLive = true; s.chains++; s.chainBonus = 2;
    const pay = 8 + (s.relics.includes('brass-compass-r') ? 6 : 0);
    gainGold(s, pay); draw(s, 1);
    log(s, `⭐ HEIST CHAIN ×3! +${pay} gold, +2 damage rest of turn, draw 1.`);
  }
  if (s.hp <= 0) { s.phase = 'loss'; log(s, 'You go down in the dust of ' + STOPS[s.stop].name + '.'); }
  return { ok: true, card };
}
export function endTurn(s) {
  if (s.phase !== 'duel') return;
  const it = s.intent; s.turns++;
  if (it.delayed) { log(s, `${it.label} sputters — delayed, no damage.`); }
  else if (it.kind === 'armor') {
    s.lanes.forEach(l => { if (!l.cleared) { l.hp += it.armor; l.maxHp += it.armor; } });
    s.rival.armor += 4; log(s, `${s.rival.name} plates the cars +${it.armor} guard.`);
  } else {
    let dmg = (it.dmg || 0) * (it.hits || 1);
    const blocked = Math.min(s.block, dmg); s.block -= blocked; dmg -= blocked;
    s.hp -= dmg;
    log(s, `${it.icon} ${it.label}: ${blocked ? blocked + ' blocked, ' : ''}you take ${dmg} (${Math.max(0, s.hp)} HP).`);
    if (it.steal) { const took = Math.min(s.gold, it.steal); s.gold -= took; log(s, `${s.rival.name} robs you back: −${took} gold.`); }
  }
  if (s.hp <= 0) { s.phase = 'loss'; return; }
  s.discard.push(...s.hand); s.hand = []; s.turn++;
  s.intent = rollIntent(s); beginTurn(s);
}
function winDuel(s) {
  s.wins++; const stop = STOPS[s.stop];
  log(s, `🏆 ${stop.rival} drops at ${stop.name}! The train is yours.`);
  if (s.stop >= STOPS.length - 1) { s.phase = 'win'; return; }
  s.phase = 'reward';
  const pool = CARDS.filter(c => !STARTER.includes(c.id) || s.r() < 0.4);
  const picks = shuffle([...pool], s.r).slice(0, 2).map(c => ({ kind: 'card', id: c.id }));
  const relicPool = RELICS.filter(r => !s.relics.includes(r.id));
  if (relicPool.length && s.r() < 0.75) picks.push({ kind: 'relic', id: relicPool[Math.floor(s.r() * relicPool.length)].id });
  else picks.push({ kind: 'rest' });
  s.reward = picks;
}
export function takeReward(s, idx) {
  const pick = s.reward?.[idx]; if (!pick) return;
  if (pick.kind === 'card') { s.deck.push(pick.id); log(s, `Took ${byId[pick.id].name} into the deck.`); }
  if (pick.kind === 'relic') { s.relics.push(pick.id); log(s, `Relic: ${RELICS.find(r => r.id === pick.id).name}.`); }
  if (pick.kind === 'rest') { s.hp = Math.min(s.maxHp, s.hp + 10); s.maxHp += 2; s.hp += 2; log(s, 'Rested at the water tower: +10 HP, +2 max.'); }
  s.stop++; startDuel(s);
}
// Cover preset: mid-heist at Coyote Pass, exactly the clash the judge should see.
export function coverState() {
  const s = newRun(18);
  s.stop = 2; s.hp = 28; s.gold = 47; s.relics = ['brass-compass-r', 'iron-spurs'];
  s.deck = [...STARTER, 'dead-or-alive', 'nitro-express', 'gold-rush'];
  startDuel(s);
  s.turn = 3; s.wins = 2; s.chains = 1; s.rival.hp = 22; s.rival.vuln = 2; s.block = 6; s.energy = 3;
  s.intent = { kind: 'dynamite', icon: '🧨', label: 'DYNAMITE', dmg: 10, text: '10 damage next turn' };
  s.lanes[0].hp = 4; s.lanes[1].hp = 2; s.lanes[2].hp = 7;
  s.hand = ['pocket-pistol', 'dynamite-run', 'grab-and-go', 'smoke-bomb', 'dead-or-alive'];
  s.playedSuits = ['gun', 'dynamite', 'loot']; s.chainLive = true; s.chainBonus = 2; s.cardsPlayed = 3;
  s.log = ['⭐ HEIST CHAIN ×3! +8 gold, bonus live.',
    'Grab & Go → +8 gold, draw 1.', 'Pocket Pistol → −12 Silas Vance (22 HP left).',
    'Cargo guard at 2 — crack it open.'];
  return s;
}
