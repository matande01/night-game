// "לילה לבן": survive the crowd from 23:00 to 06:00. Weapons fire by themselves; the player only moves and picks upgrades.
MUSIC = 'intrigue';
openSave('gtb-night1', { coins: 0, meta: {}, own: ['main'], who: 'main', won: [], best: {}, kills: {}, supers: [], games: 0, night: 0, taught: false });
const DAY = 420, MAXLV = 6, HELPMAX = 5, SLOTS = 4;
let G = null, state = 'menu', Z = 1, shake = 0, flash = 0;

// ---------- a night ----------
const meta = k => save.meta[k] || 0;
function begin(night, demo) {
  const who = save.who;
  G = { night, N: NIGHTS[night], demo, t: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, hp: 0, max: 0, lv: 1, xp: 0, w: {}, sup: {}, cool: {}, h: {}, foes: [], shots: [], gems: [], drops: [], nums: [], bits: [], zones: [], rings: [], kills: 0, coins: 0, spawn: 0.5, boss: 0, bossOn: null, ringAt: 48, treat: 26, ang: 0, beam: 0, hurtT: 0, dice: meta('dice'), life: meta('life'), pend: 0, chest: 0, ended: 0, endless: false, id: 0, seenKills: {}, warn: 0, look: { x: 0, y: 0 }, dmgBy: {} };
  G.w[HEROES[who].start] = 1; G.max = maxHp(); G.hp = G.max;
  shake = flash = 0; hush();
}
const help = k => G.h[k] || 0;
const maxHp = () => 100 + meta('hp') * 12 + help('pillow') * 20;
const power = () => (1 + help('pepper') * 0.12) * (1 + meta('dmg') * 0.06), area = () => 1 + help('lens') * 0.11, pace = () => 1 - help('coffee') * 0.08;
const speed = () => 148 * (1 + help('sock') * 0.09) * (1 + meta('speed') * 0.04) * (save.who === 'girl' ? 1.1 : 1);
const need = l => Math.floor(4 + l * 4 + l * l * 0.52);
const hour = () => Math.min(6, Math.floor(G.t / 60));
const tough = () => { const m = G.t / 60; return (1 + m * 0.24 + m * m * 0.055) * G.N.hard * (G.endless ? 1 + (G.t - DAY) / 90 : 1); };
const viewW = () => W / Z, viewH = () => H / Z;

function addFoe(k, x, y, o = {}) { const F = FOES[k], hp = F.hp * tough() * (o.elite ? 7 : 1) * (F.boss ? 0.62 : 1); const f = { k, F, x, y, hp, max: hp, r: F.r * (o.elite ? 1.5 : 1), k2: o.elite ? 1.5 : 1, a: 0, kx: 0, ky: 0, cd: {}, hit: 0, bite: 0, slow: 0, ph: Math.random() * 9, t: rnd(0, 3), id: ++G.id, ...o }; G.foes.push(f); return f; }
function edge() { // a point just outside the screen
  const a = Math.random() * TAU, r = Math.hypot(viewW(), viewH()) / 2 + 40; let x = Math.cos(a) * r, y = Math.sin(a) * r; x = clamp(x, -viewW() / 2 - 45, viewW() / 2 + 45); y = clamp(y, -viewH() / 2 - 45, viewH() / 2 + 45); return [G.x + x, G.y + y];
}
const roll = mix => { let s = 0; for (const k in mix) s += mix[k]; s *= Math.random(); for (const k in mix) if ((s -= mix[k]) <= 0) return k; return Object.keys(mix)[0]; };
function director(dt) {
  const m = G.t / 60; G.spawn -= dt;
  if (G.spawn <= 0 && G.foes.length < 170) { G.spawn = 1 / (1.35 + m * 1.05 + (G.endless ? 3 : 0)); const k = roll(G.N.mix[hour()]), n = k === 'ant' || k === 'mite' ? 1 + Math.floor(Math.random() * (1.5 + m * 0.4)) : 1, [x, y] = edge(); for (let i = 0; i < n; i++) addFoe(k, x + rnd(-30, 30), y + rnd(-30, 30)); }
  if (G.t > G.ringAt) { // once a minute something unusual
    G.ringAt += 60; const kind = Math.floor(m) % 3; if (!G.demo) warn(['מקיפים אותך!', 'נחיל זבובים!', 'משהו גדול הגיע!'][kind]);
    if (kind === 0) { const n = 20 + Math.floor(m * 3), r = Math.min(viewW(), viewH()) * 0.62; for (let i = 0; i < n; i++) addFoe(G.night === 0 ? 'ant' : 'mite', G.x + Math.cos(i / n * TAU) * r, G.y + Math.sin(i / n * TAU) * r); }
    if (kind === 1) { const a = Math.random() * TAU, n = 16 + Math.floor(m * 3); for (let i = 0; i < n; i++) { const f = addFoe('fly', G.x + Math.cos(a) * (viewH() * 0.6 + rnd(0, 150)) + rnd(-90, 90), G.y + Math.sin(a) * (viewH() * 0.6 + rnd(0, 150)) + rnd(-90, 90)); f.run = a + Math.PI; f.sp = 205; f.t = -9; } }
    if (kind === 2) { const [x, y] = edge(); addFoe(roll(G.N.mix[hour()]), x, y, { elite: true }); }
  }
  const b = BOSSES[G.boss]; if (b && G.t > b[0] && !G.endless) { G.boss++; const [x, y] = edge(), f = addFoe(b[1], x, y); G.bossOn = f; if (!G.demo) { warn(f.F.name + '!'); fx('sting', 0.9); say(f.F.say, 2); shake = 0.4; } }
  if (G.endless && G.t > G.nextBoss) { G.nextBoss += 60; const [x, y] = edge(); G.bossOn = addFoe(pickA(['bossRoach', 'bossMite', 'bossRat']), x, y); warn('עוד אחת!'); }
  if (G.t > G.treat) { G.treat += rnd(24, 34); const a = Math.random() * TAU, r = Math.min(viewW(), viewH()) * 0.42; G.drops.push({ k: roll({ tea: G.hp < G.max * 0.5 ? 6 : 2, magnet: 1.6, bomb: 1.3, coin: 2 }), x: G.x + Math.cos(a) * r, y: G.y + Math.sin(a) * r, t: 0 }); }
}
const pickA = a => a[Math.floor(Math.random() * a.length)];
function warn(s) { G.warnS = s; G.warn = 2; }

