// Brass Bandits balance sim + engine unit checks. node tools/sim.mjs
import { newRun, playCard, endTurn, takeReward, chainProgress } from '../game/src/engine.js';
import { byId, STOPS } from '../game/src/cards.js';

let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}`); };

// unit: chain Gun->Dynamite->Loot pays and draws
{
  const s = newRun(3); s.lanes.forEach(l=>l.hp=99); s.hand = ['pocket-pistol', 'short-fuse', 'saddle-bags']; s.energy = 3;
  const gold0 = s.gold;
  playCard(s, 0, 1); playCard(s, 0, 1); playCard(s, 0, 1);
  check('heist chain x3 triggers', s.chainLive && s.chains === 1);
  check('chain pays 8 + loot card 5', s.gold === gold0 + 13);
}
// unit: counter +2 (gun beats smoke guard on passenger lane)
{
  const s = newRun(4); s.hand = ['six-shooter']; s.energy = 3;
  const hp0 = s.lanes[2].hp; playCard(s, 0, 2);
  check('counter hit deals 11+2 to guard/overflow', hp0 - s.lanes[2].hp + (STOPS[0].hp - s.rival.hp) >= 13 - s.rival.vuln);
}
// unit: lane crack pays loot, overflow hits rival
{
  const s = newRun(5); s.hand = ['nitro-express']; s.energy = 3; s.lanes[1].hp = 3;
  const gold0 = s.gold, rival0 = s.rival.hp; playCard(s, 0, 1);
  check('cracked lane pays loot', s.lanes[1].cleared && s.gold === gold0 + s.lanes[1].loot);
  check('overflow hits rival', s.rival.hp < rival0);
}
// unit: intent weakened + delayed
{
  const s = newRun(6); s.intent = { kind: 'dynamite', icon: '🧨', label: 'DYNAMITE', dmg: 10, text: '' };
  s.hand = ['smoke-bomb', 'cut-the-fuse']; s.energy = 3;
  playCard(s, 0); check('smoke weakens intent 10->7', s.intent.dmg === 7);
  playCard(s, 0); const hp0 = s.hp; endTurn(s);
  check('cut fuse delays intent damage', s.hp === hp0);
}
// unit: unaffordable card refused
{
  const s = newRun(7); s.hand = ['nitro-express']; s.energy = 1;
  check('unaffordable refused', playCard(s, 0, 1).ok === false);
}

// greedy bot: chain-aware, answers big intents, focuses weakest lane
function botTurn(s) {
  let guard = 0;
  while (s.phase === 'duel' && guard++ < 20) {
    const playable = s.hand.map((id, i) => [byId[id], i]).filter(([c]) =>
      c.cost <= s.energy && ((c.gold || 0) >= 0 || s.gold >= -c.gold));
    if (!playable.length) break;
    const prog = chainProgress(s);
    const wantSuit = ['gun', 'dynamite', 'loot'][prog];
    playable.sort((a, b) => score(b[0]) - score(a[0]));
    function score(c) {
      let v = (c.dmg || 0) * 1.4 + (c.block || 0) + (c.gold || 0) * 0.35 + (c.draw || 0) * 2.5
        + (c.heal || 0) * 1.2 + (c.vuln || 0) * 3 + (c.weak || 0) * 1.1 + (c.fuse ? 5 : 0) - c.cost;
      if (c.suit === wantSuit && !s.chainLive) v += 6;
      if ((s.intent.dmg || 0) >= 9 && (c.weak || c.fuse)) v += 6;
      if (s.hp < 12 && c.block) v += 4;
      return v;
    }
    const [card, idx] = playable[0];
    if (score(card) <= 0) break;
    let lane = 1, best = 1e9;
    s.lanes.forEach((l, i) => { const key = l.cleared ? -1 : l.hp; if (key < best) { best = key; lane = i; } });
    if (!playCard(s, idx, lane).ok) break;
  }
  if (s.phase === 'duel') endTurn(s);
}
function campaign(seed) {
  const s = newRun(seed); let guard = 0;
  while (s.phase !== 'win' && s.phase !== 'loss' && guard++ < 400) {
    if (s.phase === 'reward') {
      const relic = s.reward.findIndex(p => p.kind === 'relic');
      takeReward(s, s.hp < 14 ? s.reward.findIndex(p => p.kind === 'rest') >= 0
        ? s.reward.findIndex(p => p.kind === 'rest') : 0 : relic >= 0 ? relic : 0);
    } else botTurn(s);
  }
  return s;
}
const N = 1000; let clears = 0, winsSum = 0, chains = 0, gold = 0;
const reach = [0, 0, 0, 0, 0];
for (let i = 0; i < N; i++) {
  const s = campaign(1000 + i);
  if (s.phase === 'win') clears++;
  winsSum += s.wins; chains += s.chains; gold += s.gold;
  for (let k = 0; k < 5; k++) if (s.wins > k || s.stop > k) reach[k]++;
}
console.log(`\nbot campaign x${N}: clear ${(clears / N * 100).toFixed(1)}% · avg stops robbed ${(winsSum / N).toFixed(2)}/5`);
console.log(`reach stop: ${reach.map((r, i) => `${STOPS[i].name} ${(r / N * 100).toFixed(0)}%`).join(' · ')}`);
console.log(`avg chains ${(chains / N).toFixed(1)} · avg final gold ${(gold / N).toFixed(0)}`);
check('campaign clear rate sane (5-70%)', clears / N > 0.05 && clears / N < 0.7);
console.log(`\nunit ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
