// The isometric pictures of the Cuwan site, drawn from the released command line (sgnd/cuwan v1.1.0).
// The world: your computer (a desk slab with the laptop and the sealed key store), the exchange (a tower), and the
// grid as a ladder of price levels on a rail: buy plates on the lower levels, sell plates on the upper ones, the
// price as an ink rod below the buy that just filled, and the sell one level above it (refill, internal/live/engine.go).
// Every colour is a CSS variable of src/app/globals.css (Meridian's --illustration-* tokens and the site's green),
// so one drawing serves light and dark. The pages call scene() while they are prerendered; nothing runs in the browser.
//
// Links follow the five rules of an isometric link, and src/art/scenes.test.ts holds each one:
//  1. a link lies on the ground and runs from the centre of one part's footprint to the centre of the other's,
//     along the two ground axes, one right-angled bend at most;
//  2. it is painted before every part and every part hides it ("Coming soon" parts are filled too);
//  3. it crosses no third part, label or word, and no label's leader crosses it;
//  4. at least four dashes show between the two parts (a clear stretch of 48 units: dash 6, gap 6);
//     the gaps are fitted to that stretch, so a whole dash meets each part's edge and no gap or stub shows beside it;
//  5. a label stands clear of the art on a short upright leader from the middle of its part's top, and no part
//     taller than its own stands across that leader.
// The checks find faults; the eye at 2x decides.

const C = Math.cos(Math.PI / 6), S = 0.5;
const f = (n) => Math.round(n * 10) / 10;
const f3 = (n) => Math.round(n * 1000) / 1000;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const P = (x, y, z) => [(x - y) * C, (x + y) * S - z];
export const DASH = 6, GAP = 6, MIN_RUN = 48;
/** Label sizes in drawing units: the phone pictures carry larger labels, so they read at 11 px and more at 390 px. */
export const LABEL_DESKTOP = 12.5, LABEL_PHONE = 24;

const PAL = {
  n: { top: 'var(--iso-top)', x: 'var(--iso-right)', y: 'var(--iso-left)' },
  slab: { top: 'var(--iso-slab)', x: 'var(--iso-slab-right)', y: 'var(--iso-slab-left)' },
  buy: { top: 'var(--iso-buy-top)', x: 'var(--iso-buy-right)', y: 'var(--iso-buy-left)' },
  sell: { top: 'var(--iso-sell-top)', x: 'var(--iso-sell-right)', y: 'var(--iso-sell-left)' },
  dark: { top: 'var(--iso-screen-top)', x: 'var(--iso-screen-side)', y: 'var(--iso-screen)' },
  ink: { top: 'var(--iso-ink-top)', x: 'var(--iso-ink-side)', y: 'var(--iso-ink-side)' },
  soon: { top: 'var(--iso-floor)', x: 'var(--iso-floor)', y: 'var(--iso-floor)' },
};

function inside(p, poly) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > p[1]) !== (yj > p[1]) && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) c = !c; } return c; }
const inRect = (p, r, m = 0) => p[0] >= r.x - m && p[0] <= r.x + r.w + m && p[1] >= r.y - m && p[1] <= r.y + r.h + m;
const cross = (p1, p2, p3, p4) => { const d = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); const d1 = d(p3, p4, p1), d2 = d(p3, p4, p2), d3 = d(p1, p2, p3), d4 = d(p1, p2, p4); return d1 * d2 < 0 && d3 * d4 < 0; };
const rectsMeet = (a, b, m = 0) => a.x < b.x + b.w + m && b.x < a.x + a.w + m && a.y < b.y + b.h + m && b.y < a.y + a.h + m;

/**
 * Where a link comes out from under a part: walking from `from` in steps of `dir` (+1 or -1) along a path of
 * length `total`, the first point `hid` says is clear, found to 0.01 units by halving. The walk must start under
 * a part, or the link has a loose end: that throws, naming `what`.
 */
export function findEdge(hid, from, dir, total, what) {
  if (!hid(from)) throw new Error(`${what} does not ${dir > 0 ? 'start' : 'end'} under a part`);
  let s = from;
  while (s >= 0 && s <= total && hid(s)) s += dir;
  let lo = s - dir, hi = s; // lo hidden, hi clear
  for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; if (hid(m)) lo = m; else hi = m; }
  return hi;
}