// ---------- damage ----------
function hurt(f, d, w, kx = 0, ky = 0) {
  if (f.dead) return; const crit = Math.random() < 0.08; d *= power() * (crit ? 2 : 1) * rnd(0.9, 1.1); f.hp -= d; f.hit = 0.1; G.dmgBy[w] = (G.dmgBy[w] || 0) + d; const m = f.F.boss ? 0.08 : f.elite ? 0.25 : 1; f.kx += kx * m; f.ky += ky * m;
  if (G.nums.length < 34) G.nums.push({ x: f.x + rnd(-8, 8), y: f.y - f.r, v: Math.round(d), t: 0, c: crit }); if (f.hp <= 0) kill(f);
}
function kill(f) {
  f.dead = true; G.kills++; G.seenKills[f.k] = (G.seenKills[f.k] || 0) + 1; const col = { germ: '#93cf2b', fly: '#5b6a63', worm: '#f3e6d0', beetle: '#d9622f', bossRat: '#8fc436' }[f.k] || '#a85c2a';
  for (let i = 0, n = f.F.boss ? 40 : f.elite ? 18 : 6; i < n && G.bits.length < 170; i++) { const a = Math.random() * TAU, s = rnd(40, f.F.boss ? 340 : 170); G.bits.push({ x: f.x, y: f.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: rnd(2, 5), c: i % 3 ? col : '#fff', t: rnd(0.25, 0.55) }); }
  if (G.zones.length < 60 && !f.F.boss) G.zones.push({ k: 'splat', x: f.x, y: f.y, r: f.r * 0.8, t: 0, life: 5, c: col, a: Math.random() * 6 });
  fx(f.r > 18 ? 'crunch' : 'squish', 0.32, rnd(0.85, 1.25), 0.07);
  gem(f.x, f.y, f.F.xp * (f.elite ? 8 : 1)); if (Math.random() < 0.035 || f.elite) G.drops.push({ k: 'coin', x: f.x + 12, y: f.y, t: 0 });
  if (f.F.split && !f.elite) for (let i = 0; i < 2; i++) addFoe(f.F.split, f.x + rnd(-14, 14), f.y + rnd(-14, 14));
  if (f.F.boss) { G.drops.push({ k: 'chest', x: f.x, y: f.y, t: 0 }); if (G.bossOn === f) G.bossOn = null; G.coins += 40; shake = 0.6; fx('boom', 1); if (!G.demo) { warn('פחות חרדה אחת!'); say('win', 1); } } else if (f.elite) G.drops.push({ k: 'chest', x: f.x, y: f.y, t: 0 });
}
function gem(x, y, v) { if (G.gems.length > 220) { const g = G.gems[Math.floor(Math.random() * 60)]; g.v += v; return; } G.gems.push({ x, y, v, t: Math.random() * 6, pull: 0 }); }
function hitMe(d, f) {
  if (G.hurtT > 0 || G.ended) return; d *= (1 + G.t / 60 * 0.09) * (0.75 + G.N.hard * 0.25) * (1 - help('pot') * 0.11) * (save.who === 'skeptic' ? 0.88 : 1); G.hp -= d; G.hurtT = 0.22; flash = 0.35; shake = Math.max(shake, 0.12); fx('thud', 0.55, rnd(0.9, 1.1), 0.15); buzz(25);
  if (!G.demo) { const p = G.hp / G.max; if (p < 0.2) say('up90', 0); else if (p < 0.35) say('up80', 0); else if (Math.random() < 0.1) say(pickA(['lo', 'od', 'pillow4']), 0); }
  if (G.hp <= 0) { if (G.demo) { G.hp = G.max; return; } if (G.life > 0) { G.life--; G.hp = G.max * 0.6; G.hurtT = 2; blast(999, 'הצלצול העיר אותך!'); return; } G.hp = 0; G.ended = 0.01; fx('boom', 0.9); hush(); say('lo', 2); buzz([80, 40, 160]); }
}
function blast(d, s) { G.rings.push({ x: G.x, y: G.y, r: 10, max: Math.hypot(viewW(), viewH()) * 0.6, c: '#a3e635', t: 0, sp: 900 }); for (const f of G.foes) if (Math.abs(f.x - G.x) < viewW() * 0.6 && Math.abs(f.y - G.y) < viewH() * 0.6) hurt(f, f.F.boss ? 150 : d / power(), 'bomb'); shake = 0.45; fx('boom', 0.9); if (s) warn(s); }

// ---------- weapons ----------
const nearest = (x, y, max = 1e9, skip) => { let b = null, d = max * max; for (const f of G.foes) { if (f.dead || (skip && skip.has(f))) continue; const q = (f.x - x) ** 2 + (f.y - y) ** 2; if (q < d) { d = q; b = f; } } return b; };
const seen = f => Math.abs(f.x - G.x) < viewW() / 2 + 10 && Math.abs(f.y - G.y) < viewH() / 2 + 10;
/** true when this weapon may damage this creature again */
const may = (f, w, gap) => { if ((f.cd[w] || 0) > G.t) return false; f.cd[w] = G.t + gap; return true; };
const touch = (f, x, y, r) => (f.x - x) ** 2 + (f.y - y) ** 2 < (f.r + r) ** 2;
function weapons(dt) {
  const A = area(), P = pace();
  for (const w in G.w) {
    const W_ = WEAPONS[w], l = G.w[w] - 1, S = !!G.sup[w], n = W_.n[l], d = W_.dmg[l]; G.cool[w] = (G.cool[w] || 0) - dt; const go = G.cool[w] <= 0;
    if (w === 'slipper' && go) { const used = new Set(); for (let i = 0, c = S ? 5 : n; i < c; i++) { const f = nearest(G.x, G.y, 420, used) || nearest(G.x, G.y, 420); if (!f) break; used.add(f); const a = Math.atan2(f.y - G.y, f.x - G.x) + (i ? rnd(-0.12, 0.12) : 0); G.shots.push({ k: 'slipper', x: G.x, y: G.y, vx: Math.cos(a) * 440, vy: Math.sin(a) * 440, r: 15 * A * (S ? 1.8 : 1), d: S ? 50 : d, t: 0, out: S ? 0.6 : 0.42, S, id: ++G.id, aim: S ? f : null }); } if (used.size) { G.cool[w] = W_.cd * P * (S ? 0.8 : 1); fx('whoosh', 0.22, rnd(1.2, 1.5), 0.1); } }
    if (w === 'spray' && go) { const f = nearest(G.x, G.y, 330); if (f) { const a = Math.atan2(f.y - G.y, f.x - G.x), c = S ? 20 : n; for (let i = 0; i < c; i++) { const b = S ? i / c * TAU : a + rnd(-0.36, 0.36), s = rnd(210, 330) * Math.sqrt(A); G.shots.push({ k: 'puff', x: G.x, y: G.y, vx: Math.cos(b) * s, vy: Math.sin(b) * s, r: 13, r1: rnd(24, 34) * A, d: S ? 22 : d, t: S ? 0 : -i * 0.035, life: 0.75, S }); } G.cool[w] = W_.cd * P * (S ? 0.75 : 1); tone(2400, 900, 0.22, 'sawtooth', 0.02); } }
    if (w === 'pan') { const c = S ? 6 : n, R = (S ? 98 : 74) * A; G.ang += dt * (S ? 4.2 : 3.3) / (0.6 + P * 0.4); for (let i = 0; i < c; i++) { const a = G.ang + i / c * TAU, x = G.x + Math.cos(a) * R, y = G.y + Math.sin(a) * R; for (const f of G.foes) if (!f.dead && touch(f, x, y, 19 * A) && may(f, 'pan' + (S ? '' : i), 0.4)) { hurt(f, S ? 42 : d, w, Math.cos(a) * 190, Math.sin(a) * 190); fx('slap', 0.18, rnd(1.1, 1.4), 0.1); } } }
    if (w === 'trap' && go) { for (let i = 0; i < n; i++) G.shots.push({ k: 'trap', x: G.x + (n > 1 || i ? rnd(-70, 70) : 0), y: G.y + (n > 1 || i ? rnd(-70, 70) : 0), vx: 0, vy: 0, r: 16, R: 66 * A * (S ? 1.6 : 1), d: S ? 200 : d, t: 0, life: 11, S }); G.cool[w] = W_.cd * P; }
    if (w === 'light') { const c = S ? 3 : 1, L = (S ? 250 : 185) * A, half = 0.2 + (S ? 0.05 : 0); if (S) G.beam += dt * 1.7; else { const f = nearest(G.x, G.y, L * 1.2); if (f) { let q = Math.atan2(f.y - G.y, f.x - G.x) - G.beam; q = Math.atan2(Math.sin(q), Math.cos(q)); G.beam += clamp(q, -dt * 4.5, dt * 4.5); } } for (const f of G.foes) { const dx = f.x - G.x, dy = f.y - G.y, q = Math.hypot(dx, dy); if (f.dead || q > L + f.r) continue; for (let i = 0; i < c; i++) { let a = Math.atan2(dy, dx) - G.beam - i / c * TAU; a = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); if (a < half + f.r / Math.max(q, 20)) { f.slow = 0.3; if (may(f, w, 0.25 * P)) hurt(f, S ? 26 : d, w); } } } }
    if (w === 'water' && go) { const c = S ? 6 : n, pool = G.foes.filter(f => !f.dead && seen(f)); if (pool.length) { for (let i = 0; i < c; i++) { const f = pickA(pool); G.shots.push({ k: 'water', x: f.x, y: f.y, vx: 0, vy: 0, r: 56 * A * (S ? 1.2 : 1), d: S ? 105 : d, t: -i * 0.09, life: 0.38, S }); } G.cool[w] = W_.cd * P; } }
    if (w === 'scream' && go && nearest(G.x, G.y, 260)) { G.rings.push({ x: G.x, y: G.y, r: 12, max: (S ? 250 : 125) * A, c: '#ffd23f', t: 0, sp: 480, d: S ? 95 : d, S, id: ++G.id }); G.cool[w] = W_.cd * P * (S ? 0.7 : 1); tone(700, 240, 0.28, 'sawtooth', 0.05); }
  }
}
function shots(dt) {
  for (const s of G.shots) {
    s.t += dt; if (s.t < 0) { if (s.k === 'puff') { s.x = G.x; s.y = G.y; } continue; }
    if (s.k === 'slipper') {
      if (s.aim && !s.aim.dead && s.t < s.out) { const a = Math.atan2(s.aim.y - s.y, s.aim.x - s.x); s.vx += Math.cos(a) * 2600 * dt; s.vy += Math.sin(a) * 2600 * dt; const q = Math.hypot(s.vx, s.vy); if (q > 520) { s.vx *= 520 / q; s.vy *= 520 / q; } }
      if (s.t > s.out) { const a = Math.atan2(G.y - s.y, G.x - s.x); s.vx += (Math.cos(a) * 520 - s.vx) * dt * 8; s.vy += (Math.sin(a) * 520 - s.vy) * dt * 8; if ((s.x - G.x) ** 2 + (s.y - G.y) ** 2 < 900 || s.t > 3) s.gone = 1; }
      for (const f of G.foes) if (!f.dead && touch(f, s.x, s.y, s.r) && may(f, 's' + (s.id % 12), 0.32)) { hurt(f, s.d, 'slipper', s.vx * 0.3, s.vy * 0.3); fx('slap', 0.3, rnd(0.9, 1.3), 0.06); }
    } else if (s.k === 'puff') { s.vx *= 1 - dt * 2.4; s.vy *= 1 - dt * 2.4; s.r += (s.r1 - s.r) * dt * 6; if (s.t > s.life) s.gone = 1; else for (const f of G.foes) if (!f.dead && touch(f, s.x, s.y, s.r * 0.8) && may(f, 'spray', 0.16)) hurt(f, s.d, 'spray', s.vx * 0.1, s.vy * 0.1); }
    else if (s.k === 'trap') {
      if (s.S) for (const f of G.foes) { const q = Math.hypot(f.x - s.x, f.y - s.y); if (!f.F.boss && q < 190 && q > 8) { f.x += (s.x - f.x) / q * 70 * dt; f.y += (s.y - f.y) / q * 70 * dt; } }
      if (s.t > s.life) s.gone = 1; else if (s.t > 0.35 && G.foes.some(f => !f.dead && touch(f, s.x, s.y, 13))) { s.gone = 1; G.zones.push({ k: 'boom', x: s.x, y: s.y, r: s.R, t: 0, life: 0.3 }); fx('crunch', 0.6, 0.8, 0.08); shake = Math.max(shake, 0.1); for (const f of G.foes) if (!f.dead && touch(f, s.x, s.y, s.R)) { const a = Math.atan2(f.y - s.y, f.x - s.x); hurt(f, s.d, 'trap', Math.cos(a) * 200, Math.sin(a) * 200); } }
    } else if (s.k === 'water' && s.t > s.life) { s.gone = 1; G.zones.push({ k: 'pool', x: s.x, y: s.y, r: s.r, t: 0, life: 2.4, d: s.d * 0.12 }); fx('splash', 0.3, rnd(0.9, 1.2), 0.1); for (const f of G.foes) if (!f.dead && touch(f, s.x, s.y, s.r)) hurt(f, s.d, 'water'); }
    else if (s.k === 'sting') { if (s.t > 4) s.gone = 1; else if ((s.x - G.x) ** 2 + (s.y - G.y) ** 2 < 24 ** 2) { s.gone = 1; hitMe(s.d); } }
    s.x += s.vx * dt; s.y += s.vy * dt;
  }
  G.shots = G.shots.filter(s => !s.gone);
  for (const z of G.zones) { z.t += dt; if (z.k === 'pool') for (const f of G.foes) if (!f.dead && touch(f, z.x, z.y, z.r * 0.8)) { f.slow = Math.max(f.slow, 0.1); if (may(f, 'pool', 0.4)) hurt(f, z.d, 'water'); } } G.zones = G.zones.filter(z => z.t < z.life);
  for (const r of G.rings) { r.t += dt; r.r += r.sp * dt; if (r.d) { r.x = G.x; r.y = G.y; for (const f of G.foes) if (!f.dead && !(f.cd['r'] === r.id) && touch(f, r.x, r.y, r.r)) { f.cd['r'] = r.id; const a = Math.atan2(f.y - r.y, f.x - r.x); hurt(f, r.d, 'scream', Math.cos(a) * 330, Math.sin(a) * 330); if (r.S) f.stun = 0.8; } } } G.rings = G.rings.filter(r => r.r < r.max);
}

