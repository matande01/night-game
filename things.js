// "לילה לבן": weapons, helpers, creatures and nights, with their drawings. Icons are drawn around (0,0), about 90 units wide.
const hand = (w, h, c, r = 8) => { rr(-w / 2, -h / 2, w, h, r); fs(c, INK, 5); };
const ICON = {
  slipper() { ctx.rotate(0.45); slipper(); },
  spray() { rr(-20, -14, 36, 54, 9); fs('#3fb984', INK, 5); rr(-14, 2, 24, 20, 4); fs('#fff'); rr(-13, -26, 22, 13, 4); fs('#fff', INK, 5); rr(-20, -40, 32, 16, 6); fs('#ef4444', INK, 5); for (const [x, y, r] of [[-32, -34, 6], [-41, -24, 5], [-41, -42, 5]]) { ell(x, y, r, r); fs('#c9f7a0', INK, 3); } },
  pan() { ctx.rotate(-0.7); rr(20, -7, 32, 14, 6); fs('#2b2b33', INK, 5); ell(-8, 0, 31, 31); fs('#5b6472', INK, 5); ell(-8, 0, 22, 22); fs('#3a404c'); ell(-14, -8, 8, 5, -0.5); fs('rgba(255,255,255,.4)'); },
  trap() { rr(-42, -4, 84, 28, 5); fs('#d6a765', INK, 5); ctx.beginPath(); ctx.moveTo(-28, 0); ctx.quadraticCurveTo(-26, -38, 0, -38); ctx.quadraticCurveTo(26, -38, 28, 0); fs(null, INK, 11); fs(null, '#cbd5e1', 5); ctx.beginPath(); ctx.moveTo(-14, 8); ctx.lineTo(17, 8); ctx.lineTo(13, -12); ctx.closePath(); fs('#ffd23f', INK, 4); },
  light() { ctx.rotate(-0.6); ctx.beginPath(); ctx.moveTo(14, -12); ctx.lineTo(48, -30); ctx.lineTo(48, 30); ctx.lineTo(14, 12); ctx.closePath(); fs('rgba(255,240,150,.85)'); rr(-42, -10, 40, 20, 6); fs('#facc15', INK, 5); ctx.beginPath(); ctx.moveTo(-4, -10); ctx.lineTo(16, -18); ctx.lineTo(16, 18); ctx.lineTo(-4, 10); ctx.closePath(); fs('#eab308', INK, 5); ell(-24, 0, 5, 5); fs('#ef4444', INK, 3); },
  water() { ctx.beginPath(); ctx.moveTo(-28, 30); ctx.lineTo(-22, -14); ctx.lineTo(20, -14); ctx.lineTo(28, 30); ctx.closePath(); fs('#7dd3fc', INK, 5); ctx.beginPath(); ctx.moveTo(24, 6); ctx.lineTo(43, -14); ctx.lineTo(36, -20); ctx.lineTo(21, -4); fs('#7dd3fc', INK, 5); ctx.beginPath(); ctx.arc(-1, -14, 23, Math.PI, 0); fs(null, INK, 7); for (const x of [-14, 0, 14]) svg(`M${x} -20 q-6 -9 0 -15 q6 -7 0 -13`, '#fff', 4); },
  scream() { ell(-12, 4, 25, 28); fs('#F27A6B', INK, 5); ell(-8, 12, 10, 12); fs(INK); for (const s of [-1, 1]) { ell(-10 + s * 9, -8, 6, 7); fs('#fff', INK, 3); ell(-9 + s * 9, -8, 2, 2); fs(INK); } for (const r of [28, 40]) { ctx.beginPath(); ctx.arc(-4, 6, r, -0.65, 0.65); ctx.lineCap = 'round'; fs(null, INK, 9); fs(null, '#ffd23f', 4.5); } },
  coffee() { rr(14, -8, 24, 24, 10); fs(null, INK, 13); rr(14, -8, 24, 24, 10); fs(null, '#fff', 5); rr(-30, -18, 48, 48, 10); fs('#fff', INK, 5); ell(-6, -17, 22, 7); fs('#6b3a1a', INK, 4); for (const x of [-15, 2]) svg(`M${x} -28 q-5 -7 0 -12 q5 -5 0 -10`, '#fff', 4); },
  sock() { ctx.scale(0.86, 0.86); ctx.translate(-6, 4); PROPS.sock(); },
  pot() { ctx.scale(0.3, 0.3); ctx.translate(-228, -34); HATS.pot(); },
  pillow() { ctx.beginPath(); ctx.moveTo(-40, -24); ctx.quadraticCurveTo(0, -34, 40, -24); ctx.quadraticCurveTo(34, 0, 40, 24); ctx.quadraticCurveTo(0, 34, -40, 24); ctx.quadraticCurveTo(-34, 0, -40, -24); fs('#dbe4ff', INK, 5); svg('M-18 -4 q6 6 12 0 M8 -4 q6 6 12 0', INK, 4); svg('M-6 10 q7 5 14 0', INK, 4); },
  magnet() { ctx.rotate(0.4); ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(-23, 28); ctx.lineTo(-23, -4); ctx.arc(0, -4, 23, Math.PI, 0); ctx.lineTo(23, 28); fs(null, INK, 26); fs(null, '#ef4444', 16); ctx.fillStyle = '#fff'; for (const s of [-1, 1]) ctx.fillRect(s * 23 - 8, 16, 16, 12); },
  pepper() { rr(-22, -20, 44, 56, 8); fs('#e6f3f7', INK, 5); rr(-16, -4, 32, 34, 5); fs('#dc2626'); rr(-25, -38, 50, 19, 6); fs('#94a3b8', INK, 5); for (const x of [-11, 0, 11]) { ell(x, -29, 2.6, 2.6); fs(INK); } },
  lens() { ctx.rotate(0.75); rr(22, -6, 30, 12, 6); fs('#8a5a34', INK, 5); ell(-6, 0, 28, 28); fs('#cfeafc', INK, 7); ell(-14, -10, 9, 5, -0.6); fs('#fff'); },
  tea() { ell(0, 28, 36, 7); fs('#fff', INK, 4); rr(-26, -12, 50, 38, 14); fs('#f9a8d4', INK, 5); ctx.beginPath(); ctx.arc(26, 6, 10, -1.4, 1.4); fs(null, INK, 9); fs(null, '#f9a8d4', 3.5); const h = new Path2D('M-1 18 C-16 6 -12 -6 -1 2 C10 -6 14 6 -1 18Z'); ctx.fillStyle = '#ef4444'; ctx.fill(h); for (const x of [-10, 8]) svg(`M${x} -20 q-5 -6 0 -11 q5 -5 0 -9`, '#fff', 4); },
  bomb() { ell(-3, 8, 29, 29); fs('#3fb984', INK, 5); rr(-14, -34, 22, 16, 4); fs('#94a3b8', INK, 5); svg('M-3 -36 q8 -14 22 -8', INK, 5); ell(22, -44, 7, 7); fs('#ffd23f', '#ef4444', 4); ctx.lineCap = 'round'; for (const s of [-1, 1]) line([-3 - 10 * s, -2, -3 + 10 * s, 18], '#fff', 6); },
  chest() { rr(-40, -6, 80, 38, 6); fs('#b4703a', INK, 5); ctx.beginPath(); ctx.moveTo(-42, -6); ctx.quadraticCurveTo(-38, -36, 0, -36); ctx.quadraticCurveTo(38, -36, 42, -6); ctx.closePath(); fs('#d18a4c', INK, 5); for (const x of [-24, 24]) line([x, -30, x, 30], '#ffd23f', 7); rr(-10, -14, 20, 22, 5); fs('#ffd23f', INK, 4); },
  coin() { ell(0, 0, 28, 28); fs('#f5b301', INK, 6); ell(0, 0, 18, 18); fs('#ffe98a'); },
  heart() { ctx.scale(1.9, 1.9); const h = new Path2D('M0 18 C-26 0 -18 -20 0 -8 C18 -20 26 0 0 18Z'); ctx.fillStyle = '#ef4444'; ctx.fill(h); svg(h, INK, 3); },
  dice() { ctx.rotate(0.2); hand(58, 58, '#fff', 13); for (const [x, y] of [[-14, -14], [14, -14], [0, 0], [-14, 14], [14, 14]]) { ell(x, y, 5, 5); fs(INK); } },
  up() { ctx.beginPath(); ctx.moveTo(0, -38); ctx.lineTo(34, 0); ctx.lineTo(15, 0); ctx.lineTo(15, 34); ctx.lineTo(-15, 34); ctx.lineTo(-15, 0); ctx.lineTo(-34, 0); ctx.closePath(); ctx.lineJoin = 'round'; fs('#a3e635', INK, 6); },
};
// weapons: arrays are per level 1..6; `with` is the helper that turns level 6 into the super version
const WEAPONS = {
  slipper: { name: 'כפכף', about: 'נזרק על הקרוב ביותר וחוזר', with: 'sock', sup: 'הכפכף של אמא', supAbout: 'ענק. לא מפספס. אין לאן לברוח', n: [1, 2, 2, 3, 3, 4], dmg: [11, 12, 16, 18, 23, 28], cd: 1.12 },
  spray: { name: 'תרסיס', about: 'ענן שפוגע בכל מי שמולו', with: 'pepper', sup: 'ריסוס יסודי', supAbout: 'ענן לכל הכיוונים', n: [6, 7, 8, 9, 10, 12], dmg: [5, 6, 8, 9, 11, 14], cd: 1.35 },
  pan: { name: 'מחבת', about: 'מסתובבת סביבך והודפת', with: 'pot', sup: 'סט מחבתות', supAbout: 'שש מחבתות, בלי הפסקה', n: [1, 2, 2, 3, 3, 4], dmg: [10, 11, 15, 17, 22, 27], cd: 0 },
  trap: { name: 'מלכודת קפיץ', about: 'מחכה על הרצפה ומתפוצצת', with: 'magnet', sup: 'חמאת בוטנים', supAbout: 'מושכת אותם פנימה, ואז בום', n: [1, 1, 2, 2, 3, 3], dmg: [30, 44, 48, 64, 74, 98], cd: 2.1 },
  light: { name: 'פנס', about: 'אלומה שפוגעת ומאטה', with: 'lens', sup: 'מגדלור', supAbout: 'שלוש אלומות שמסתובבות', n: [1, 1, 1, 1, 1, 1], dmg: [6, 8, 10, 13, 16, 20], cd: 0 },
  water: { name: 'מים רותחים', about: 'נשפכים על יצורים במסך', with: 'coffee', sup: 'קומקום רותח', supAbout: 'שש שפיכות בבת אחת', n: [1, 1, 2, 2, 3, 3], dmg: [24, 32, 34, 44, 50, 66], cd: 1.9 },
  scream: { name: 'צרחה', about: 'גל קול שהודף את כולם', with: 'pillow', sup: 'התקף חרדה', supAbout: 'גל ענק שגם מקפיא אותם', n: [1, 1, 1, 1, 1, 1], dmg: [12, 17, 22, 28, 35, 44], cd: 3 },
};
const HELPERS = {
  sock: { name: 'גרביים', about: '9% יותר מהירות' }, pepper: { name: 'פפריקה', about: '12% יותר נזק' }, pot: { name: 'סיר על הראש', about: '11% פחות נזק אליך' }, magnet: { name: 'מגנט', about: 'אוסף ניסיון מרחוק' },
  lens: { name: 'זכוכית מגדלת', about: 'נשקים גדולים ב-11%' }, coffee: { name: 'קפה', about: 'נשקים מהירים ב-8%' }, pillow: { name: 'כרית', about: 'עוד 20 עצבים, והם חוזרים לבד' },
};
// creatures: r radius, hp, sp speed, dmg, xp, k drawing scale, p walk-cycle period (0 = drawn live)
const FOES = {
  mite: { name: 'קרדית', r: 13, hp: 7, sp: 52, dmg: 5, xp: 1, k: 1.15, p: TAU / 30 }, ant: { name: 'נמלה', r: 13, hp: 9, sp: 72, dmg: 5, xp: 1, k: 0.95, p: TAU / 34 },
  beetle: { name: 'חיפושית תבלינים', r: 17, hp: 20, sp: 54, dmg: 7, xp: 2, k: 0.9, p: TAU / 24 }, louse: { name: 'כינה', r: 15, hp: 15, sp: 82, dmg: 6, xp: 2, k: 0.85, p: TAU / 20 },
  fly: { name: 'זבוב ניקוז', r: 14, hp: 13, sp: 118, dmg: 5, xp: 2, k: 0.9, p: TAU / 10, wob: 1 }, roach: { name: 'ג׳וק', r: 19, hp: 30, sp: 84, dmg: 8, xp: 3, k: 0.86, p: TAU / 24 },
  worm: { name: 'תולעת', r: 17, hp: 46, sp: 44, dmg: 9, xp: 3, k: 0.8, p: TAU / 7 }, germ: { name: 'חיידק', r: 20, hp: 36, sp: 56, dmg: 8, xp: 3, k: 0.92, p: TAU / 6, split: 'mite' },
  tick: { name: 'קרצייה', r: 20, hp: 70, sp: 56, dmg: 10, xp: 4, k: 1, p: TAU / 12 }, spider: { name: 'עכביש', r: 22, hp: 62, sp: 74, dmg: 11, xp: 5, k: 0.88, p: TAU / 26, dash: 1 },
  mouse: { name: 'עכבר', r: 24, hp: 120, sp: 98, dmg: 12, xp: 7, k: 0.95, p: 0 }, scorpion: { name: 'עקרב', r: 23, hp: 105, sp: 58, dmg: 12, xp: 7, k: 0.92, p: 0, shoot: 1 }, rat: { name: 'חולדה', r: 30, hp: 260, sp: 90, dmg: 16, xp: 12, k: 0.95, p: 0 },
  bossRoach: { name: 'הג׳וקית בהריון', r: 46, hp: 1000, sp: 74, dmg: 18, xp: 60, k: 1.9, p: 0, boss: 1, say: 'pack2' }, bossMite: { name: 'הדייר בגבות', r: 48, hp: 2600, sp: 62, dmg: 20, xp: 100, k: 1.75, p: 0, boss: 1, say: 'brow2' }, bossRat: { name: 'חולדת האסלה', r: 56, hp: 6200, sp: 86, dmg: 26, xp: 200, k: 1.8, p: 0, boss: 1, say: 'rat1' },
};
// nights: mix[i] = who comes in hour i, as type: weight
const NIGHTS = [
  { name: 'המטבח', w: 0, hard: 0.88, props: ['cup', 'beans', 'spoon', 'crumbs', 'jar', 'pan', 'box'], mix: [{ ant: 3, mite: 1 }, { ant: 3, beetle: 2 }, { roach: 3, ant: 3, beetle: 1 }, { roach: 3, worm: 2, fly: 1 }, { beetle: 3, roach: 2, mouse: 1 }, { roach: 4, mouse: 2, worm: 1 }, { mouse: 3, roach: 4, rat: 1 }] },
  { name: 'השירותים', w: 2, hard: 1.02, props: ['duck', 'brush', 'paste', 'swab', 'drain', 'paper', 'mirror'], mix: [{ mite: 3, fly: 1 }, { fly: 3, germ: 2, mite: 2 }, { germ: 3, louse: 3 }, { germ: 3, worm: 3, fly: 2 }, { roach: 3, germ: 2, scorpion: 1 }, { roach: 3, rat: 1, germ: 2, fly: 2 }, { rat: 3, scorpion: 1, germ: 3 }] },
  { name: 'חדר השינה', w: 1, hard: 1.15, props: ['sock', 'slipper', 'comb', 'sneaker', 'mirror', 'tweezers', 'leaf'], mix: [{ mite: 4, louse: 1 }, { louse: 3, mite: 3, tick: 1 }, { spider: 1, louse: 3, tick: 1 }, { tick: 3, spider: 2, fly: 2 }, { scorpion: 1, spider: 3, louse: 3 }, { spider: 3, scorpion: 2, mouse: 2 }, { rat: 2, spider: 3, scorpion: 2 }] },
];
const BOSSES = [[120, 'bossRoach'], [240, 'bossMite'], [360, 'bossRat']];
const METAS = { hp: { name: 'עצבים של ברזל', about: '12 עצבים יותר בכל רמה', icon: 'heart', cost: 120 }, dmg: { name: 'עצבני יותר', about: '6% יותר נזק בכל רמה', icon: 'pepper', cost: 180 }, speed: { name: 'רגליים קרות', about: '4% יותר מהירות בכל רמה', icon: 'sock', cost: 150 }, coins: { name: 'כיסים עמוקים', about: '15% יותר מטבעות בכל רמה', icon: 'coin', cost: 200 }, dice: { name: 'דעה שנייה', about: 'החלפת קלפים בעליית רמה', icon: 'dice', cost: 250 }, life: { name: 'שעון מעורר', about: 'קמים פעם אחת אחרי שנופלים', icon: 'up', cost: 1500, max: 1 } };
const HEROES = { main: { name: 'המוח', cost: 0, start: 'slipper', about: 'מתחיל עם כפכף' }, skeptic: { name: 'הספקן', cost: 900, start: 'pan', about: 'מתחיל עם מחבת, סופג יותר' }, girl: { name: 'מיכל', cost: 2200, start: 'spray', about: 'מתחילה עם תרסיס, מהירה' } };
