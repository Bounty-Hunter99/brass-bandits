// Brass Bandits card pool: four suits, one heist chain, one counter cycle.
// Every card is priced for the 3-energy turn: 0-cost chain links, 2-cost haymakers.
// Gun cracks Smoke, Smoke smothers Dynamite, Dynamite blows Loot open,
// Loot buys off the Gun. Counter hits deal +2 through the lane.
export const SUITS = {
  gun:      { name: 'GUN',      icon: '🔫', color: '#39c2d7', beats: 'smoke' },
  dynamite: { name: 'DYNAMITE', icon: '🧨', color: '#ff5c47', beats: 'loot' },
  loot:     { name: 'LOOT',     icon: '💰', color: '#57d977', beats: 'gun' },
  smoke:    { name: 'SMOKE',    icon: '💨', color: '#b18cff', beats: 'dynamite' },
};
export const CHAIN = ['gun', 'dynamite', 'loot'];
export const ART = {
  gun: 'assets/art-gun.jpg', dynamite: 'assets/art-dynamite.jpg',
  loot: 'assets/art-loot.jpg', smoke: 'assets/art-smoke.jpg', duel: 'assets/art-duel.jpg',
};
// kind: attack (pick a lane) | skill (instant). Fields: dmg block gold draw heal
// vuln (rival takes +vuln per hit) weak (intent -weak) fuse (intent delayed) energy
export const CARDS = [
  { id:'pocket-pistol', name:'Pocket Pistol', suit:'gun', cost:1, kind:'attack', dmg:7, text:'Deal 7. If first card this turn, deal +3.', firstBonus:3 },
  { id:'quick-draw', name:'Quick Draw', suit:'gun', cost:0, kind:'attack', dmg:4, draw:1, text:'Deal 4. Draw 1.' },
  { id:'six-shooter', name:'Six-Shooter', suit:'gun', cost:2, kind:'attack', dmg:11, text:'Deal 11 through the lane.' },
  { id:'dead-or-alive', name:'Dead or Alive', suit:'gun', cost:2, kind:'attack', dmg:10, art:'duel', text:'Deal 10. If rival under 15 HP, gain 10 gold.', bounty:10 },
  { id:'ricochet', name:'Ricochet', suit:'gun', cost:1, kind:'attack', dmg:5, splash:4, text:'Deal 5, and 4 to the next lane over.' },
  { id:'sharpshooter', name:'Sharpshooter', suit:'gun', cost:1, kind:'attack', dmg:6, vuln:1, text:'Deal 6. Rival Vulnerable +1.' },
  { id:'dynamite-run', name:'Dynamite Run', suit:'dynamite', cost:2, kind:'attack', dmg:12, vuln:1, text:'Deal 12. Rival Vulnerable +1.' },
  { id:'blow-the-valve', name:'Blow the Valve', suit:'dynamite', cost:1, kind:'attack', dmg:6, laneBonus:5, text:'Deal 6, +5 more in the Engine Car.' },
  { id:'powder-keg', name:'Powder Keg', suit:'dynamite', cost:2, kind:'attack', dmg:8, splash:8, text:'Deal 8, and 8 to the next lane over.' },
  { id:'short-fuse', name:'Short Fuse', suit:'dynamite', cost:0, kind:'attack', dmg:5, self:2, text:'Deal 5. Take 2 yourself. Worth it.' },
  { id:'nitro-express', name:'Nitro Express', suit:'dynamite', cost:3, kind:'attack', dmg:18, text:'Deal 18. The whole car feels it.' },
  { id:'crack-the-safe', name:'Crack the Safe', suit:'dynamite', cost:1, kind:'attack', dmg:5, gold:9, text:'Deal 5. Gain 9 gold from the wreck.' },
  { id:'grab-and-go', name:'Grab & Go', suit:'loot', cost:1, kind:'skill', gold:8, draw:1, text:'Gain 8 gold. Draw 1.' },
  { id:'saddle-bags', name:'Saddle Bags', suit:'loot', cost:0, kind:'skill', gold:5, text:'Gain 5 gold.' },
  { id:'brass-compass', name:'Brass Compass', suit:'loot', cost:1, kind:'skill', gold:4, draw:2, text:'Gain 4 gold. Draw 2. Points at money.' },
  { id:'pay-the-crew', name:'Pay the Crew', suit:'loot', cost:2, kind:'skill', gold:-6, block:10, heal:4, text:'Pay 6 gold: gain 10 Block, heal 4.' },
  { id:'gold-rush', name:'Gold Rush', suit:'loot', cost:2, kind:'skill', gold:14, energy:1, text:'Gain 14 gold and 1 Energy.' },
  { id:'fort-pass', name:'Fort Pass', suit:'loot', cost:1, kind:'skill', block:7, gold:4, text:'Gain 7 Block and 4 gold.' },
  { id:'smoke-bomb', name:'Smoke Bomb', suit:'smoke', cost:0, kind:'skill', block:5, weak:3, text:'Gain 5 Block. Rival intent -3.' },
  { id:'vanishing-act', name:'Vanishing Act', suit:'smoke', cost:1, kind:'skill', block:8, draw:1, text:'Gain 8 Block. Draw 1.' },
  { id:'cut-the-fuse', name:'Cut the Fuse', suit:'smoke', cost:1, kind:'skill', fuse:1, block:4, text:'Delay the rival intent a turn. Gain 4 Block.' },
  { id:'dust-devil', name:'Dust Devil', suit:'smoke', cost:1, kind:'attack', dmg:6, weak:2, text:'Deal 6. Rival intent -2.' },
  { id:'iron-plating', name:'Iron Plating', suit:'smoke', cost:2, kind:'skill', block:14, text:'Gain 14 Block. Riveted, not painted.' },
  { id:'last-stand', name:'Last Stand', suit:'gun', cost:3, kind:'attack', dmg:14, art:'duel', text:'Deal 14. +6 more if you are under half HP.', desperado:6 },
];
export const byId = Object.fromEntries(CARDS.map(c => [c.id, c]));
export const STARTER = ['pocket-pistol','pocket-pistol','quick-draw','six-shooter','dynamite-run',
  'blow-the-valve','short-fuse','grab-and-go','saddle-bags','brass-compass','smoke-bomb','smoke-bomb',
  'vanishing-act','dust-devil','fort-pass'];