// ---------- creatures ----------
function foes(dt) {
  const FS = G.foes, far = Math.max(viewW(), viewH()) * 0.95;
  for (const f of FS) {
    f.t += dt; f.hit = Math.max(0, f.hit - dt); f.slow = Math.max(0, f.slow - dt); f.bite -= dt; if (f.stun > 0) { f.stun -= dt; continue; }
    let dx = G.x - f.x, dy = G.y - f.y, q = Math.hypot(dx, dy) || 1, sp = (f.sp || f.F.sp) * (f.slow > 0 ? 0.6 : 1) * (1 + Math.min(0.25, G.t / 1700)), a = Math.atan2(dy, dx);
    if (q > far && !f.run) { if (f.F.boss) sp *= 2.4; else { const [x, y] = edge(); f.x = x; f.y = y; continue; } }
    if (f.run !== undefined) { a = f.run; if (f.t > -6 && q > far * 0.7) f.run = undefined, f.sp = 0, f.t = 0; }
    else if (f.F.wob) a += Math.sin(f.t * 5 + f.ph) * 0.8;
    else if (f.F.dash) { const c = f.t % 3; if (c > 2.55) sp *= 3.6; else if (c > 2.15) sp *= 0.1; }
    else if (f.F.shoot && q < 210) { sp *= 0.15; if (f.t > 2.6) { f.t = 0; sting(f, a, 170); } }
    if (f.F.boss) { const c = f.t % 6; if (f.k === 'bossRat') { if (c > 4 && c < 4.7) { sp = 0; f.tell = 1; f.dir = a; } else if (c >= 4.7 && c < 5.6) { f.tell = 0; a = f.dir; sp *= 5; } } else if (c > 4.6 && !f.did) { f.did = 1; f.tell = 0; if (f.k === 'bossRoach') { for (let i = 0; i < 6; i++) addFoe('roach', f.x + rnd(-40, 40), f.y + rnd(-40, 40)); fx('squish', 0.8, 0.7); } else { for (let i = 0; i < 14; i++) sting(f, i / 14 * TAU, 135); fx('whoosh', 0.8, 0.6); } } else if (c > 3.9 && c < 4.6) { f.tell = 1; sp *= 0.2; } if (c < 1) f.did = 0; }
    let da = a - f.a; da = Math.atan2(Math.sin(da), Math.cos(da)); f.a += da * Math.min(1, dt * 9);
    f.x += (Math.cos(a) * sp + f.kx) * dt; f.y += (Math.sin(a) * sp + f.ky) * dt; const k = 1 - Math.min(1, dt * 7); f.kx *= k; f.ky *= k;
    if (q < f.r + 17 && f.bite <= 0) { f.bite = 0.5; hitMe(f.F.dmg * (f.elite ? 1.4 : 1)); }
  }
  for (let i = 0; i < FS.length; i++) { const a = FS[i]; for (let j = i + 1; j < FS.length; j++) { const b = FS[j], dx = b.x - a.x, m = (a.r + b.r) * 0.82; if (dx > m || dx < -m) continue; const dy = b.y - a.y; if (dy > m || dy < -m) continue; const q = dx * dx + dy * dy; if (q >= m * m || q < 0.01) continue; const d = Math.sqrt(q), p = (m - d) * 0.22, wa = b.r / (a.r + b.r), ux = dx / d * p, uy = dy / d * p; a.x -= ux * wa; a.y -= uy * wa; b.x += ux * (1 - wa); b.y += uy * (1 - wa); } }
  G.foes = FS.filter(f => !f.dead);
}
const sting = (f, a, s) => G.shots.push({ k: 'sting', x: f.x, y: f.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: 6, d: f.F.boss ? 12 : 9, t: 0 });