export function scene(name, opt) {
  const lab = opt.v === 'p' ? LABEL_PHONE : LABEL_DESKTOP, L = opt.lang === 'id';
  const T = (en, id) => (L ? id : en);
  const parts = [], marks = [], links = [], asks = [], chips = [], faults = [];
  const d = (ps, close) => 'M' + ps.map((q) => f(q[0]) + ' ' + f(q[1])).join(' L') + (close ? ' Z' : '');

  // a box; `group` names the footprint it stands on (a slab and what stands on it are one group)
  const box = (id, x, y, z, w, dd, h, pal = PAL.n, o = {}) => {
    const t = z + h;
    const fc = {
      top: [P(x, y, t), P(x + w, y, t), P(x + w, y + dd, t), P(x, y + dd, t)],
      x: [P(x + w, y, z), P(x + w, y + dd, z), P(x + w, y + dd, t), P(x + w, y, t)],
      y: [P(x, y + dd, z), P(x + w, y + dd, z), P(x + w, y + dd, t), P(x, y + dd, t)],
    };
    const hull = [P(x, y, t), P(x + w, y, t), P(x + w, y, z), P(x + w, y + dd, z), P(x, y + dd, z), P(x, y + dd, t)];
    const p = { id, x, y, z, w, dd, h, t, fc, hull, pal: o.soon ? PAL.soon : pal, soon: !!o.soon, group: o.group || id, cls: o.cls || '',
      at: (u = 0.5, v = 0.5) => [x + w * u, y + dd * v, t] };
    parts.push(p);
    return p;
  };
  // marks drawn on a face of a part: a line, a filled patch, or text laid on the top face
  const line = (on, a, b, stroke, w = 1.2, cls = 'mk') => marks.push({ on, ps: [P(...a), P(...b)], stroke, w, cls });
  const patch = (on, ps3, fill, cls = 'mk') => marks.push({ on, ps: ps3.map((q) => P(...q)), fill, cls, close: true });
  // the front (+y) face of a part, as a 2D frame: u along x, v up along z
  const onFront = (p, u, v) => P(p.x + u, p.y + p.dd, p.z + v);
  const link = (A, B, o = {}) => links.push({ from: A.group, to: B.group, a: [A.x + A.w / 2, A.y + A.dd / 2], b: [B.x + B.w / 2, B.y + B.dd / 2], via: o.via || 'x', cls: o.cls || '' });
  const chip = (text, part, up, tone = '') => asks.push({ text, part, up, tone });

  // ------------------------------------------------------------ the things of the world
  const laptop = (id, x, y, group, o = {}) => {
    const base = box(id, x, y, o.z || 0, 96, 64, 5, PAL.n, { group });
    const scr = box(id + '-screen', x, y - 4, (o.z || 0) + 5, 96, 4, 56, PAL.dark, { group });
    // the screen face shows the question cuwan asks before a live start: a window with Cancel and Start
    if (o.ask) {
      const fr = (u0, v0, u1, v1) => [onFront(scr, u0, v0), onFront(scr, u1, v0), onFront(scr, u1, v1), onFront(scr, u0, v1)];
      marks.push({ on: scr.id, ps: fr(14, 10, 82, 48), fill: 'var(--iso-win)', cls: 'mk' });
      marks.push({ on: scr.id, ps: [onFront(scr, 22, 37), onFront(scr, 27, 45), onFront(scr, 17, 45)], fill: 'var(--iso-caution)', cls: 'mk', close: true });
      for (const [u, v, w] of [[32, 42, 40], [32, 38, 30], [20, 33, 54]]) line(scr.id, [scr.x + u, scr.y + 4, scr.z + v], [scr.x + u + w, scr.y + 4, scr.z + v], 'var(--iso-win-ink)', 1.1);
      marks.push({ on: scr.id, ps: fr(36, 15, 54, 23), fill: 'var(--iso-win-btn)', cls: 'mk' });
      marks.push({ on: scr.id, ps: fr(58, 15, 76, 23), fill: 'var(--iso-buy-top)', cls: 'mk ask-start' });
    } else {
      for (let i = 0; i < 5; i++) line(scr.id, [scr.x + 12, scr.y + 4, scr.z + 46 - i * 8], [scr.x + 12 + [52, 38, 60, 30, 44][i], scr.y + 4, scr.z + 46 - i * 8], i === 0 ? 'var(--iso-buy-top)' : 'var(--iso-code)', 1.8);
    }
    // keyboard rows on the base
    for (let i = 0; i < 3; i++) line(base.id, [x + 14, y + 14 + i * 8, base.t], [x + 82, y + 14 + i * 8, base.t], 'var(--iso-line-soft)', 1);
    base.screen = scr;
    return base;
  };
  // the sealed key store: a small vault with a lock on its top
  const vault = (id, x, y, group, z = 0) => {
    const v = box(id, x, y, z, 38, 38, 30, PAL.ink, { group });
    const cx = x + 19, cy = y + 19, t = v.t;
    patch(v.id, [[cx - 7, cy - 4, t], [cx + 7, cy - 4, t], [cx + 7, cy + 8, t], [cx - 7, cy + 8, t]], 'var(--iso-lock)');
    line(v.id, [cx - 4, cy - 4, t], [cx - 4, cy - 10, t], 'var(--iso-lock)', 2.2);
    line(v.id, [cx + 4, cy - 4, t], [cx + 4, cy - 10, t], 'var(--iso-lock)', 2.2);
    line(v.id, [cx - 4, cy - 10, t], [cx + 4, cy - 10, t], 'var(--iso-lock)', 2.2);
    return v;
  };
  // the exchange: a tower with its rack lines on both faces
  const tower = (id, x, y, group, h = 104, z = 0, o = {}) => {
    const t = box(id, x, y, z, 56, 56, h, o.soon ? PAL.soon : PAL.n, { group, soon: o.soon });
    for (let i = 1; i < 6; i++) {
      line(t.id, [x + 56, y + 8, z + (h * i) / 6], [x + 56, y + 48, z + (h * i) / 6], o.soon ? 'var(--iso-soon)' : 'var(--iso-line-soft)', 1.1);
      line(t.id, [x + 8, y + 56, z + (h * i) / 6], [x + 48, y + 56, z + (h * i) / 6], o.soon ? 'var(--iso-soon)' : 'var(--iso-line-soft)', 1.1);
      if (!o.soon) patch(t.id, [[x + 56, y + 40, z + (h * i) / 6 + 4], [x + 56, y + 44, z + (h * i) / 6 + 4], [x + 56, y + 44, z + (h * i) / 6 + 8], [x + 56, y + 40, z + (h * i) / 6 + 8]], 'var(--iso-led)');
    }
    return t;
  };
  // the grid: a rail with plates at its price levels. `levels` counts plates; `price` is the marker's slot
  // (between plate price-1 and plate price); `filled` is the buy that just filled, drawn hollow; its counter order
  // is the sell one level up (engine.go, refill).
  const ladder = (id, x, y, group, o) => {
    const n = o.levels, step = o.step, z0 = o.z0;
    const rail = box(id, x, y, 0, 8, 8, z0 + step * (n - 1) + 18, PAL.ink, { group });
    const plates = [];
    for (let i = 0; i < n; i++) {
      const z = z0 + step * i;
      const isBuy = i < o.price, isFilled = i === o.filled;
      const pal = isFilled ? PAL.soon : isBuy ? PAL.buy : PAL.sell;
      const p = box(`${id}-l${i}`, x + 8, y - 22, z, 58, 52, 5, pal, { group, cls: i === o.filled + 1 ? 'new-order' : '' });
      if (isFilled) { // the filled buy: its outline stays, dashed, with a check on it
        marks.push({ on: p.id, ps: p.fc.top, close: true, stroke: 'var(--iso-buy-line)', w: 1.4, dash: true, cls: 'mk' });
        const cx = p.x + 29, cy = p.y + 26, t = p.t;
        marks.push({ on: p.id, ps: [P(cx - 10, cy + 2, t), P(cx - 3, cy + 9, t), P(cx + 12, cy - 8, t)], stroke: 'var(--iso-buy-line)', w: 2.4, cls: 'mk' });
      }
      plates.push(p);
      if (i === o.filled - 1) { // the price: a thin rod of ink in front of the stack, just below the buy it filled
        const pz = z + step / 2 + 1;
        const r = box(`${id}-price`, x + 2, y + 36, pz, 72, 4, 3, PAL.ink, { group });
        plates.push(r);
      }
    }
    return { rail, plates };
  };

  // ------------------------------------------------------------ scenes
  let floor = null;
  if (name === 'hero') {
    // your computer: a desk slab with the laptop (asking its question) and the sealed key store
    floor = { m: 18 };
    const desk = box('desk', 0, 0, 0, 176, 128, 10, PAL.slab);
    const lap = laptop('laptop', 16, 34, 'desk', { z: 10, ask: true });
    const vlt = vault('vault', 134, 14, 'desk', 10);
    // the exchange: a slab with the tower and the order ladder on it
    const ex = box('ex', 0, 288, 0, 200, 124, 10, PAL.slab);
    const tw = tower('tower', 14, 318, 'ex', 108, 10);
    const lad = ladder('grid', 112, 336, 'ex', { levels: 8, step: 19, z0: 26, price: 4, filled: 3 });
    link(desk, ex);
    chip(T('your computer', 'komputer Anda'), lap.screen, 20);
    chip(T('keys, sealed', 'kunci tersegel'), vlt, 46);
    chip('Binance', tw, 28);
    chip(T('sell orders', 'order jual'), lad.plates[lad.plates.length - 1], 26, 'sell');
  } else if (name === 'keys') {
    floor = { m: 18 };
    const desk = box('desk', 0, 0, 0, 236, 150, 10, PAL.slab);
    const lap = laptop('laptop', 18, 40, 'desk', { z: 10 });
    const vlt = vault('vault', 186, 10, 'desk', 10);
    const kc = box('keychain', 150, 74, 10, 66, 38, 14, PAL.n, { group: 'desk' });
    // a key on the keychain's top
    { const t = kc.t, cx = kc.x + 22, cy = kc.y + 19;
      marks.push({ on: kc.id, ps: [P(cx - 6, cy - 6, t), P(cx + 6, cy - 6, t), P(cx + 6, cy + 6, t), P(cx - 6, cy + 6, t)], close: true, stroke: 'var(--iso-key)', w: 2, cls: 'mk' });
      line(kc.id, [cx + 6, cy, t], [cx + 32, cy, t], 'var(--iso-key)', 2);
      line(kc.id, [cx + 24, cy, t], [cx + 24, cy + 6, t], 'var(--iso-key)', 2);
      line(kc.id, [cx + 30, cy, t], [cx + 30, cy + 6, t], 'var(--iso-key)', 2); }
    const ex = box('ex', 0, 300, 0, 120, 110, 10, PAL.slab);
    const tw = tower('tower', 32, 326, 'ex', 96, 10);
    link(desk, ex);
    chip('~/.cuwan', vlt, 40);
    chip(T('keychain', 'rantai kunci'), kc, 30);
    chip(T('Binance API', 'API Binance'), tw, 26);
    chip('Cuwan', lap.screen, 20);
  } else if (name === 'download') {
    floor = { m: 18 };
    // the release: one archive (a box with a band), the checksums sheet with its seal
    const rel = box('rel', 0, 0, 0, 150, 120, 10, PAL.slab);
    const arc = box('archive', 80, 14, 10, 64, 52, 40, PAL.n, { group: 'rel' });
    line(arc.id, [arc.x + 26, arc.y, arc.t], [arc.x + 26, arc.y + 52, arc.t], 'var(--iso-sell-right)', 5);
    line(arc.id, [arc.x + 26, arc.y + 52, arc.t], [arc.x + 26, arc.y + 52, arc.z], 'var(--iso-sell-right)', 5);
    const sum = box('sums', 14, 64, 10, 44, 48, 6, PAL.n, { group: 'rel' });
    for (let i = 0; i < 4; i++) line(sum.id, [sum.x + 8, sum.y + 9 + i * 10, sum.t], [sum.x + 8 + [28, 20, 26, 16][i], sum.y + 9 + i * 10, sum.t], 'var(--iso-line-soft)', 1.2);
    // opt.squeeze pulls the two machines towards the release: only the test of the generator uses it
    const sq = opt.squeeze || 0;
    const mac = box('mac', 260 - sq, -40, 0, 96, 76, 10, PAL.slab);
    const lmac = laptop('lmac', 260 - sq, -34, 'mac', { z: 10 });
    const lin = box('linux', 292 - sq, 120, 0, 96, 76, 10, PAL.slab);
    const srv = box('srv', 316 - sq, 140, 10, 48, 40, 54, PAL.n, { group: 'linux' });
    for (let i = 1; i < 4; i++) line(srv.id, [srv.x + 48, srv.y + 6, srv.z + i * 13], [srv.x + 48, srv.y + 34, srv.z + i * 13], 'var(--iso-line-soft)', 1.1);
    link(rel, mac, { via: 'y' }); link(rel, lin, { via: 'y' });
    chip('checksums.txt.sig', sum, 40);
    chip('macOS', lmac.screen, 20);
    chip('Linux', srv, 24);
    chip('tar.gz', arc, 30);
  } else if (name === 'docs') {
    floor = { m: 18 };
    box('slab', 0, 0, 0, 250, 164, 10, PAL.slab);
    const term = box('term', 16, 22, 10, 110, 84, 8, PAL.dark, { group: 'slab' });
    const lines = [40, 66, 54, 72, 48, 60, 36];
    for (let i = 0; i < lines.length; i++) line(term.id, [term.x + 10, term.y + 10 + i * 10, term.t], [term.x + 10 + lines[i], term.y + 10 + i * 10, term.t], i === 0 ? 'var(--iso-buy-line)' : 'var(--iso-code)', 1.6);
    const book = box('book', 148, 14, 10, 80, 56, 16, PAL.sell, { group: 'slab' });
    for (let i = 0; i < 3; i++) line(book.id, [book.x + 80, book.y + 6, book.z + 4 + i * 4], [book.x + 80, book.y + 50, book.z + 4 + i * 4], 'var(--iso-page)', 1.2);
    const skill = box('skill', 16, 116, 10, 56, 36, 10, PAL.n, { group: 'slab' });
    for (let i = 0; i < 2; i++) line(skill.id, [skill.x + 8, skill.y + 12 + i * 10, skill.t], [skill.x + 8 + [36, 24][i], skill.y + 12 + i * 10, skill.t], 'var(--iso-line-soft)', 1.2);
    chip('cuwan --help', term, 46);
    chip('README', book, 30);
    chip('SKILL.md', skill, 50);
  } else if (name === 'pricing') {
    floor = { m: 18 };
    // the free command line and the free phone app on the base; the paid plan's hosted bots beside it, on a slab of their own
    const base = box('base', 0, 0, 0, 190, 130, 10, PAL.slab);
    const lap = laptop('lap', 26, 40, 'base', { z: 10 });
    const paid = box('paid', 264, 20, 0, 96, 96, 10, PAL.slab);
    const tw = tower('ctower', 284, 40, 'paid', 76, 10, { soon: true });
    const ph = box('ph', 146, 52, 10, 30, 44, 4, PAL.soon, { group: 'base', soon: true });
    marks.push({ on: ph.id, ps: ph.fc.top, close: true, stroke: 'var(--iso-soon)', w: 1.4, dash: true, cls: 'mk' });
    link(base, paid);
    chip(T('free command line', 'Cuwan, gratis'), lap.screen, 20);
    chip(T('hosted bots', 'bot terhosting'), tw, 22, 'soon');
    chip(T('iPhone and iPad', 'iPhone dan iPad'), ph, 30, 'soon');
  } else if (name === 'compare') {
    floor = { m: 18 };
    // Cuwan: your computer with the laptop and the sealed key store; beside it, five other bots on a slab of their own,
    // plain boxes of different heights (no logo, no claim). No link: the page compares the two, they do not talk to
    // each other (as Zoyya's compare picture, where each firewall stands on its own island).
    box('desk', 0, 0, 0, 176, 128, 10, PAL.slab);
    const lap = laptop('laptop', 16, 34, 'desk', { z: 10 });
    const vlt = vault('vault', 134, 14, 'desk', 10);
    box('others', 0, 288, 0, 176, 110, 10, PAL.slab);
    const bots = [44, 64, 36, 56, 48].map((h, i) => box(`bot${i}`, 14 + i * 31, 326, 10, 25, 34, h, PAL.n, { group: 'others' }));
    chip('Cuwan', lap.screen, 20);
    chip(T('keys, sealed', 'kunci tersegel'), vlt, 46);
    chip(T('five other bots', 'lima bot lain'), bots[1], 24);
  }

  // ------------------------------------------------------------ floor, order, chips, checks
  const ground = parts.filter((p) => p.z === 0);
  const fx = Math.min(...ground.map((p) => p.x)) - floor.m, fy = Math.min(...ground.map((p) => p.y)) - floor.m;
  const fw = Math.max(...ground.map((p) => p.x + p.w)) + floor.m - fx, fd = Math.max(...ground.map((p) => p.y + p.dd)) + floor.m - fy;
  const fl = { top: [P(fx, fy, 0), P(fx + fw, fy, 0), P(fx + fw, fy + fd, 0), P(fx, fy + fd, 0)],
    x: [P(fx + fw, fy, -8), P(fx + fw, fy + fd, -8), P(fx + fw, fy + fd, 0), P(fx + fw, fy, 0)],
    y: [P(fx, fy + fd, -8), P(fx + fw, fy + fd, -8), P(fx + fw, fy + fd, 0), P(fx, fy + fd, 0)] };

  // paint order: A before B when A lies wholly behind B on one axis (smaller x, smaller y or lower z)
  const behind = (a, b) => (a.x + a.w <= b.x + 0.01) || (a.y + a.dd <= b.y + 0.01) || (a.t <= b.z + 0.01 && !(b.x + b.w <= a.x + 0.01) && !(b.y + b.dd <= a.y + 0.01));
  const order = [], left = [...parts];
  while (left.length) {
    const i = left.findIndex((a) => !left.some((b) => b !== a && behind(b, a) && !behind(a, b)));
    order.push(...left.splice(i < 0 ? 0 : i, 1));
  }

  // links: the world path, its screen points, and the stretch of it that no part hides
  for (const k of links) {
    const bend = k.via === 'x' ? [k.b[0], k.a[1]] : [k.a[0], k.b[1]];
    k.pts = [k.a, bend, k.b].filter((q, i, a) => i === 0 || q[0] !== a[i - 1][0] || q[1] !== a[i - 1][1]);
    k.scr = k.pts.map((q) => P(q[0], q[1], 0));
    let run = 0, best = 0;
    for (let s = 1; s < k.pts.length; s++) {
      const [a, b] = [k.pts[s - 1], k.pts[s]], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (let u = 0; u <= len; u += 1) {
        const w = [a[0] + ((b[0] - a[0]) * u) / len, a[1] + ((b[1] - a[1]) * u) / len], sp = P(w[0], w[1], 0);
        const by = parts.filter((p) => inside(sp, p.hull));
        if (by.length === 0) { run++; best = Math.max(best, run); } else run = 0;
        // rule 3: a link runs under its own two parts only
        for (const p of by) if (p.group !== k.from && p.group !== k.to) faults.push(`${name}: the link ${k.from}-${k.to} runs under ${p.id}`);
      }
    }
    k.visible = best;
    // The two edges where the link comes out from under its parts, as lengths along the screen path (an isometric
    // ground axis keeps its length on screen, C*C + S*S = 1). The dash pattern is fitted between them, so a dash
    // starts at the first edge and one ends at the last: no gap or part dash shows beside a part. Each edge is found
    // to 0.01 units by halving.
    const segs = k.scr.slice(1).map((b, i) => Math.hypot(b[0] - k.scr[i][0], b[1] - k.scr[i][1]));
    const total = segs.reduce((s, n) => s + n, 0);
    const pointAt = (s) => {
      for (let i = 0; i < segs.length; i++) {
        if (s <= segs[i] || i === segs.length - 1) { const u = Math.min(1, Math.max(0, s / segs[i])), [a, b] = [k.scr[i], k.scr[i + 1]]; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; }
        s -= segs[i];
      }
    };
    const hid = (s) => parts.some((p) => inside(pointAt(s), p.hull));
    const edge = (from, dir) => findEdge(hid, from, dir, total, `${name}: the link ${k.from}-${k.to}`);
    const s0 = edge(0, 1), s1 = edge(total, -1), span = s1 - s0;
    const n = Math.max(2, Math.floor((span + GAP) / (DASH + GAP)));
    const gap = (span - n * DASH) / (n - 1), period = DASH + gap;
    k.ends = [s0, s1];
    k.dash = [DASH, gap];
    k.offset = period - (s0 % period);
    if (best < MIN_RUN) faults.push(`${name}: the link ${k.from}-${k.to} shows ${best} units, under ${MIN_RUN}`);
  }

  // chips: each stands on a short upright leader from the middle of its part's top, clear of every part and chip
  const linkHit = (r) => links.some((k) => {
    for (let s = 1; s < k.scr.length; s++) { const [a, b] = [k.scr[s - 1], k.scr[s]]; for (let u = 0; u <= 1; u += 0.02) if (inRect([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], r, 4)) return true; }
    return false;
  });
  for (const a of [...asks].sort((p, q) => P(...q.part.at())[1] - P(...p.part.at())[1])) {
    const base = P(...a.part.at(0.5, 0.5));
    const padX = lab * 0.75, hgt = lab * 2.1, wdt = a.text.length * lab * 0.6 + padX * 2 + (a.tone ? lab * 1.1 : 0);
    let u = a.up, r = null;
    const fits = (r, u) => {
      for (let gx = 0; gx <= 16; gx++) for (let gy = 0; gy <= 4; gy++) { const pt = [r.x + (r.w * gx) / 16, r.y + (r.h * gy) / 4]; if (parts.some((p) => inside(pt, p.hull))) return false; }
      if (chips.some((o) => rectsMeet(r, o.r, 6))) return false;
      for (let k = 1; k < 40; k++) { const pt = [base[0], base[1] - (u * k) / 40]; if (parts.some((p) => p !== a.part && p.t > a.part.t && inside(pt, p.hull))) return false; }
      if (linkHit(r)) return false;
      for (const k of links) for (let q = 1; q < k.scr.length; q++) if (cross([base[0], base[1] - 6], [base[0], base[1] - u], k.scr[q - 1], k.scr[q])) return false;
      return true;
    };
    found: for (; u < 420; u += 2) for (const off of [wdt / 2, hgt * 0.6, wdt - hgt * 0.6]) { r = { x: base[0] - off, y: base[1] - u - hgt, w: wdt, h: hgt }; if (fits(r, u)) break found; }
    if (u >= 420) faults.push(`${name}: no clear place for the chip "${a.text}"`);
    chips.push({ ...a, r, mast: [base, [base[0], base[1] - u]] });
  }

  // ------------------------------------------------------------ the SVG
  const all = [...parts.flatMap((p) => p.hull), ...fl.top, ...fl.x, ...fl.y, ...chips.flatMap((c) => [[c.r.x, c.r.y], [c.r.x + c.r.w, c.r.y + c.r.h]])];
  const pad = 6;
  const minX = Math.min(...all.map((q) => q[0])) - pad, minY = Math.min(...all.map((q) => q[1])) - pad;
  const W = Math.max(...all.map((q) => q[0])) + pad - minX, H = Math.max(...all.map((q) => q[1])) + pad - minY;
  const o = [];
  o.push(`<path class="iso-fl-x" d="${d(fl.x, 1)}"/><path class="iso-fl-y" d="${d(fl.y, 1)}"/><path class="iso-fl" d="${d(fl.top, 1)}"/>`);
  for (const k of links) {
    const pd = d(k.scr);
    const ends = `data-from="${k.from}" data-to="${k.to}" data-ends="${f3(k.ends[0])} ${f3(k.ends[1])}"`;
    o.push(`<path class="iso-link-bed" d="${pd}"/><path class="iso-link ${k.cls}" d="${pd}" ${ends} stroke-dasharray="${f3(k.dash[0])} ${f3(k.dash[1])}" stroke-dashoffset="${f3(k.offset)}"/><path class="iso-pulse" d="${pd}" pathLength="100"/>`);
  }
  for (const p of order) {
    const cls = `part${p.soon ? ' soon' : ''}${p.cls ? ' ' + p.cls : ''}`;
    o.push(`<g class="${cls}" data-part="${p.id}">`);
    o.push(`<path d="${d(p.fc.y, 1)}" fill="${p.pal.y}"/><path d="${d(p.fc.x, 1)}" fill="${p.pal.x}"/><path d="${d(p.fc.top, 1)}" fill="${p.pal.top}"/>`);
    o.push(`<path class="edge${p.soon ? ' edge-soon' : ''}" d="${d(p.hull, 1)} ${d([p.fc.top[3], p.fc.top[2], p.fc.top[1]])} ${d([p.fc.top[2], P(p.x + p.w, p.y + p.dd, p.z)])}"${p.soon ? ` stroke-dasharray="4 4"` : ''}/>`);
    for (const m of marks.filter((q) => q.on === p.id)) {
      if (m.fill) o.push(`<path class="${m.cls}" d="${d(m.ps, true)}" fill="${m.fill}"/>`);
      else o.push(`<path class="${m.cls}" d="${d(m.ps, m.close)}" fill="none" stroke="${m.stroke}" stroke-width="${m.w}" stroke-linecap="round" stroke-linejoin="round"${m.dash ? ' stroke-dasharray="4 3"' : ''}/>`);
    }
    o.push('</g>');
  }
  for (const c of chips) {
    o.push(`<path class="iso-mast" d="${d(c.mast)}"/><circle class="iso-foot" cx="${f(c.mast[0][0])}" cy="${f(c.mast[0][1])}" r="${f(lab * 0.22)}"/>`);
    const tx = c.r.x + lab * 0.75 + (c.tone ? lab * 1.1 : 0);
    o.push(`<g class="iso-chip${c.tone ? ' tone-' + c.tone : ''}"><rect x="${f(c.r.x)}" y="${f(c.r.y)}" width="${f(c.r.w)}" height="${f(c.r.h)}" rx="${f(c.r.h / 2)}"/>${c.tone ? `<circle class="dot" cx="${f(c.r.x + lab * 0.95)}" cy="${f(c.r.y + c.r.h / 2)}" r="${f(lab * 0.28)}"/>` : ''}<text x="${f(tx)}" y="${f(c.r.y + c.r.h / 2 + lab * 0.36)}" font-size="${lab}">${esc(c.text)}</text></g>`);
  }
  const svg = `<svg class="iso" viewBox="${f(minX)} ${f(minY)} ${f(W)} ${f(H)}" width="${Math.round(W)}" height="${Math.round(H)}" role="img" aria-label="${esc(opt.alt)}" xmlns="http://www.w3.org/2000/svg">${o.join('')}</svg>`;
  return { svg, faults, viewWidth: W, report: { scene: name, v: opt.v, lang: opt.lang, w: Math.round(W), h: Math.round(H), links: links.map((k) => ({ from: k.from, to: k.to, visible: k.visible })), chips: chips.map((c) => ({ text: c.text, up: c.mast[0][1] - c.mast[1][1] })) } };
}