export const RELICS = [
  { id:'brass-compass-r', icon:'🧭', name:'Brass Compass', text:'Heist Chain pays +6 extra gold.' },
  { id:'iron-spurs', icon:'⭐', name:'Iron Spurs', text:'First attack each turn deals +3.' },
  { id:'powder-horn', icon:'🧨', name:'Powder Horn', text:'Dynamite cards deal +2.' },
  { id:'lucky-coin', icon:'🪙', name:'Lucky Coin', text:'Start each duel with 6 Block.' },
  { id:'extra-holster', icon:'🔫', name:'Extra Holster', text:'+1 Energy every turn.' },
  { id:'wanted-poster', icon:'📜', name:'Wanted Poster', text:'Rivals start Vulnerable +1.' },
];
export const STOPS = [
  { name:'Dusty Gulch', icon:'🌵', rival:'Ada "Cactus" Ruiz', title:'Queen of the Gulch', hp:34, atk:7,
    lanes:[['Engine Car',8,6],['Cargo Car',10,10],['Passenger Car',8,8]] },
  { name:'Red Rock', icon:'🪨', rival:'Tomás Redfeather', title:'The Red Rock Toll', hp:42, atk:8,
    lanes:[['Engine Car',10,8],['Cargo Car',12,12],['Passenger Car',10,9]] },
  { name:'Coyote Pass', icon:'🚂', rival:'Silas Vance', title:'Rival Bandit', hp:52, atk:10,
    lanes:[['Engine Car',12,10],['Cargo Car',14,14],['Passenger Car',11,11]] },
  { name:'Whiskey Flats', icon:'🥃', rival:'Ma Delaney', title:'She Owns the Flats', hp:60, atk:11,
    lanes:[['Engine Car',14,12],['Cargo Car',16,16],['Passenger Car',13,13]] },
  { name:"Bandit's Fort", icon:'💀', rival:'The Brass King', title:'Your Face, His Crown', hp:74, atk:13,
    lanes:[['Engine Car',16,14],['Cargo Car',18,20],['Passenger Car',15,15]] },
];