function update(dt) {
  T += dt; voiceStep(dt); toastStep(dt); shake = Math.max(0, shake - dt); flash = Math.max(0, flash - dt * 1.2);
  if (!G || !['play', 'menu'].includes(state)) return;
  if (G.ended) { G.ended += dt; bitsStep(dt); if (G.ended > 1.3) finish(false); return; }
  G.t += dt; if (G.demo) { if (G.t > 330) G.t = 100; auto(); } G.hurtT -= dt; if (G.warn > 0) G.warn -= dt;
  const mv = G.demo || G.auto ? G.auto_ : stick(), s = speed(); G.vx += (mv[0] * s - G.vx) * Math.min(1, dt * 14); G.vy += (mv[1] * s - G.vy) * Math.min(1, dt * 14); G.x += G.vx * dt; G.y += G.vy * dt; if (Math.abs(mv[0]) > 0.15) G.face = Math.sign(mv[0]); G.walk = Math.hypot(mv[0], mv[1]) > 0.15; G.look.x += (mv[0] * 12 - G.look.x) * 0.15; G.look.y += (mv[1] * 10 - G.look.y) * 0.15;
  const m = maxHp(); if (m > G.max) { G.hp += m - G.max; G.max = m; } G.hp = Math.min(G.max, G.hp + help('pillow') * 0.35 * dt);
  director(dt); foes(dt); weapons(dt); shots(dt); G.foes = G.foes.filter(f => !f.dead);
  const reach = 76 * (1 + help('magnet') * 0.4);
  for (const g of G.gems) { const dx = G.x - g.x, dy = G.y - g.y, q = Math.hypot(dx, dy); if (q < reach || g.pull) { g.pull = Math.min(620, (g.pull || 120) + 900 * dt); g.x += dx / q * g.pull * dt; g.y += dy / q * g.pull * dt; if (q < 20) { g.gone = 1; G.xp += g.v; if (!G.demo && T - (lastFx.gem || 0) > 0.05) { lastFx.gem = T; G.gs = T - (G.gt || 0) < 0.5 ? Math.min(14, (G.gs || 0) + 1) : 0; G.gt = T; tone(520 * 1.06 ** G.gs, 780 * 1.06 ** G.gs, 0.07, 'sine', 0.1); } } } }
  G.gems = G.gems.filter(g => !g.gone);
  for (const d of G.drops) { d.t += dt; if ((d.x - G.x) ** 2 + (d.y - G.y) ** 2 < 36 ** 2) { d.gone = 1; take(d); } } G.drops = G.drops.filter(d => !d.gone && d.t < 70);
  bitsStep(dt); if (G.xp >= need(G.lv)) { G.xp -= need(G.lv); G.lv++; G.pend++; }
  if (G.demo || G.auto) { while (G.pend > 0) { G.pend--; const c = offers(); if (c[0]) apply(G.auto ? c.sort((a, b) => score(b) - score(a))[0] : c[0]); } if (G.chest) { G.chest = 0; openChest(); } }
  else if (G.chest) { G.chest = 0; chestCard(); } else if (G.pend > 0) { G.pend--; levelCard(); }
  if (G.t >= DAY && !G.endless && !G.demo) win();
}
const score = c => (c.w && G.w[c.w] ? 3 : c.w ? 2 : 0) + (c.h && Object.keys(G.w).some(w => WEAPONS[w].with === c.h) ? 2.5 : 0) + Math.random();
function bitsStep(dt) { for (const b of G.bits) { b.t -= dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= 0.94; b.vy *= 0.94; } G.bits = G.bits.filter(b => b.t > 0); for (const n of G.nums) n.t += dt; G.nums = G.nums.filter(n => n.t < 0.6); }
function take(d) {
  if (d.k === 'chest') { G.chest = 1; return; } fx('ding', 0.6); if (d.k === 'coin') { G.coins += Math.round(rnd(4, 9) * (1 + G.night * 0.4)); return; }
  if (d.k === 'tea') { G.hp = Math.min(G.max, G.hp + G.max * 0.35); if (!G.demo) { warn('תה קמומיל. נשימה.'); say('down', 0); } } if (d.k === 'magnet') for (const g of G.gems) g.pull = 200; if (d.k === 'bomb') blast(260, G.demo ? '' : 'ריסוס כללי!');
}
/** walks away from the crowd and toward gems: menu background and automatic tests */
function auto() {
  let x = 0, y = 0; for (const f of G.foes) { const dx = G.x - f.x, dy = G.y - f.y, q = Math.hypot(dx, dy) - f.r; if (q < 150) { const w = (f.F.boss ? 5 : 1) * 2600 / Math.max(100, q * q); x += dx / (q + f.r + 1) * w; y += dy / (q + f.r + 1) * w; } } for (const s of G.shots) if (s.k === 'sting') { const dx = G.x - s.x, dy = G.y - s.y, q = Math.hypot(dx, dy); if (q < 90) { x += -s.vy / 60; y += s.vx / 60; } }
  let b = null, bd = 1e9; for (const g of [...G.gems, ...G.drops]) { const q = (g.x - G.x) ** 2 + (g.y - G.y) ** 2; if (q < bd) { bd = q; b = g; } } if (b) { const q = Math.sqrt(bd) || 1; x += (b.x - G.x) / q * 0.55; y += (b.y - G.y) / q * 0.55; } const a = T * 0.4; x += Math.cos(a) * 0.2; y += Math.sin(a) * 0.2; const l = Math.hypot(x, y) || 1, o = G.auto_ || [0, 0], n = [x / l, y / l]; G.auto_ = [o[0] + (n[0] - o[0]) * 0.2, o[1] + (n[1] - o[1]) * 0.2];
}