export const ALT = {
  hero: { en: 'Your computer, with the laptop asking before a live start and the sealed key store, linked to Binance, where the grid stands: buy orders below the price, sell orders above it, and a new sell one level above the buy that filled.', id: 'Komputer Anda, dengan laptop yang bertanya sebelum mulai live dan penyimpanan kunci yang tersegel, terhubung ke Binance, tempat grid berdiri: order beli di bawah harga, order jual di atasnya, dan order jual baru satu level di atas order beli yang terisi.' },
  keys: { en: 'Your computer holds Cuwan, the encrypted store in ~/.cuwan and the keychain that seals it; only the link to the Binance API leaves it.', id: 'Komputer Anda memegang Cuwan, penyimpanan terenkripsi di ~/.cuwan, dan rantai kunci yang menyegelnya; hanya sambungan ke API Binance yang keluar darinya.' },
  download: { en: 'One release archive with its signed checksums, linked to a Mac and a Linux machine.', id: 'Satu arsip rilis dengan checksum bertanda tangan, terhubung ke Mac dan mesin Linux.' },
  docs: { en: 'The terminal printing cuwan --help, the README, and the SKILL.md file for AI agents.', id: 'Terminal yang mencetak cuwan --help, README, dan file SKILL.md untuk agen AI.' },
  compare: { en: 'Your computer with Cuwan and its sealed key store, and beside it five other open-source bots, each a plain box of its own.', id: 'Komputer Anda dengan Cuwan dan penyimpanan kuncinya yang tersegel, dan di sampingnya lima bot open source lain, masing-masing kotak polos tersendiri.' },
  pricing: { en: 'The free command line on your computer with the iPhone and iPad app beside it, linked to the place of the hosted bots. The app and the hosted bots are Coming soon.', id: 'Command line gratis di komputer Anda dengan aplikasi iPhone dan iPad di sampingnya, terhubung ke tempat bot terhosting. Aplikasi dan bot terhosting segera hadir.' },
};


/** Every scene, in the order the pages show them. */
export const SCENES = Object.keys(ALT);