// ---------- upgrades ----------
const canSuper = w => G.w[w] === MAXLV && help(WEAPONS[w].with) > 0 && !G.sup[w];
function offers(n = 3) {
  const L = [], ws = Object.keys(G.w), hs = Object.keys(G.h);
  for (const w in WEAPONS) { const l = G.w[w] || 0; if (canSuper(w)) L.push({ w, sup: 1, p: 50 }); else if (l ? l < MAXLV : ws.length < SLOTS) L.push({ w, p: l ? 3 : ws.length < 2 ? 3 : 1.7 }); }
  for (const h in HELPERS) { const l = help(h); if (l ? l < HELPMAX : hs.length < SLOTS) L.push({ h, p: l ? 1.7 : ws.some(w => WEAPONS[w].with === h) ? 2.4 : 1 }); }
  const out = []; while (out.length < n && L.length) { let s = L.reduce((a, c) => a + c.p, 0) * Math.random(), i = 0; while (i < L.length - 1 && (s -= L[i].p) > 0) i++; out.push(L.splice(i, 1)[0]); }
  if (!out.length) out.push({ tea: 1 }, { coin: 1 }); return out;
}
function apply(c) { if (c.sup) { G.sup[c.w] = 1; if (!G.demo && !save.supers.includes(c.w)) save.supers.push(c.w); } else if (c.w) G.w[c.w] = (G.w[c.w] || 0) + 1; else if (c.h) G.h[c.h] = help(c.h) + 1; else if (c.tea) G.hp = Math.min(G.max, G.hp + G.max * 0.4); else G.coins += 25; }
function change(c) { // what exactly this card adds
  if (c.tea) return 'עוד 40% עצבים, עכשיו'; if (c.coin) return '25 מטבעות'; if (c.h) return HELPERS[c.h].about; const W_ = WEAPONS[c.w], l = G.w[c.w] || 0; if (c.sup) return W_.supAbout; if (!l) return W_.about; const a = []; if (W_.n[l] > W_.n[l - 1] && c.w !== 'spray') a.push(`${W_.n[l]} בבת אחת`); a.push(`נזק ${W_.dmg[l - 1]} ← ${W_.dmg[l]}`); return a.join(', ');
}
const nameOf = c => c.tea ? 'תה קמומיל' : c.coin ? 'מטבעות' : c.sup ? WEAPONS[c.w].sup : c.w ? WEAPONS[c.w].name : HELPERS[c.h].name, iconOf = c => c.tea ? 'tea' : c.coin ? 'coin' : c.w || c.h;
function icon(c, k, sup) { const n = c.width; withCtx(c.getContext('2d'), () => { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, n, n); ctx.translate(n / 2, n / 2); ctx.scale(n / 112, n / 112); ctx.lineJoin = 'round'; if (sup) { ctx.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, r = i % 2 ? 42 : 56; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } fs('#ff9f43'); } ICON[k](); }); }
const icons = root => root.querySelectorAll('canvas[data-k]').forEach(c => icon(c, c.dataset.k, c.dataset.s === '1'));
const pips = (l, max) => `<div class="pips">${Array.from({ length: max }, (_, i) => `<i class="${i < l ? 'f' : i === l ? 'n' : ''}"></i>`).join('')}</div>`;
let cards = [];
function levelCard() { state = 'card'; dropStick(); fx('ding', 0.9, 1.1); $('lvt').textContent = `רמה ${G.lv}`; deal(); show('level'); if (Math.random() < 0.2) say(pickA(['tip', 'right', 'uright']), 0); }
function deal() {
  cards = offers(); $('cards').innerHTML = cards.map((c, i) => { const l = c.w ? G.w[c.w] || 0 : c.h ? help(c.h) : 0, pair = c.w && !c.sup ? [WEAPONS[c.w].with, WEAPONS[c.w].sup] : c.h ? (w => w && [w, WEAPONS[w].sup])(Object.keys(G.w).find(w => WEAPONS[w].with === c.h)) : null; return `<li><button data-i="${i}" class="up ${c.sup ? 'sup' : ''}"><canvas width="150" height="150" data-k="${iconOf(c)}" data-s="${c.sup ? 1 : 0}"></canvas><span><b>${nameOf(c)}${!l && (c.w || c.h) ? ' <em>חדש</em>' : ''}</b><small>${change(c)}</small>${c.sup || c.tea || c.coin ? '' : pips(l, c.w ? MAXLV : HELPMAX)}${pair ? `<small class="pair"><canvas width="50" height="50" data-k="${pair[0]}"></canvas>יחד: ${pair[1]}</small>` : ''}</span></button></li>`; }).join(''); icons($('cards'));
  $('reroll').hidden = !G.dice; $('reroll').textContent = `קלפים אחרים (${G.dice})`; G.dealt = T;
}
$('cards').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || state !== 'card') return; choose(+b.dataset.i); });
function choose(i) { const c = cards[i]; if (!c) return; apply(c); if (c.sup) { fx('boom', 0.7); say('win', 2); warn(nameOf(c) + '!'); } else fx('pop', 0.8); back(); }
$('reroll').addEventListener('click', () => { if (G.dice > 0) { G.dice--; fx('whoosh', 0.5); deal(); } });
function openChest() { const got = [], s = Object.keys(G.w).find(canSuper); if (s) { const c = { w: s, sup: 1 }; apply(c); got.push(c); } const n = s ? 1 : Math.random() < 0.25 ? 3 : 2; for (let i = 0; i < n; i++) { const c = offers(8).filter(c => !c.sup && (c.w ? G.w[c.w] : c.h ? G.h[c.h] : 1))[0] || { coin: 1 }; apply(c); got.push(c); } G.coins += 15; return got; }
function chestCard() { state = 'chest'; dropStick(); const got = openChest(); fx('boom', 0.6, 1.2); fx('ding', 0.9); $('got').innerHTML = got.map(c => `<li class="row"><canvas width="120" height="120" data-k="${iconOf(c)}" data-s="${c.sup ? 1 : 0}"></canvas><div><b>${nameOf(c)}</b><p>${c.sup ? WEAPONS[c.w].supAbout : c.w ? 'רמה ' + G.w[c.w] : c.h ? 'רמה ' + G.h[c.h] : '25 מטבעות'}</p></div></li>`).join(''); icons($('got')); if (got[0].sup) say('win', 2); show('chest'); }
function back() { G.hurtT = Math.max(G.hurtT, 0.7); if (G.chest) { G.chest = 0; return chestCard(); } if (G.pend > 0) { G.pend--; return levelCard(); } state = 'play'; show(null); }

// ---------- drawing ----------
const anim = {}, FR = 8;
function frames(k, scale) { // walk cycle rendered once per creature and size
  const q = Math.round(scale * DPR * Z * 20) / 20, id = k + q; if (anim[id]) return anim[id]; const F = FOES[k], R = (F.boss ? 100 : k === 'spider' || k === 'scorpion' ? 66 : k === 'roach' ? 84 : k === 'worm' ? 72 : 46), n = Math.ceil(R * 2 * q), all = [], white = [];
  for (let i = 0; i < FR; i++) { const c = document.createElement('canvas'); c.width = c.height = n; withCtx(c.getContext('2d'), () => { ctx.translate(n / 2, n / 2); ctx.scale(q, q); ART[k]({ t: i / FR * F.p, ph: 0 }); }); const w = document.createElement('canvas'); w.width = w.height = n; const x = w.getContext('2d'); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(255,255,255,.82)'; x.fillRect(0, 0, n, n); all.push(c); white.push(w); }
  return anim[id] = { all, white, s: R * 2 * q / DPR / Z };
}
const spr = {};
function pic(k, size, fn) { const q = Math.ceil(size * DPR * Z), id = k + q; if (spr[id]) return spr[id]; const c = document.createElement('canvas'); c.width = c.height = q; withCtx(c.getContext('2d'), () => { ctx.translate(q / 2, q / 2); ctx.scale(q / 112, q / 112); ctx.lineJoin = 'round'; fn(); }); return spr[id] = c; }
const stamp = (k, x, y, size, rot = 0, src_) => { const c = pic(k, size, src_ || ICON[k]); ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.drawImage(c, -size / 2, -size / 2, size, size); ctx.restore(); };
let tilePat = {};
function floor() {
  const w = WORLDS[G.N.w], s = 76, n = 4, id = G.N.w + '_' + Z + DPR; let c = tilePat[id];
  if (!c) { c = document.createElement('canvas'); const q = Math.round(s * n * DPR * Z); c.width = c.height = q; const rs = seeded(11); withCtx(c.getContext('2d'), () => { ctx.scale(q / (s * n), q / (s * n)); if (w.tile) { ctx.fillStyle = w.grout; ctx.fillRect(0, 0, s * n, s * n); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { rr(i * s + 1.5, j * s + 1.5, s - 3, s - 3, 6); fs(w.c[(i + j) % 2]); ctx.fillStyle = `rgba(255,255,255,${rs() * 0.09})`; ctx.fill(); line([i * s + 8, j * s + 5, i * s + s - 9, j * s + 5], 'rgba(255,255,255,.22)', 2); line([i * s + 7, j * s + s - 5, i * s + s - 7, j * s + s - 5], 'rgba(0,0,0,.16)', 2); } } else for (let i = 0; i < n; i++) for (let j = 0; j < n * 2; j++) { const y = j * s / 2, o = (i % 2) * s / 4; rr(i * s + 1, y + 1, s - 2, s / 2 - 2, 3); fs(['#7a5fb0', '#7056a6', '#765aac'][(i * 2 + j) % 3], w.grout, 2); svg(`M${i * s + 8} ${y + 13} q18 ${rs() * 8 - 4} 36 0 M${i * s + 26 + o / 3} ${y + 26} q14 ${rs() * 6 - 3} 32 0`, 'rgba(30,15,70,.22)', 2); } }); tilePat[id] = c; }
  const S = s * n, x0 = Math.floor((G.x - viewW() / 2 - 20) / S) * S, y0 = Math.floor((G.y - viewH() / 2 - 20) / S) * S; for (let x = x0; x < G.x + viewW() / 2 + 20; x += S) for (let y = y0; y < G.y + viewH() / 2 + 20; y += S) ctx.drawImage(c, x, y, S + 0.6, S + 0.6);
  const C = 250; for (let i = Math.floor((G.x - viewW() / 2) / C) - 1; i <= (G.x + viewW() / 2) / C + 1; i++) for (let j = Math.floor((G.y - viewH() / 2) / C) - 1; j <= (G.y + viewH() / 2) / C + 1; j++) { const h = Math.abs(Math.imul(i * 73856093 ^ j * 19349663, 2654435761)) , P = G.N.props; if (h % 10 < 4 || (!i && !j)) continue; const k = P[(h >> 4) % P.length], x = i * C + 60 + (h >> 8) % 130, y = j * C + 60 + (h >> 15) % 130; ell(x + 5, y + 9, 40, 34); fs('rgba(0,0,0,.2)'); stamp('p-' + k, x, y, 170, (h >> 6) % 628 / 100, () => { ctx.scale(0.66, 0.66); PROPS[k](); }); }
}
function draw() {
  if (!W || !G) return; const q = calmMotion ? 0 : shake * 22; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.save(); ctx.translate(W / 2 + rnd(-q, q), H / 2 + rnd(-q, q)); ctx.scale(Z, Z); ctx.translate(-G.x, -G.y); floor();
  for (const z of G.zones) { if (z.k === 'splat') { ctx.globalAlpha = Math.min(0.55, (z.life - z.t) * 0.3); for (let i = 0; i < 4; i++) { const a = z.a + i * 1.7; ell(z.x + Math.cos(a) * z.r * 0.5, z.y + Math.sin(a) * z.r * 0.4, z.r * (0.7 - i * 0.12), z.r * (0.5 - i * 0.08)); fs(z.c); } ctx.globalAlpha = 1; } else if (z.k === 'pool') { ctx.globalAlpha = Math.min(1, (z.life - z.t) * 1.4); ell(z.x, z.y, z.r, z.r * 0.82); fs('rgba(125,211,252,.5)', '#e0f5ff', 3); for (let i = 0; i < 4; i++) { const p = (T * 0.9 + i * 0.25) % 1; svg(`M${z.x - z.r * 0.5 + i * z.r * 0.33} ${z.y - p * 36} q-6 -9 0 -16`, `rgba(255,255,255,${0.7 - p * 0.7})`, 4); } ctx.globalAlpha = 1; } }
  if (G.w.light) { const S = G.sup.light, L = (S ? 250 : 185) * area(), h = S ? 0.25 : 0.2; for (let i = 0; i < (S ? 3 : 1); i++) { const a = G.beam + i / 3 * TAU, g = ctx.createRadialGradient(G.x, G.y, 20, G.x, G.y, L); g.addColorStop(0, 'rgba(255,244,170,.75)'); g.addColorStop(1, 'rgba(255,244,170,.06)'); ctx.beginPath(); ctx.moveTo(G.x, G.y); ctx.arc(G.x, G.y, L, a - h, a + h); ctx.closePath(); fs(g); } }
  for (const g of G.gems) { const b = Math.sin(T * 5 + g.t) * 2, s = g.v > 20 ? 9 : g.v > 4 ? 7 : 5.2, c = g.v > 20 ? '#ff6b9d' : g.v > 4 ? '#ffd23f' : '#6ee7d0'; ctx.beginPath(); ctx.moveTo(g.x, g.y - s * 1.35 + b); ctx.lineTo(g.x + s, g.y + b); ctx.lineTo(g.x, g.y + s * 1.35 + b); ctx.lineTo(g.x - s, g.y + b); ctx.closePath(); fs(c, INK, 2.4); }
  for (const d of G.drops) { if (d.t > 60 && Math.floor(T * 6) % 2) continue; const s = d.k === 'chest' ? 56 : d.k === 'coin' ? 28 : 44, y = d.y + Math.sin(T * 4) * 3; ell(d.x, d.y, s * 0.72, s * 0.72); fs('rgba(255,240,170,.28)'); stamp(d.k, d.x, y, s); }
  for (const s of G.shots) if (s.k === 'trap') { if (s.S) { ell(s.x, s.y, 50 + Math.sin(T * 6) * 6, 50 + Math.sin(T * 6) * 6); fs('rgba(255,190,90,.22)'); } stamp('trap', s.x, s.y, s.S ? 56 : 42); }
  const near = G.foes.filter(f => Math.abs(f.x - G.x) < viewW() / 2 + 90 && Math.abs(f.y - G.y) < viewH() / 2 + 90); ctx.fillStyle = 'rgba(0,0,0,.26)'; ctx.beginPath(); for (const f of near) { ctx.moveTo(f.x + f.r * 1.15, f.y + f.r * 0.5); ctx.ellipse(f.x, f.y + f.r * 0.5, f.r * 1.15, f.r * 0.8, 0, 0, TAU); } ctx.fill();
  for (const f of near) {
    const k = f.F.k * f.k2; if (f.elite) { ell(f.x, f.y, f.r * 1.6 + Math.sin(T * 6) * 3, f.r * 1.6 + Math.sin(T * 6) * 3); fs('rgba(255,210,63,.35)', '#ffd23f', 3); } if (f.tell) { ell(f.x, f.y, f.r * 1.7, f.r * 1.7); fs(`rgba(239,68,68,${0.25 + Math.sin(T * 30) * 0.15})`, '#ef4444', 4); }
    ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.a); if (f.F.p) { const A = frames(f.k, k), c = (f.hit > 0.03 ? A.white : A.all)[Math.floor((f.t + 9) * (f.slow > 0 ? 0.6 : 1) / f.F.p * FR + f.ph) & 7]; ctx.drawImage(c, -A.s / 2, -A.s / 2, A.s, A.s); } else { ctx.scale(k, k); if (f.hit > 0.03) ctx.filter = 'none', ctx.globalAlpha = 0.6; ART[f.k]({ t: f.t + f.ph, ph: 0 }); } ctx.restore();
    if (f.stun > 0) for (let i = 0; i < 3; i++) { const a = T * 5 + i * 2.1; ell(f.x + Math.cos(a) * 14, f.y - f.r + Math.sin(a) * 5, 3, 3); fs('#ffd23f', INK, 1.5); }
    if (f.elite) { rr(f.x - 26, f.y - f.r - 18, 52, 8, 4); fs(INK); rr(f.x - 24, f.y - f.r - 16, 48 * clamp(f.hp / f.max, 0.05, 1), 4, 2); fs('#ef4444'); }
  }
  hero();
  if (G.w.pan) { const S = G.sup.pan, c = S ? 6 : WEAPONS.pan.n[G.w.pan - 1], R = (S ? 98 : 74) * area(); for (let i = 0; i < c; i++) { const a = G.ang + i / c * TAU; stamp('pan', G.x + Math.cos(a) * R, G.y + Math.sin(a) * R, 54 * area(), a + 1.5); } }
  for (const s of G.shots) { if (s.t < 0) continue; if (s.k === 'slipper') stamp('slipper', s.x, s.y, s.r * 3.4, s.t * 16); else if (s.k === 'puff') { ctx.globalAlpha = clamp((s.life - s.t) * 2, 0, 0.6); ell(s.x, s.y, s.r, s.r); fs(s.S ? '#a7f3d0' : '#c9f7a0'); ell(s.x - s.r * 0.25, s.y - s.r * 0.3, s.r * 0.5, s.r * 0.4); fs('#fff'); ctx.globalAlpha = 1; } else if (s.k === 'water') { const p = s.t / s.life; ell(s.x, s.y, s.r * p, s.r * 0.82 * p); fs('rgba(125,211,252,.4)', '#7dd3fc', 3); stamp('water', s.x + 22, s.y - 110 + p * 40, 52, -0.9); svg(`M${s.x} ${s.y - 90 + p * 40} L${s.x} ${s.y - 70 + p * 66}`, '#bfe9ff', 11); } else if (s.k === 'sting') { ell(s.x, s.y, 9, 9); fs('#a3e635', INK, 3); ell(s.x - 2, s.y - 3, 3, 2); fs('#fff'); } }
  for (const z of G.zones) if (z.k === 'boom') { const p = z.t / z.life; ell(z.x, z.y, z.r * (0.5 + p * 0.5), z.r * (0.5 + p * 0.5)); fs(`rgba(255,226,120,${0.7 * (1 - p)})`, `rgba(255,120,60,${1 - p})`, 8 * (1 - p) + 1); }
  for (const r of G.rings) { const p = r.r / r.max; ell(r.x, r.y, r.r, r.r); fs(`rgba(255,240,170,${0.16 * (1 - p)})`, r.c, 9 * (1 - p) + 2); }
  for (const b of G.bits) { ell(b.x, b.y, b.r, b.r); fs(b.c); }
  ctx.textAlign = 'center'; ctx.direction = 'ltr'; ctx.lineJoin = 'round'; for (const n of G.nums) { ctx.font = `900 ${n.c ? 23 : 15}px Rubik`; ctx.globalAlpha = clamp((0.6 - n.t) * 5, 0, 1); ctx.lineWidth = 4; ctx.strokeStyle = INK; const y = n.y - n.t * 40; ctx.strokeText(n.v, n.x, y); ctx.fillStyle = n.c ? '#ffd23f' : '#fff'; ctx.fillText(n.v, n.x, y); } ctx.globalAlpha = 1; ctx.restore();
  // the night itself: dark at the edges, turning orange before sunrise
  const dawn = clamp((G.t - DAY + 70) / 70, 0, 1), g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.24, W / 2, H / 2, Math.hypot(W, H) * 0.56); g.addColorStop(0, 'rgba(255,220,150,.07)'); g.addColorStop(0.5, `rgba(${24 + dawn * 220},${18 + dawn * 110},${64 - dawn * 10},${0.4 - dawn * 0.18})`); g.addColorStop(1, `rgba(${10 + dawn * 235},${8 + dawn * 90},${40},${0.86 - dawn * 0.5})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (flash > 0) { ctx.fillStyle = `rgba(239,68,68,${flash * 0.6})`; ctx.fillRect(0, 0, W, H); }
  if (state === 'menu') { const m = ctx.createLinearGradient(0, 0, 0, H); m.addColorStop(0, 'rgba(14,10,46,.86)'); m.addColorStop(0.42, 'rgba(14,10,46,.12)'); m.addColorStop(0.6, 'rgba(14,10,46,.12)'); m.addColorStop(1, 'rgba(14,10,46,.86)'); ctx.fillStyle = m; ctx.fillRect(0, 0, W, H); return; }
  if (G.warn > 0 && state === 'play') { const k = Math.min(1, (2 - G.warn) / 0.14), f = Math.min(W * 0.092, 50) * (0.5 + 0.5 * k); ctx.globalAlpha = clamp(G.warn * 3, 0, 1); ctx.font = `900 ${f}px Rubik`; ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.lineWidth = f * 0.28; ctx.strokeStyle = INK; ctx.strokeText(G.warnS, W / 2, H * 0.3); ctx.fillStyle = '#ffd23f'; ctx.fillText(G.warnS, W / 2, H * 0.3); ctx.globalAlpha = 1; }
  if (st.on && state === 'play') { ell(st.x0, st.y0, 52, 52); fs('rgba(255,255,255,.12)', 'rgba(255,255,255,.4)', 4); ell(st.x0 + st.dx * 40, st.y0 + st.dy * 40, 24, 24); fs('rgba(255,255,255,.65)', INK, 4); }
  hud();
}
function hero() {
  if (G.ended > 0.5) return; const p = G.hp / G.max, size = 74; if (G.hurtT > 0 && G.hurtT > 0.25 && Math.floor(T * 16) % 2) return; ell(G.x, G.y + 27, 24, 9); fs('rgba(0,0,0,.35)');
  drawBrain({ who: save.who, x: G.x, y: G.y - 4, size, t: T, air: 1, walk: G.walk, flip: false, mood: G.ended || p < 0.3 ? 'panicked' : G.hurtT > 0 ? 'panicked' : 'annoyed', look: G.look, talk: talk && talk.who === save.who, hat: G.h.pot ? 'pot' : '' });
  if (state !== 'menu') { rr(G.x - 27, G.y + 36, 54, 10, 5); fs(INK); if (p > 0) { rr(G.x - 25, G.y + 38, Math.max(6, 50 * p), 6, 3); fs(p < 0.3 ? '#ef4444' : p < 0.6 ? '#ffb02e' : '#5ddc8f'); } }
}
const shown = {}, set = (id, v) => { if (shown[id] !== v) { shown[id] = v; $(id).textContent = v; } }, wide = (id, p) => { p = Math.round(clamp(p, 0, 1) * 200) / 2; if (shown[id] !== p) { shown[id] = p; $(id).style.width = p + '%'; } };
function hud() {
  if (state === 'menu') return; const m = Math.floor(G.t) + 23 * 60; set('clock', G.endless ? 'בוקר +' + Math.floor(G.t - DAY) : `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`); set('lv', G.lv); set('kills', num(G.kills)); set('coins', num(G.coins)); wide('xp', G.xp / need(G.lv));
  const key = JSON.stringify([G.w, G.h, G.sup]); if (shown.bag !== key) { shown.bag = key; const one = (k, l, max, s) => `<li class="${s ? 's' : ''}"><canvas width="72" height="72" data-k="${k}"></canvas><b>${s ? '★' : l === max ? 'מלא' : l}</b></li>`; $('bag').innerHTML = `<ul>${Object.entries(G.w).map(([k, l]) => one(k, l, MAXLV, G.sup[k])).join('')}</ul><ul>${Object.entries(G.h).map(([k, l]) => one(k, l, HELPMAX)).join('')}</ul>`; icons($('bag')); }
  const b = G.bossOn; if (shown.boss !== (b ? b.id : 0)) { shown.boss = b ? b.id : 0; $('boss').classList.toggle('on', !!b); if (b) $('bossn').textContent = b.F.name; } if (b) wide('bosshp', b.hp / b.max);
}

// ---------- screens ----------
function menu() { state = 'menu'; G = null; begin(save.night, true); G.t = 100; for (const w of ['slipper', 'pan', 'light']) G.w[w] = 3; show('menu'); $('hud').classList.remove('on'); vol = 0.16; const b = save.best[save.night]; $('nights').innerHTML = NIGHTS.map((n, i) => { const open = !i || save.won.includes(i - 1); return `<button data-n="${i}" aria-pressed="${i === save.night}" ${open ? '' : 'disabled'}>${n.name}<small>${save.won.includes(i) ? 'שרדת' : open ? 'עוד לא' : 'נעול'}</small></button>`; }).join(''); $('record').textContent = b ? `השיא כאן: ${clockAt(b.t)}, ${num(b.k)} יצורים` : 'להחזיק מעמד עד 06:00.'; $('shopn').textContent = num(save.coins) + ' מטבעות'; $('bookn').textContent = `${Object.keys(save.kills).length} מתוך ${Object.keys(FOES).length}`; }
const clockAt = t => t >= DAY ? '06:00' : (m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`)(Math.floor(t) + 23 * 60);
$('nights').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; save.night = +b.dataset.n; store(); fx('pop', 0.5); menu(); });
function start() { begin(save.night); state = 'play'; show(null); $('hud').classList.add('on'); vol = 0.22; for (const k in shown) delete shown[k]; say(pickA(['scratch', 'someone', 'listen']), 2); warn(NIGHTS[save.night].name); if (!save.taught) { $('hint').classList.add('on'); setTimeout(() => $('hint').classList.remove('on'), 5000); save.taught = true; store(); } }
function pause() { if (state !== 'play' || G.ended) return; state = 'pause'; dropStick(); hush(); vol = 0.08; $('build').innerHTML = $('bag').innerHTML; icons($('build')); $('left').textContent = G.endless ? 'כבר בוקר. מה אתה עדיין עושה ער?' : `עוד ${Math.ceil((DAY - G.t) / 60)} דקות עד הבוקר`; show('pause'); }
function win() { G.won = true; for (const f of [...G.foes]) { f.hp = 0; kill(f); } G.bossOn = null; G.coins += 120 + 80 * G.night; if (!save.won.includes(G.night)) { save.won.push(G.night); G.first = true; } store(); finish(true); }
function finish(won) {
  state = 'over'; dropStick(); vol = 0.1; $('hud').classList.remove('on'); const b = save.best[G.night] || { t: 0, k: 0 }, rec = G.t > b.t + 0.5 || (G.t >= b.t && G.kills > b.k); if (rec) save.best[G.night] = { t: Math.floor(G.t), k: G.kills }; store();
  $('overt').textContent = won ? 'בוקר טוב. שרדת.' : G.won ? 'נגמר הכוח.' : pickA(['נרדמת להם.', 'נגמרו העצבים.', 'עוד חרדה לאוסף!']); $('final').textContent = G.won && !won ? `06:00 +${Math.floor(G.t - DAY)}` : clockAt(G.t); $('facts').innerHTML = `${num(G.kills)} יצורים, רמה ${G.lv}<br><span class="coin">+${num(G.coins)}</span>`;
  const tot = Object.values(G.dmgBy).reduce((a, v) => a + v, 0) || 1; $('dmg').innerHTML = Object.entries(G.dmgBy).filter(([k]) => WEAPONS[k]).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => `<li><i style="width:${v / tot * 100}%"></i><span>${G.sup[k] ? WEAPONS[k].sup : WEAPONS[k].name}</span><b dir="ltr">${num(v)}</b></li>`).join('');
  $('overbest').textContent = G.first && G.night < 2 ? `נפתח לילה חדש: ${NIGHTS[G.night + 1].name}` : rec && save.games ? 'שיא חדש!' : ''; $('stay').hidden = !won; $('copybox').hidden = true; show('over'); face($('overpic').getContext('2d'), save.who, T, false, won ? 'relieved' : 'panicked'); if (won) { fx('ding', 1); say('baby', 2); } else say(pickA(['od', 'protein', 'pillow1']), 1);
}
function stay() { G.endless = true; G.nextBoss = G.t + 25; G.hp = G.max; state = 'play'; show(null); $('hud').classList.add('on'); vol = 0.22; hush(); warn('נשארים ערים!'); }
function bank() { if (!G || G.demo || G.banked) return; G.banked = true; save.games++; save.coins += Math.round(G.coins * (1 + meta('coins') * 0.15)); for (const k in G.seenKills) save.kills[k] = (save.kills[k] || 0) + G.seenKills[k]; store(); }
function shop() {
  $('purse').textContent = num(save.coins); show('shop'); $('heroes').innerHTML = Object.entries(HEROES).map(([k, h]) => { const own = save.own.includes(k); return `<button data-r="${k}" aria-pressed="${save.who === k}" class="${own || save.coins >= h.cost ? '' : 'no'}"><canvas width="170" height="170"></canvas><b>${h.name}</b><small>${h.about}</small>${own ? '' : `<span class="coin">${num(h.cost)}</span>`}</button>`; }).join('');
  $('heroes').querySelectorAll('button').forEach(b => withCtx(b.firstChild.getContext('2d'), () => drawBrain({ who: b.dataset.r, x: 85, y: 90, size: 150, t: 1, mood: 'annoyed' })));
  $('metas').innerHTML = Object.entries(METAS).map(([k, m]) => { const l = meta(k), max = m.max || 5, c = l < max ? price(k) : 0; return `<li class="row"><canvas width="120" height="120" data-k="${m.icon}"></canvas><div><b>${m.name}</b><p>${m.about}</p>${pips(l, max)}</div><button data-u="${k}" ${c && save.coins >= c ? '' : 'disabled'}>${c ? `<span class="coin">${num(c)}</span>` : 'מלא'}</button></li>`; }).join(''); icons($('metas'));
}
const price = k => Math.round(METAS[k].cost * Math.pow(1.75, meta(k)) / 10) * 10;
$('shop').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const { r, u } = b.dataset, s = $('shop').querySelector('.scroll'), y = s.scrollTop; if (r) { if (!save.own.includes(r)) { const c = HEROES[r].cost; if (save.coins < c) { toast(`חסרים ${num(c - save.coins)} מטבעות`); return fx('thud', 0.4); } save.coins -= c; save.own.push(r); } save.who = r; } else if (u) { const c = price(u); if (save.coins < c || meta(u) >= (METAS[u].max || 5)) return; save.coins -= c; save.meta[u] = meta(u) + 1; } else return; fx('ding', 0.7); store(); shop(); s.scrollTop = y; });
function book() { show('book'); $('beasts').innerHTML = Object.entries(FOES).map(([k, F]) => { const n = save.kills[k] || 0; return `<li class="${n ? '' : 'no'}"><canvas width="150" height="150" data-b="${k}"></canvas><b>${n ? F.name : '???'}</b><small>${num(n)}</small></li>`; }).join(''); $('beasts').querySelectorAll('canvas').forEach(c => { const x = c.getContext('2d'), k = c.dataset.b; face(x, k, 0.4, false); if (!save.kills[k]) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = '#2a2450'; x.fillRect(0, 0, 150, 150); } }); $('combos').innerHTML = Object.entries(WEAPONS).map(([k, w]) => { const s = save.supers.includes(k); return `<li class="row"><canvas width="120" height="120" data-k="${k}" data-s="${s ? 1 : 0}"></canvas><div><b>${s ? w.sup : w.name + ' + ' + HELPERS[w.with].name}</b><p>${s ? w.supAbout : 'רמה 6 עם העזר הנכון. מה יצא?'}</p></div><canvas width="120" height="120" data-k="${w.with}"></canvas></li>`; }).join(''); icons($('combos')); }

const on = (id, f) => $(id).addEventListener('click', () => { fx('pop', 0.5); f(); });
on('go', start); on('shopb', shop); on('shopx', menu); on('bookb', book); on('bookx', menu); on('pauseb', pause); on('resume', () => { state = 'play'; vol = 0.22; show(null); }); on('restart', () => { bank(); start(); }); on('quit', () => { bank(); menu(); }); on('again', () => { bank(); start(); }); on('home', () => { bank(); menu(); }); on('stay', stay); on('chestok', back);
$('copy').addEventListener('click', () => copyText(`לילה לבן, ${NIGHTS[G.night].name}: ${G.won ? 'שרדתי עד הבוקר' : 'החזקתי עד ' + clockAt(G.t)}, ${num(G.kills)} יצורים. מי עוקף?`, $('copy'))); toggles();

// ---------- input: a stick appears wherever the finger lands ----------
const st = { on: false, id: -1, x0: 0, y0: 0, dx: 0, dy: 0 }, keys = {};
function dropStick() { st.on = false; st.dx = st.dy = 0; }
cv.addEventListener('pointerdown', e => { if (state !== 'play' || st.on) return; st.on = true; st.id = e.pointerId; st.x0 = e.clientX; st.y0 = e.clientY; st.dx = st.dy = 0; });
addEventListener('pointermove', e => { if (!st.on || e.pointerId !== st.id) return; let x = e.clientX - st.x0, y = e.clientY - st.y0; const q = Math.hypot(x, y); if (q > 52) { st.x0 += x * (1 - 52 / q); st.y0 += y * (1 - 52 / q); x *= 52 / q; y *= 52 / q; } const l = Math.hypot(x, y); if (l < 7) { st.dx = st.dy = 0; } else { const k = Math.min(1, l / 34) / l; st.dx = x * k; st.dy = y * k; } });
for (const k of ['pointerup', 'pointercancel']) addEventListener(k, e => { if (e.pointerId === st.id) dropStick(); });
function stick() { const x = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0), y = (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0); if (x || y) { const l = Math.hypot(x, y); return [x / l, y / l]; } return [st.dx, st.dy]; }
addEventListener('keydown', e => { keys[e.code] = true; if (/^Arrow/.test(e.code) && state === 'play') e.preventDefault(); if (e.code === 'Escape' || e.code === 'KeyP') state === 'pause' ? $('resume').click() : pause(); if (state === 'card' && /^Digit[1-3]$/.test(e.code)) choose(+e.code[5] - 1); }); addEventListener('keyup', e => keys[e.code] = false); addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); if (state === 'over') bank(); if (ac) ac.suspend(); } else if (ac) ac.resume().catch(() => {}); });
function fit() { measure(); Z = clamp(Math.min(W, H * 0.62) / 400, 0.8, 1.7); for (const o of [anim, spr, tilePat]) for (const k in o) delete o[k]; draw(); }
addEventListener('resize', fit); fit(); menu(); draw(); loop(update, draw); document.fonts && document.fonts.ready.then(draw);
if (!location.hostname.endsWith('github.io')) window.dev = { manual, update, draw, start, menu, begin, auto, offers, apply, addFoe, kill, levelCard, chestCard, canSuper, save, get G() { return G; }, get state() { return state; }, set state(s) { state = s; } };
try { if ('serviceWorker' in navigator && location.hostname.endsWith('github.io')) navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) {}
