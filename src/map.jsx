import React from 'react';
import { PLACES, STORIES } from './data.js';
import { useTheme } from './theme.js';

const ASSETS = { url: './assets/', error: null };
const BY = Object.fromEntries(PLACES.map((p) => [p.id, p]));
const W = 2400, H = 1720, KV = 0.55;
// Lambert conformal conic, the same projection the painted base was rendered with
const LCC = (() => {
  const r = Math.PI / 180, a = 18 * r, b = 44 * r, t = (x) => Math.tan(Math.PI / 4 + x / 2);
  const n = Math.log(Math.cos(a) / Math.cos(b)) / Math.log(t(b) / t(a)), F = Math.cos(a) * Math.pow(t(a), n) / n, r0 = F / Math.pow(t(31.5 * r), n);
  return (lon, lat) => { const q = F / Math.pow(t(lat * r), n), th = n * (lon - 58) * r; return [W / 2 + 2600 * q * Math.sin(th), H / 2 - 2600 * (r0 - q * Math.cos(th))]; };
})();
PLACES.forEach((p) => { p.xy = LCC(p.lon, p.lat); p.sxy = p.at ? LCC(p.at[0], p.at[1]) : p.xy; }); // at: where a road stops when the name itself is a whole country
const REALM = { iran: 104, turan: 92, rum: 74, chin: 74, hind: 84, tazian: 44, hamavaran: 42, makran: 40, mesr: 56, barbar: 38, khazar: 46, saqlab: 38 };
// paintings on the open map: [image, lon, lat of the foot, width in map units, place it opens]
const ART = [['simurgh', 50.95, 38.55, 200, 'alborz'], ['ship', 62.4, 18.9, 165, 'zereh'], ['elephant', 80.6, 20.3, 160, 'hind'], ['fortress', 63.6, 41.7, 150, 'ruyin'], ['ctesiphon', 40.9, 31.0, 165, 'ctesiphon'], ['cypress', 60.5, 32.7, 92, 'kashmar'], ['rostam', 59.6, 28.6, 130, 'story:haftkhan'], ['esfandiar', 72.2, 36.3, 112, 'story:esfandiar'], ['sohrab', 66.2, 33.3, 112, 'story:sohrab']];
const ASPECT = {"simurgh": 1.0428, "rostam": 0.9305, "div": 0.9263, "damavand": 1.0568, "fortress": 0.9716, "ship": 1.0152, "elephant": 1.0682, "ctesiphon": 0.6427, "cypress": 1.2925, "khan1": 0.7876, "khan2": 0.7125, "khan3": 1.0601, "khan4": 0.8285, "khan5": 0.6313, "khan6": 0.903, "khan7": 0.9024, "khan8": 0.9496, "esf1": 0.751, "esf2": 0.6557, "esf3": 0.7808, "esf4": 0.822, "esf5": 1.0164, "esf6": 0.9577, "esf7": 0.6579, "esf8": 0.9818, "esfandiar": 1.1333, "soh1": 0.9522, "soh2": 0.803, "soh3": 0.7747, "soh4": 0.826, "soh5": 0.8489, "soh6": 0.8947, "soh7": 1.2149, "soh8": 0.534, "sohrab": 1.0643, "kaveh": 1.131, "rakhsh": 0.7729, "flight": 0.6929, "fire": 1.0649, "akvan": 1.045, "shaghad": 0.8005, "worm": 1.2667, "lions": 0.6237, "giv": 0.623};
const INK = '#24142E', PAPER = '#FFF8EA', LAPIS = '#1B3476', RED = '#C42F1D', NAST = '"Noto Nastaliq Urdu"', MARK = '"Markazi Text"';
const HOME = [58, 33.5];
STORIES.forEach((s) => {
  s.legs = []; let num = 0; s.list = [];
  (s.routes || []).forEach((r, ri) => r.forEach((st, i) => {
    const cont = i === 0 && ri > 0 && s.id === 'khosrow' && st.p === s.routes[ri - 1][s.routes[ri - 1].length - 1].p;
    if (!cont) num += 1;
    s.list.push({ ...st, num, ri, key: ri + '-' + i });
    if (i) {
      const A = BY[r[i - 1].p].sxy, B = BY[st.p].sxy, dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1, bend = L > 1300 ? 0.1 : 0.15;
      const C = [(A[0] + B[0]) / 2 + dy * bend, (A[1] + B[1]) / 2 - dx * bend], pts = [];
      for (let q = 0; q <= 48; q++) { const t = q / 48, u = 1 - t; pts.push([u * u * A[0] + 2 * u * t * C[0] + t * t * B[0], u * u * A[1] + 2 * u * t * C[1] + t * t * B[1]]); }
      s.legs.push({ pts, len: L, ri, far: L > 1300 });
    }
  }));
  if (s.stops) s.stops.forEach((st, i) => s.list.push({ ...st, num: i + 1, ri: 0, key: 's' + i }));
  s.total = s.legs.reduce((a, l) => a + l.len, 0);
  // marks: the journey step at each stop of the road, when a journey runs over more than one leg
  if (s.marks) { const pts = []; s.legs.forEach((l, j) => { const n = (s.marks[j + 1] - s.marks[j]) * 6; for (let q = j ? 1 : 0; q <= n; q++) { const f = q / n * 48, i = Math.min(47, Math.floor(f)), u = f - i; pts.push([0, 1].map((a) => l.pts[i][a] + (l.pts[i + 1][a] - l.pts[i][a]) * u)); } }); s.road = { pts, len: s.total }; }
});
const CERT = { known: 'Known', approx: 'Approximate, or placed by tradition', open: 'Unknown or disputed' };
const verseUrl = (v) => 'https://ganjoor.net/ferdousi/shahname/' + v[0] + '#bn' + v[1];
// the journeys that can be ridden: step 0 is the start, 1 to 7 the khans or parts, 8 the end
const TRIPS = STORIES.filter((s) => s.trip), LAST = 8, legOf = (s) => s.road || s.legs[s.tripLeg || 0], REACH = Math.max(...TRIPS.map((s) => legOf(s).len));
const riderOf = (s, t) => s.riders ? s.riders.filter((r) => r[0] <= t + 0.001).pop()[1] : s.rider;
const WORDS = { unit: 'Khan', before: 'Before the first khan', after: 'After the seventh khan', go: 'Ride on', again: 'Ride again' }, wordsOf = (s) => s.words || WORDS;
// the state lives in the query string; an HTML previewer uses that for the page address, so there it lives after the #
const HASHED = /^\?https?:/.test(window.location.search);
const params = () => new URLSearchParams(HASHED ? window.location.hash.slice(1) : window.location.search);
const address = (q) => { const u = new URL(window.location.href); if (HASHED) u.hash = q.toString(); else u.search = q.toString(); return u.toString(); };
const readKhan = () => { const q = params(), n = Number(q.get('khan') || q.get('part')); return TRIPS.some((s) => s.id === q.get('story')) && n >= 1 && n <= LAST ? Math.floor(n) : 0; };
const writeKhan = (n) => { const q = params(), s = TRIPS.find((x) => x.id === q.get('story')); q.delete('khan'); q.delete('part'); if (n && s) q.set(wordsOf(s).unit.toLowerCase(), n); window.history.replaceState(window.history.state, '', address(q)); };
const readUrl = () => { const q = params(); const s = q.get('story'), p = q.get('place'); return s && STORIES.some((x) => x.id === s) ? { type: 'story', id: s } : p && BY[p] ? { type: 'place', id: p } : null; };
const writeUrl = (sel, push) => { const q = params(); q.delete('story'); q.delete('place'); q.delete('khan'); q.delete('part'); if (sel) q.set(sel.type, sel.id); window.history[push ? 'pushState' : 'replaceState'](push ? { shahnameh: 1 } : window.history.state, '', address(q)); };

function paint(ctx, o) {
  const { w, h, v, A, lang, modern, sel, stop, hover, prog, ui, all, ride, trip } = o, k = v.k, S = (p) => [p[0] * k + v.x, p[1] * k + v.y];
  const placed = [], boxes = [];
  ctx.fillStyle = LAPIS; ctx.fillRect(0, 0, w, h);
  ctx.save(); ctx.translate(v.x, v.y); ctx.scale(k, k);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(A.land, 0, 0, W, H);
  ctx.fillStyle = LAPIS; ctx.fill(A.sea, 'evenodd');
  ctx.drawImage(A.water, 0, 0, W, H);
  ctx.lineJoin = ctx.lineCap = 'round';
  ctx.strokeStyle = '#2E5BB8'; ctx.lineWidth = 0.9 * ui / k; ctx.globalAlpha = 0.75; ctx.stroke(A.minor);
  ctx.lineWidth = 1.7 * ui / k; ctx.globalAlpha = 0.95; ctx.stroke(A.major);
  ctx.globalAlpha = 1; ctx.strokeStyle = PAPER; ctx.lineWidth = 5.2 * ui / k; ctx.stroke(A.oxus); ctx.strokeStyle = '#1D47A8'; ctx.lineWidth = 2.8 * ui / k; ctx.stroke(A.oxus);
  if (modern) { ctx.strokeStyle = INK; ctx.globalAlpha = 0.62; ctx.lineWidth = 1.1 * ui / k; ctx.setLineDash([5 * ui / k, 4 * ui / k]); ctx.stroke(A.modern); ctx.setLineDash([]); ctx.globalAlpha = 1; }
  ctx.strokeStyle = '#152554'; ctx.lineWidth = 1.1 * ui / k; ctx.stroke(A.sea);
  ctx.restore();

  const story = sel && sel.type === 'story' ? STORIES.find((s) => s.id === sel.id) : null;
  const inStory = story ? new Set(story.list.map((x) => x.p)) : null;
  const hit = (b) => boxes.some((c) => b[0] < c[2] && b[2] > c[0] && b[1] < c[3] && b[3] > c[1]);
  const text = (s, x, y, font, fill, halo, hw, dir) => { ctx.font = font; ctx.direction = dir || 'ltr'; ctx.lineJoin = 'round'; if (halo) { ctx.strokeStyle = halo; ctx.lineWidth = hw; ctx.strokeText(s, x, y); } ctx.fillStyle = fill; ctx.fillText(s, x, y); };

  // paintings
  const arts = story ? (story.art ? [[story.art[0], story.art[1], story.art[2] , story.art[3], null]] : []) : ART;
  arts.forEach(([n, lon, lat, aw, pid]) => {
    const im = A.art[n]; if (!im) return; const [x, y] = S(LCC(lon, lat)), pw = all ? aw * k : aw * KV * Math.pow(k / KV, 0.6) * Math.min(1, 0.75 + w / 4000) * 1.08, ph = pw * ASPECT[n];
    if (x + pw < 0 || x - pw > w || y < 0 || y - ph > h) return;
    ctx.drawImage(im, x - pw / 2, y - ph, pw, ph); boxes.push([x - pw * 0.42, y - ph * 0.9, x + pw * 0.42, y - ph * 0.04]);
    if (pid) placed.push({ id: pid, b: [x - pw / 2, y - ph, x + pw / 2, y], low: true });
  });

  // realms
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  PLACES.filter((p) => p.k === 'realm').forEach((p) => {
    const [x, y] = S(p.xy), base = REALM[p.id], fs = Math.max(13 * ui, Math.min(base * k, base * 0.95 * (all ? 9 : 1))), on = (sel && sel.type === 'place' && sel.id === p.id) || (story && story.split && story.split.includes(p.id));
    if (x < -200 || x > w + 200 || y < -80 || y > h + 80) return;
    const dim = story && !on && !inStory.has(p.id) ? 0.38 : k > 1.7 && !all ? 0.5 : 0.92;
    const fa = lang === 'fa', main = fa ? p.fa : p.en, sub = fa ? p.en : p.fa, mf = fa ? '700 ' + fs + 'px ' + NAST : '600 ' + fs * 1.02 + 'px ' + MARK, sf = fa ? '500 ' + Math.max(11 * ui, fs * 0.36) + 'px ' + MARK : '400 ' + Math.max(9 * ui, fs * 0.3) + 'px ' + NAST;
    ctx.globalAlpha = dim;
    text(main, x, y, mf, on ? RED : INK, 'rgba(255,248,234,.55)', fs * 0.09, fa ? 'rtl' : 'ltr');
    const mw = ctx.measureText(main).width, sy = y + (fa ? fs * 0.92 : fs * 0.86);
    text(sub, x, sy, sf, on ? RED : INK, 'rgba(255,248,234,.6)', 3 * ui, fa ? 'ltr' : 'rtl');
    ctx.globalAlpha = 1;
    const b = [x - mw / 2 - 4, y - fs * (fa ? 0.95 : 0.7), x + mw / 2 + 4, sy + 5 * ui]; boxes.push(b); placed.push({ id: p.id, b, low: true });
  });

  // the seven khans: road, scenes and rider
  let badges = null;
  if (story && story.trip) {
    const leg = legOf(story), P = leg.pts, gap = leg.len * k / LAST, tall = story.lean === 0, lim = (n) => Math.max(0, Math.min(1, n));
    const at = (t) => { const f = Math.max(0, Math.min(48, t * 48 / LAST)), i = Math.min(47, Math.floor(f)), u = f - i; return S([P[i][0] + (P[i + 1][0] - P[i][0]) * u, P[i][1] + (P[i + 1][1] - P[i][1]) * u]); };
    const road = (a, b, col, lw, dash) => { ctx.beginPath(); for (let i = 0, n = Math.max(1, Math.ceil((b - a) * 8)); i <= n; i++) { const q = at(a + (b - a) * i / n); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } ctx.strokeStyle = col; ctx.lineWidth = lw * ui; ctx.setLineDash(dash || []); ctx.stroke(); ctx.setLineDash([]); };
    ctx.lineCap = ctx.lineJoin = 'round';
    story.legs.forEach((l) => { if (l === leg || story.road) return; [['rgba(255,248,234,.92)', 6], [RED, 2.4]].forEach(([col, lw]) => { ctx.beginPath(); l.pts.forEach((p, i) => { const q = S(p); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.strokeStyle = col; ctx.lineWidth = lw * ui; ctx.stroke(); }); });
    road(0, LAST, 'rgba(255,248,234,.92)', 7); road(0, LAST, RED, 2.6, [0.1, 7 * ui]); if (ride > 0) road(0, ride, RED, 3.4);
    const rw = Math.max(38 * ui, Math.min(86 * ui, gap * 0.64)), who = riderOf(story, ride), rh = rw * ASPECT[who], shots = [];
    story.trip.forEach((s, i) => {
      const im = s.art && A.art[s.art], q = at(i); boxes.push([q[0] - 12 * ui, q[1] - 12 * ui, q[0] + 12 * ui, q[1] + 12 * ui]); placed.push({ id: 'khan:' + i, pt: q });
      const seen = lim((ride - i + 0.35) / 0.35); if (!im || !seen) return;
      const near = lim(1 - Math.abs(ride - i) * 1.6), small = Math.min(128 * ui, gap * (tall ? 1.85 : 1.28)), pw = (small + (Math.min(236 * ui, gap * 1.8) - small) * near) * (s.size || 1), ph = pw * ASPECT[s.art], side = i % 2 ? 1 : -1, to = s.at;
      const cx = q[0] + (to ? to[0] : side) * (pw / 2 + rw / 2 + 6 * ui), cy = to ? q[1] + (to[1] > 0 ? ph / 2 + 17 * ui : to[1] < 0 ? -(ph / 2 + 15 * ui + rh * near) : 0) : q[1] - (tall ? 0 : side * ph * 0.16) - (i === LAST ? ph * 0.3 : 0), drop = (s.dy || 0) * ph;
      shots.push([near, () => { ctx.globalAlpha = seen; ctx.drawImage(im, cx - pw / 2, cy + drop - ph / 2, pw, ph); ctx.globalAlpha = 1; }]);
      const b = [cx - pw / 2, cy + drop - ph / 2, cx + pw / 2, cy + drop + ph / 2]; boxes.push(b); placed.push({ id: 'khan:' + i, b });
    });
    shots.sort((a, b) => a[0] - b[0]).forEach((s) => s[1]()); // the scene of the present step lies on top
    const im = A.art[who], q = at(ride), bob = Math.abs(Math.sin(ride * Math.PI * 7)) * 4 * ui, foot = q[1] - 8 * ui;
    ctx.save(); ctx.translate(q[0], foot - bob); if (story.flip) ctx.scale(-1, 1); ctx.drawImage(im, -rw / 2, -rh, rw, rh); ctx.restore(); boxes.push([q[0] - rw / 2, foot - rh, q[0] + rw / 2, foot]);
    badges = () => story.trip.forEach((s, i) => {
      if (!i || i === LAST) return; const p = at(i), done = ride >= i - 0.05, r = (i === trip ? 13 : 10.5) * ui;
      ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 7); ctx.strokeStyle = PAPER; ctx.lineWidth = 4 * ui; ctx.stroke(); ctx.fillStyle = done ? RED : PAPER; ctx.fill(); ctx.strokeStyle = RED; ctx.lineWidth = 1.8 * ui; ctx.stroke();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; text(String(i), p[0], p[1] + 1 * ui, '700 ' + (i === trip ? 17 : 14) * ui + 'px ' + MARK, done ? '#fff' : RED); ctx.textBaseline = 'alphabetic';
    });
  }

  // routes
  if (story && story.legs.length && !story.trip) {
    let left = story.total * prog;
    const cols = [RED, '#1D47A8', INK];
    story.legs.forEach((l, li) => {
      const f = Math.max(0, Math.min(1, left / l.len)); left -= l.len; if (f <= 0) return;
      const n = Math.max(1, Math.round(f * 48)), line = (c, lw, dash) => { ctx.beginPath(); l.pts.slice(0, n + 1).forEach((p, i) => { const q = S(p); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.strokeStyle = c; ctx.lineWidth = lw * ui; ctx.setLineDash(dash || []); ctx.stroke(); ctx.setLineDash([]); };
      ctx.lineCap = ctx.lineJoin = 'round';
      line('rgba(255,248,234,.92)', 6.2); line(cols[story.id === 'khosrow' ? l.ri : 0], 2.8, l.far ? [2 * ui, 7 * ui] : null);
      if (f === 1 && !(story.labours && li === (story.labourLeg || 0))) { const a = S(l.pts[26]), b = S(l.pts[28]), an = Math.atan2(b[1] - a[1], b[0] - a[0]); if (l.len * k > 70 * ui) { ctx.save(); ctx.translate(b[0], b[1]); ctx.rotate(an); ctx.beginPath(); ctx.moveTo(7 * ui, 0); ctx.lineTo(-5 * ui, -5.5 * ui); ctx.lineTo(-2 * ui, 0); ctx.lineTo(-5 * ui, 5.5 * ui); ctx.closePath(); ctx.strokeStyle = PAPER; ctx.lineWidth = 3 * ui; ctx.stroke(); ctx.fillStyle = cols[story.id === 'khosrow' ? l.ri : 0]; ctx.fill(); ctx.restore(); } }
      if (story.labours && li === (story.labourLeg || 0)) story.labours.forEach((_, i) => {
        if (f < (i + 1) / 8) return; const q = S(l.pts[Math.round((i + 1) * 6)]), r = 9.5 * ui;
        ctx.beginPath(); ctx.arc(q[0], q[1], r, 0, 7); ctx.fillStyle = PAPER; ctx.fill(); ctx.strokeStyle = RED; ctx.lineWidth = 1.8 * ui; ctx.stroke();
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; text(String(i + 1), q[0], q[1] + 0.8 * ui, '600 ' + 13 * ui + 'px ' + MARK, RED); ctx.textBaseline = 'alphabetic'; boxes.push([q[0] - r, q[1] - r, q[0] + r, q[1] + r]);
      });
    });
  }

  // markers
  const pts = PLACES.filter((p) => p.k !== 'realm'), showAt = { 1: 0, 2: 0.72, 3: 1.05 };
  const mark = (p, x, y, big, alpha) => {
    ctx.globalAlpha = alpha; const r = (big ? 5.4 : p.r === 1 ? 4.4 : 3.6) * ui, solid = p.c === 'known';
    ctx.beginPath();
    if (p.k === 'fort') ctx.rect(x - r, y - r, 2 * r, 2 * r); else if (p.k === 'mount') { ctx.moveTo(x, y - r * 1.35); ctx.lineTo(x + r * 1.3, y + r); ctx.lineTo(x - r * 1.3, y + r); ctx.closePath(); } else if (p.k === 'battle') { ctx.moveTo(x, y - r * 1.4); ctx.lineTo(x + r * 1.4, y); ctx.lineTo(x, y + r * 1.4); ctx.lineTo(x - r * 1.4, y); ctx.closePath(); } else ctx.arc(x, y, r, 0, 7);
    ctx.lineJoin = 'round'; ctx.strokeStyle = PAPER; ctx.lineWidth = 4.2 * ui; ctx.stroke(); ctx.fillStyle = solid ? (big ? RED : INK) : PAPER; ctx.fill(); ctx.strokeStyle = big ? RED : INK; ctx.lineWidth = 1.7 * ui; ctx.stroke(); ctx.globalAlpha = 1;
  };
  const active = sel && sel.type === 'place' ? sel.id : null, order = pts.slice().sort((a, b) => ((b.id === active) - (a.id === active)) || (inStory ? inStory.has(b.id) - inStory.has(a.id) : 0) || a.r - b.r || (a.k === 'water') - (b.k === 'water'));
  const noDot = (p) => p.k === 'region' || p.k === 'water';
  order.forEach((p) => { if (noDot(p) && !(inStory && inStory.has(p.id))) return; const [x, y] = S(p.xy); if (x > -20 && y > -20 && x < w + 20 && y < h + 20 && (all || p.r < 3 || k > 0.85 || p.id === active || (inStory && inStory.has(p.id)))) boxes.push([x - 5 * ui, y - 5 * ui, x + 5 * ui, y + 5 * ui]); });
  const late = [];
  if (inStory && story.legs.length) PLACES.forEach((p) => { if (p.k === 'realm' && inStory.has(p.id)) { const [x, y] = S(p.sxy); late.push([p, x, y]); placed.push({ id: p.id, pt: [x, y] }); boxes.push([x - 11 * ui, y - 11 * ui, x + 11 * ui, y + 11 * ui]); } });
  order.forEach((p) => {
    const [x, y] = S(inStory && inStory.has(p.id) ? p.sxy : p.xy); if (x < -60 || y < -30 || x > w + 60 || y > h + 30) return;
    const isStop = inStory && inStory.has(p.id), act = p.id === active, hov = p.id === hover, faded = (inStory && !isStop);
    if (!noDot(p) || isStop) {
      if (isStop && story.legs.length) late.push([p, x, y]); else mark(p, x, y, act || hov || isStop, faded ? 0.35 : 1);
      placed.push({ id: p.id, pt: [x, y] });
    }
    if (!(all || act || hov || isStop || k >= (faded ? { 1: 0.62, 2: 1.1, 3: 9 } : showAt)[p.r] * (w < 620 ? 1.25 : 1))) return;
    const soft = noDot(p), fa = lang === 'fa', name = (fa ? p.fa : p.en) + (p.c === 'open' ? (fa ? '؟' : '?') : ''), onSea = ['zereh', 'gilan', 'daryapars'].includes(p.id) || p.id === 'andalus';
    const fs = (soft ? (fa ? 14.5 : 17) : p.r === 1 ? 20 : 17.5) * ui, font = soft ? (fa ? '500 ' + fs + 'px ' + NAST : '500 ' + fs + 'px ' + MARK) : (p.r === 1 || act || isStop ? '700 ' : '600 ') + fs + 'px ' + MARK;
    ctx.font = font; ctx.direction = fa ? 'rtl' : 'ltr'; const tw = ctx.measureText(name).width, g = (isStop ? 14 : 9) * ui, up = fs * (soft && fa ? 0.95 : 0.62), dn = fs * (soft && fa ? 0.75 : 0.22);
    const cands = soft && !isStop ? [[x - tw / 2, y]] : [[x + g, y + fs * 0.26], [x - g - tw, y + fs * 0.26], [x - tw / 2, y - g], [x - tw / 2, y + g + fs * 0.55], [x + g * 0.8, y - fs * 0.35], [x - g * 0.8 - tw, y - fs * 0.35], [x + g * 0.8, y + fs * 0.85], [x - g * 0.8 - tw, y + fs * 0.85]];
    let c = cands.find((q) => (soft && !isStop || (q[0] > 9 * ui && q[0] + tw < w - 9 * ui && q[1] - up > 7 * ui && q[1] + dn < h - 7 * ui)) && !hit([q[0] - 2, q[1] - up, q[0] + tw + 2, q[1] + dn])); if (!c) { if (!(act || hov || isStop)) return; c = cands[0]; }
    const b = [c[0] - 2, c[1] - up, c[0] + tw + 2, c[1] + dn]; boxes.push(b); placed.push({ id: p.id, b });
    ctx.textAlign = 'left'; ctx.globalAlpha = faded && !act && !hov ? 0.45 : 1;
    text(name, c[0], c[1], font, act || (hov && !onSea) ? RED : onSea ? '#D5E3FB' : p.k === 'water' ? '#17367F' : p.k === 'region' ? '#5A2A6E' : INK, onSea && !act ? 'rgba(20,38,92,.8)' : 'rgba(255,248,234,.92)', 3.6 * ui, fa ? 'rtl' : 'ltr'); ctx.globalAlpha = 1;
  });
  // numbered stops sit above every label
  late.forEach(([p, x, y]) => {
    const nums = [...new Set(story.list.filter((s) => s.p === p.id).map((s) => s.num))], label = story.labours || story.trip ? '' : nums.join(' · '), on = stop && story.list.some((s) => s.key === stop && s.p === p.id);
    ctx.font = '700 ' + 13.5 * ui + 'px ' + MARK; ctx.direction = 'ltr'; const r = (story.labours || story.trip ? 7 : 10.5) * ui, half = Math.max(r, ctx.measureText(label).width / 2 + 5 * ui);
    if (on) { ctx.beginPath(); ctx.arc(x, y, half + 6 * ui, 0, 7); ctx.strokeStyle = PAPER; ctx.lineWidth = 5 * ui; ctx.stroke(); ctx.strokeStyle = RED; ctx.lineWidth = 2 * ui; ctx.stroke(); }
    ctx.beginPath(); if (half > r) ctx.roundRect(x - half, y - r, half * 2, r * 2, r); else ctx.arc(x, y, r, 0, 7); ctx.strokeStyle = PAPER; ctx.lineWidth = 4 * ui; ctx.stroke(); ctx.fillStyle = RED; ctx.fill();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; if (label) text(label, x, y + 1 * ui, ctx.font, '#fff'); ctx.textBaseline = 'alphabetic';
  });
  if (badges) badges();
  return placed;
}

function Verse({ v, c }) {
  if (!v) return null;
  return (
    <figure className="m-0 mt-3">
      <div dir="rtl" lang="fa" style={{ fontFamily: NAST, fontSize: 15.5, lineHeight: 2.35, color: c.text }}><div>{v[2]}</div><div style={{ paddingInlineStart: 22 }}>{v[3]}</div></div>
      <figcaption className="mt-2 text-[13px] leading-[1.5]" style={{ color: c.mute }}>{v[4]} <a href={verseUrl(v)} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 whitespace-nowrap" style={{ color: c.accent }}>Read on Ganjoor</a></figcaption>
    </figure>
  );
}

// a short animation. It is fetched whole and typed here, because some hosts serve video files without a video type
const CLIPS = {};
const loadClip = (url) => { if (!CLIPS[url]) CLIPS[url] = fetch(url).then((r) => { if (!r.ok) throw new Error(r.status); return r.blob(); }).then((b) => URL.createObjectURL(new Blob([b], { type: 'video/mp4' }))).catch((e) => { delete CLIPS[url]; throw e; }); return CLIPS[url]; };

function Clip({ base, name, label, calm }) {
  const ref = React.useRef(null), [src, setSrc] = React.useState(''), [state, setState] = React.useState('wait'), [slow, setSlow] = React.useState(false);
  React.useEffect(() => { const id = setTimeout(() => setSlow(true), 1200); return () => clearTimeout(id); }, []);
  React.useEffect(() => { let dead = false; loadClip(base + 'video/' + name + '.mp4').then((u) => { if (!dead) setSrc(u); }).catch(() => { if (!dead) setState('error'); }); return () => { dead = true; }; }, [base, name]);
  React.useEffect(() => { if (!src) return; if (calm) { setState('ready'); return; } const id = setTimeout(() => { const v = ref.current; if (v) v.play().catch(() => setState('ready')); }, 900); return () => clearTimeout(id); }, [src]);
  const toggle = () => { const v = ref.current; if (!v || !src) return; if (v.ended) v.currentTime = 0; if (v.paused || v.ended) v.play().catch(() => {}); else v.pause(); };
  const large = () => { const v = ref.current; if (!v || !src) return; v.currentTime = 0; v.play().catch(() => {}); if (v.requestFullscreen) v.requestFullscreen().catch(() => {}); else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen(); };
  const pill = 'h-8 px-3 rounded-full inline-flex items-center gap-1.5 text-[13px] font-medium transition-opacity duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2', look = { background: 'rgba(255,248,234,.94)', color: INK, outlineColor: PAPER }, icon = (d) => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
  const idle = state === 'ready' || state === 'paused' || state === 'ended';
  return (
    <div className="relative overflow-hidden" style={{ aspectRatio: '16 / 9', borderRadius: 7, background: '#E9BE4F', boxShadow: '0 0 0 1px #14265C' }}>
      <video ref={ref} src={src || undefined} poster={base + 'video/' + name + '.webp'} muted playsInline preload="auto" aria-label={label} onClick={toggle} onPlay={() => setState('play')} onPause={(e) => setState(e.currentTarget.ended ? 'ended' : 'paused')} onEnded={() => setState('ended')} className="absolute inset-0 w-full h-full block cursor-pointer" style={{ objectFit: 'cover' }} />
      <div className="absolute right-2 bottom-2 flex gap-1.5">
        {idle && <button type="button" onClick={toggle} className={pill} style={look}>{icon(state === 'ended' ? 'M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5' : 'M8 5.5v13l10-6.5z')}{state === 'ended' ? 'Play again' : 'Play'}</button>}
        {src && <button type="button" onClick={large} aria-label="Play the animation on the full screen" title="Full screen" className={pill + ' !px-2'} style={look}>{icon('M5 9V5h4M19 9V5h-4M5 15v4h4M19 15v4h-4')}</button>}
      </div>
      {slow && !src && state === 'wait' && <div aria-live="polite" className="absolute left-2 bottom-2 h-8 px-3 rounded-full inline-flex items-center text-[13px]" style={look}>Loading the animation</div>}
      {state === 'error' && <div role="status" className="absolute left-2 bottom-2 h-8 px-3 rounded-full inline-flex items-center text-[13px]" style={look}>The animation could not load</div>}
    </div>
  );
}

export default function ShahnamehMap() {
  const { theme } = useTheme(), dark = theme === 'dark';
  const c = dark ? { text: '#F4F4F5', mute: '#A1A1AA', line: 'rgba(255,255,255,.12)', hover: 'rgba(255,255,255,.06)', on: 'rgba(143,176,240,.16)', accent: '#9DBBF5', bg: '#18181B', solid: '#F4F4F5', solidText: '#18181B' } : { text: '#18181B', mute: '#5F5F68', line: 'rgba(24,24,27,.13)', hover: 'rgba(24,24,27,.045)', on: 'rgba(27,52,118,.09)', accent: '#1B3476', bg: '#FFFFFF', solid: '#1B3476', solidText: '#FFFFFF' };
  const store = ASSETS;
  const root = React.useRef(null), box = React.useRef(null), cv = React.useRef(null), view = React.useRef(null), assets = React.useRef(null), placed = React.useRef([]), hoverRef = React.useRef(null), prog = React.useRef(1), anim = React.useRef(0), raf = React.useRef(0), pushed = React.useRef(false), size = React.useRef([0, 0]), panelRef = React.useRef(null);
  const [frame, setFrame] = React.useState(null), [ready, setReady] = React.useState(false), [err, setErr] = React.useState(''), [try_, setTry] = React.useState(0);
  const [sel, setSel] = React.useState(readUrl), [stop, setStop] = React.useState(null), [lang, setLang] = React.useState('fa'), [modern, setModern] = React.useState(false), [tab, setTab] = React.useState('stories'), [q, setQ] = React.useState(''), [about, setAbout] = React.useState(false), [busy, setBusy] = React.useState(''), [trip, setTrip] = React.useState(0), [playing, setPlaying] = React.useState(false);
  const ride = React.useRef(0), want = React.useRef(readKhan());
  const wide = frame ? frame.w >= 820 : true, roomy = !!frame && frame.w >= 1180, CARD = 410;
  const live = React.useRef({}); live.current = { sel, stop, lang, modern, trip, roomy };
  const calm = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // use the whole pane rather than the reading column
  React.useLayoutEffect(() => {
    const el = root.current; if (!el) return; const host = el.parentElement; let pane = host;
    while (pane && pane !== document.body) { if (/(auto|scroll)/.test(getComputedStyle(pane).overflowY) && pane !== host) break; pane = pane.parentElement; }
    pane = pane && pane !== document.body ? pane : document.documentElement;
    const fit = () => { const a = pane.getBoundingClientRect(), b = host.getBoundingClientRect(), g = pane.clientWidth < 700 ? 8 : 16; setFrame((f) => { const n = { ml: Math.round(a.left + g - b.left), w: Math.round(pane.clientWidth - 2 * g) }; return f && f.ml === n.ml && f.w === n.w ? f : n; }); };
    fit(); const ro = new ResizeObserver(fit); ro.observe(pane); ro.observe(host); return () => ro.disconnect();
  }, []);

  React.useEffect(() => {
    if (!store.url) return; let dead = false; setErr('');
    const blob = async (n) => { const r = await fetch(store.url + n); if (!r.ok) throw new Error(n + ' ' + r.status); return n.endsWith('.json') ? r.json() : createImageBitmap(await r.blob()); };
    const names = Object.keys(ASPECT), scenes = names.filter((n) => !ART.some((a) => a[0] === n)), first = names.filter((n) => ART.some((a) => a[0] === n));
    (async () => {
      try {
        const [geo, land, water, ...art] = await Promise.all([blob('geo.json'), blob('land.webp'), blob('water.webp'), ...first.map((n) => blob('art/' + n + '.webp'))]);
        const fa = PLACES.map((p) => p.fa).join(''); 
        await Promise.race([Promise.all([document.fonts.load('700 40px ' + NAST, fa), document.fonts.load('500 40px ' + NAST, fa), document.fonts.load('700 20px ' + MARK, fa + 'Aa1'), document.fonts.load('600 20px ' + MARK, fa + 'Aa1'), document.fonts.load('500 20px ' + MARK, 'Aa')]).catch(() => {}), new Promise((r) => setTimeout(r, 5000))]);
        if (dead) return;
        assets.current = { land, water, sea: new Path2D(geo.sea), major: new Path2D(geo.major), minor: new Path2D(geo.minor), oxus: new Path2D(geo.oxus), modern: new Path2D(geo.modern), art: Object.fromEntries(first.map((n, i) => [n, art[i]])) };
        setReady(true);
        const now = live.current.sel && STORIES.find((s) => s.id === live.current.sel.id); if (now && now.art) scenes.sort((x, y) => (y === now.art[0]) - (x === now.art[0]));
        scenes.forEach((n) => blob('art/' + n + '.webp').then((b) => { if (dead) return; assets.current.art[n] = b; ask(); }).catch(() => {}));
      } catch (e) { if (!dead) setErr(String(e.message || e)); }
    })();
    return () => { dead = true; };
  }, [store.url, try_]);

  const clampV = (v) => { const [w, h] = size.current, mn = Math.max(w / W, h / H), k = Math.max(mn, Math.min(6, v.k)); return { k, x: Math.min(0, Math.max(w - W * k, v.x)), y: Math.min(0, Math.max(h - H * k, v.y)) }; };
  const draw = React.useCallback(() => {
    raf.current = 0; const el = cv.current, A = assets.current; if (!el || !A || !view.current) return; const [w, h] = size.current; if (!w || !h) return;
    const d = Math.min(2.5, window.devicePixelRatio || 1), ctx = el.getContext('2d'); ctx.setTransform(d, 0, 0, d, 0, 0);
    placed.current = paint(ctx, { w, h, v: view.current, A, ...live.current, hover: hoverRef.current, prog: prog.current, ride: ride.current, ui: 1, all: false });
  }, []);
  const ask = React.useCallback(() => { if (document.hidden) { draw(); return; } if (!raf.current) raf.current = requestAnimationFrame(draw); }, [draw]);
  const centre = (lon, lat, k) => { const [w, h] = size.current, p = LCC(lon, lat); return clampV({ k, x: w / 2 - p[0] * k, y: h / 2 - p[1] * k }); };
  const home = () => { const [w, h] = size.current; return centre(HOME[0], HOME[1], Math.max(w / W, h / H, w < 620 ? 0.42 : 0)); };
  const fly = (to, ms, tick) => {
    cancelAnimationFrame(anim.current); const a = { ...view.current }; if (calm() || document.hidden) { view.current = to; if (tick) tick(1); ask(); draw(); return; }
    const [w, h] = size.current, ca = [(w / 2 - a.x) / a.k, (h / 2 - a.y) / a.k], cb = [(w / 2 - to.x) / to.k, (h / 2 - to.y) / to.k], t0 = performance.now(), D = ms || 750;
    const step = (t) => { const u = Math.min(1, (t - t0) / D), e = tick ? (u < 0.5 ? 2 * u * u : 1 - Math.pow(2 - 2 * u, 2) / 2) : 1 - Math.pow(1 - u, 3), k = Math.exp(Math.log(a.k) + (Math.log(to.k) - Math.log(a.k)) * e), x = ca[0] + (cb[0] - ca[0]) * e, y = ca[1] + (cb[1] - ca[1]) * e; view.current = clampV({ k, x: w / 2 - x * k, y: h / 2 - y * k }); if (tick) tick(e); draw(); if (u < 1) anim.current = requestAnimationFrame(step); };
    anim.current = requestAnimationFrame(step);
  };
  // the free part of the map while the verse card is on it
  const room = () => { const [w, h] = size.current; return live.current.roomy ? [CARD + 40, 20, w - 20, h - 62] : [6, 10, w - 6, h - 56]; };
  const tripView = (i) => {
    const s = STORIES.find((x) => live.current.sel && x.id === live.current.sel.id && x.trip) || TRIPS[0], leg = legOf(s), z = REACH / leg.len;
    const [x0, y0, x1, y1] = room(), P = leg.pts, rw = x1 - x0, rh = y1 - y0;
    if (i === 0 || i === LAST) { const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), a = [Math.min(...xs), Math.min(...ys)], b = [Math.max(...xs), Math.max(...ys)], px = Math.min(105, rw * 0.13), k = Math.min(1.9 * z, (rw - 2 * px) / (b[0] - a[0]), (rh - 150) / (b[1] - a[1])); return clampV({ k, x: (x0 + x1) / 2 - (a[0] + b[0]) / 2 * k, y: (y0 + y1) / 2 + 14 - (a[1] + b[1]) / 2 * k }); }
    const k = z * Math.min(2.7, Math.max(1.75, rw / 255)), p = P[i * 48 / LAST], to = s.trip[i].at || [i % 2 ? 1 : -1, 0]; return clampV({ k, x: (x0 + x1) / 2 - to[0] * Math.min(110, rw * 0.17) - p[0] * k, y: (y0 + y1) / 2 + 12 - (to[1] < 0 ? -1.25 : to[1]) * Math.min(96, rh * 0.17) - p[1] * k });
  };
  const travel = (i) => { const n = Math.max(0, Math.min(LAST, i)), from = ride.current; live.current.trip = n; setTrip(n); writeKhan(n); fly(tripView(n), 1100 + 850 * Math.min(2.6, Math.abs(n - from)), (e) => { ride.current = from + (n - from) * e; }); };
  const goTo = (i) => { setPlaying(false); travel(i); if (!live.current.roomy && panelRef.current) panelRef.current.scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' }); };
  const play = () => { if (playing) { setPlaying(false); return; } if (trip >= LAST) { ride.current = 0; travel(0); } setPlaying(true); };
  const halt = () => { cancelAnimationFrame(anim.current); ride.current = live.current.trip; };
  // the card of a story goes where it does not cover the road: on the left, on the right, or into the panel
  const boxOf = (s) => { let P = s.legs.flatMap((l) => l.pts); if (s.art) { const a = LCC(s.art[1], s.art[2]), hw = s.art[3] / 2; P = P.concat([[a[0] - hw, a[1]], [a[0] + hw, a[1] - s.art[3] * 0.9]]); } const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
  const zoomFor = (b, w, h) => { const pad = Math.min(90, w * 0.12); return clampV({ k: Math.min(1.25, (w - 2 * pad) / Math.max(60, b[2] - b[0]), (h - 48 - 2 * Math.min(pad, h * 0.1)) / Math.max(60, b[3] - b[1])), x: 0, y: 0 }).k; };
  const sideOf = (s) => { const [w, h] = size.current; if (!s.clip || !live.current.roomy || !w || !s.legs.length) return null; const b = boxOf(s), take = CARD + 40, k = zoomFor(b, w - take, h); if ((b[2] - b[0]) * k > w - take - 30) return null; if (b[0] * k > take) return 'left'; return (W - b[2]) * k > take ? 'right' : null; };
  const fitTo = (s) => { if (s.trip) return tripView(live.current.trip); const [w, h] = size.current; if (!s.legs.length) return home(); const side = sideOf(s), take = side ? CARD + 40 : 0, b = boxOf(s), k = zoomFor(b, w - take, h); return clampV({ k, x: (side === 'left' ? w + take : w - take) / 2 - ((b[0] + b[2]) / 2) * k, y: (h - 48) / 2 - ((b[1] + b[3]) / 2) * k }); };

  React.useEffect(() => {
    const el = box.current; if (!el) return;
    const fit = () => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; const old = size.current; const d = Math.min(2.5, window.devicePixelRatio || 1); size.current = [w, h]; cv.current.width = Math.round(w * d); cv.current.height = Math.round(h * d); if (!view.current) view.current = home(); else { const v = view.current; view.current = clampV({ k: v.k, x: v.x + (w - old[0]) / 2, y: v.y + (h - old[1]) / 2 }); } draw(); };
    fit(); const ro = new ResizeObserver(fit); ro.observe(el); return () => ro.disconnect();
  }, [!!frame, wide]);

  // react to selection: move the view, then draw the road
  const selKey = sel ? sel.type + sel.id : '';
  React.useEffect(() => {
    if (!ready) return; setStop(null); setPlaying(false); if (panelRef.current) panelRef.current.scrollTop = 0;
    if (!sel) { prog.current = 1; ask(); return; }
    if (sel.type === 'place') { const p = BY[sel.id], [w, h] = size.current, base = Math.max(w / W, h / H); prog.current = 1; const k = p.k === 'realm' ? Math.max(view.current.k, base) : Math.max(view.current.k, base * 2.1); const sx = p.xy[0] * view.current.k + view.current.x, sy = p.xy[1] * view.current.k + view.current.y; if (k > view.current.k * 1.02 || sx < 80 || sy < 60 || sx > w - 80 || sy > h - 60) fly(centre(p.lon, p.lat, k)); else ask(); return; }
    const s = STORIES.find((x) => x.id === sel.id);
    if (s.trip) { const n = want.current; want.current = 0; prog.current = 1; ride.current = n; live.current.trip = n; setTrip(n); fly(tripView(n)); setPlaying(!n && !calm()); return; }
    prog.current = calm() || document.hidden ? 1 : 0; fly(fitTo(s)); if (prog.current === 1) { ask(); return; }
    let id = 0; const t0 = performance.now() + 450, D = Math.min(5200, 1300 + s.total * 0.75); const step = (t) => { prog.current = Math.max(0, Math.min(1, (t - t0) / D)); draw(); if (prog.current < 1) id = requestAnimationFrame(step); }; id = requestAnimationFrame(step); return () => cancelAnimationFrame(id);
  }, [selKey, ready]);
  React.useEffect(() => {
    if (!playing || !ready) return; if (trip >= LAST) { setPlaying(false); return; }
    const id = setTimeout(() => travel(trip + 1), !trip ? 4200 : story && story.trip && story.trip[trip].clip ? story.trip[trip].secs * 1000 + 8000 : 9000); return () => clearTimeout(id);
  }, [playing, trip, ready]);
  React.useEffect(() => { const n = story && story.trip && trip > 0 && story.trip[trip + 1]; if (n && n.clip && store.url) loadClip(store.url + 'video/' + n.clip + '.mp4').catch(() => {}); }, [selKey, trip, store.url]);
  React.useEffect(() => { const f = () => { if (document.hidden) setPlaying(false); }; document.addEventListener('visibilitychange', f); return () => document.removeEventListener('visibilitychange', f); }, []);
  React.useEffect(() => { const el = panelRef.current, row = roomy && el && el.querySelector('[data-step="' + trip + '"]'); if (!row) return; const a = el.getBoundingClientRect(), b = row.getBoundingClientRect(); if (b.top < a.top + 8 || b.bottom > a.bottom - 8) el.scrollTo({ top: el.scrollTop + b.top - a.top - a.height * 0.35, behavior: calm() ? 'auto' : 'smooth' }); }, [trip, roomy]);
  React.useEffect(() => { ask(); }, [lang, modern, stop, ready, dark, trip]);
  React.useEffect(() => { const f = () => { pushed.current = false; want.current = readKhan(); setSel(readUrl()); }; window.addEventListener('popstate', f); return () => window.removeEventListener('popstate', f); }, []);
  React.useEffect(() => () => { cancelAnimationFrame(anim.current); cancelAnimationFrame(raf.current); }, []);

  const open = (n) => { want.current = 0; const first = !live.current.sel; writeUrl(n, first); if (first) pushed.current = true; setSel(n); };
  const back = () => { if (pushed.current) { pushed.current = false; window.history.back(); } else { writeUrl(null, false); setSel(null); } };

  // pointer, wheel and keyboard
  const zoomAt = (x, y, f) => { halt(); const v = view.current, k = clampV({ ...v, k: v.k * f }).k; view.current = clampV({ k, x: x - (x - v.x) * k / v.k, y: y - (y - v.y) * k / v.k }); ask(); };
  const pick = (x, y) => { let best = null, bd = 15; placed.current.forEach((p) => { if (p.pt) { const d = Math.hypot(p.pt[0] - x, p.pt[1] - y); if (d < bd) { bd = d; best = p.id; } } }); if (best) return best; const inB = (p) => p.b && x >= p.b[0] - 3 && x <= p.b[2] + 3 && y >= p.b[1] - 3 && y <= p.b[3] + 3; const a = placed.current.find((p) => !p.low && inB(p)) || placed.current.slice().reverse().find((p) => p.low && inB(p)); return a ? a.id : null; };
  React.useEffect(() => {
    const el = cv.current; if (!el) return; const P = new Map(); let moved = false, pinch = 0;
    const at = (e) => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const down = (e) => { e.stopPropagation(); if (e.button) return; try { el.setPointerCapture(e.pointerId); } catch (_) {} halt(); P.set(e.pointerId, at(e)); if (P.size === 1) moved = false; pinch = 0; };
    const move = (e) => {
      const p = at(e);
      if (!P.has(e.pointerId)) { const n = pick(p[0], p[1]); if (n !== hoverRef.current) { hoverRef.current = n; el.style.cursor = n ? 'pointer' : 'grab'; ask(); } return; }
      const o = P.get(e.pointerId);
      if (P.size === 1) { const dx = p[0] - o[0], dy = p[1] - o[1]; if (!moved && Math.hypot(dx, dy) < 4) return; if (!moved) setPlaying(false); moved = true; el.style.cursor = 'grabbing'; const v = view.current; view.current = clampV({ k: v.k, x: v.x + dx, y: v.y + dy }); P.set(e.pointerId, p); ask(); }
      else { P.set(e.pointerId, p); moved = true; const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoomAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, d / pinch); pinch = d; }
    };
    const up = (e) => { if (!P.has(e.pointerId)) return; P.delete(e.pointerId); pinch = 0; el.style.cursor = 'grab'; if (!moved && e.type === 'pointerup') { const p = at(e), n = pick(p[0], p[1]); if (n && n.startsWith('khan:')) goTo(Number(n.slice(5))); else if (n && n.startsWith('story:')) open({ type: 'story', id: n.slice(6) }); else if (n) { const s = live.current.sel && live.current.sel.type === 'story' && STORIES.find((x) => x.id === live.current.sel.id), st = s && s.list.find((x) => x.p === n); if (st && st.step != null) goTo(st.step); else if (st && s.trip && st.p === s.list[s.tripLeg || 0].p) goTo(0); else if (st && s.trip && st === s.list[s.list.length - 1]) goTo(LAST); else if (st && s.trip) open({ type: 'place', id: n }); else if (st) setStop(st.key); else open({ type: 'place', id: n }); } } };
    const leave = () => { if (hoverRef.current) { hoverRef.current = null; ask(); } };
    const wheel = (e) => { e.preventDefault(); e.stopPropagation(); setPlaying(false); const p = at(e); zoomAt(p[0], p[1], Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : e.ctrlKey ? 0.012 : 0.0018))); };
    const dbl = (e) => { const p = at(e); zoomAt(p[0], p[1], 1.6); }, touch = (e) => e.stopPropagation();
    const L = [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up], ['pointerleave', leave], ['dblclick', dbl], ['touchstart', touch]]; L.forEach(([n, f]) => el.addEventListener(n, f)); el.addEventListener('wheel', wheel, { passive: false });
    return () => { L.forEach(([n, f]) => el.removeEventListener(n, f)); el.removeEventListener('wheel', wheel); };
  }, [!!frame, wide]);
  const mid = (f) => { const [w, h] = size.current; zoomAt(w / 2, h / 2, f); };
  const keys = (e) => { const d = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60] }[e.key]; if (d) { const v = view.current; view.current = clampV({ k: v.k, x: v.x + d[0], y: v.y + d[1] }); ask(); } else if (e.key === '+' || e.key === '=') mid(1.3); else if (e.key === '-') mid(1 / 1.3); else return; e.preventDefault(); };

  const save = async () => {
    if (!assets.current || busy) return; setBusy('Preparing the image');
    try {
      await new Promise((r) => setTimeout(r, 30)); const f = 1.5, o = document.createElement('canvas'); o.width = W * f; o.height = H * f; const x = o.getContext('2d');
      paint(x, { w: W * f, h: H * f, v: { k: f, x: 0, y: 0 }, A: assets.current, lang, modern, sel, stop: null, hover: null, prog: 1, ride: LAST, trip: null, ui: 1.55, all: !(sel && sel.type === 'story') });
      const cx = 2130, cy = 2395, s = sel && sel.type === 'story' ? STORIES.find((z) => z.id === sel.id) : null; x.textAlign = 'center'; x.fillStyle = '#F0C75E'; x.direction = 'rtl'; x.font = '700 92px ' + NAST; x.fillText(s ? s.fa : 'جهانِ شاهنامه', cx, cy); x.direction = 'ltr'; x.fillStyle = '#E6EEFC'; x.font = '500 46px ' + MARK; x.fillText(s ? s.en : 'The World of the Shahnameh', cx, cy + 112);
      [[6, 12, '#14265C'], [20, 16, '#E9C767'], [31, 5, '#14265C'], [36, 5, '#C42F1D']].forEach(([d, lw, col]) => { x.strokeStyle = col; x.lineWidth = lw; x.strokeRect(d, d, o.width - 2 * d, o.height - 2 * d); });
      const b = await new Promise((r) => o.toBlob(r, 'image/jpeg', 0.93)); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'shahnameh-map' + (s ? '-' + s.id : '') + '.jpg'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); setBusy('');
    } catch (e) { setBusy('Could not save the image'); setTimeout(() => setBusy(''), 3500); }
  };

  const story = sel && sel.type === 'story' ? STORIES.find((s) => s.id === sel.id) : null, place = sel && sel.type === 'place' ? BY[sel.id] : null;
  const needle = q.trim().toLowerCase().replace(/ي/g, 'ی').replace(/ك/g, 'ک'), strip = (t) => t.replace(/[\u064B-\u0652\u200c]/g, '').toLowerCase();
  const found = PLACES.filter((p) => !needle || strip(p.fa).includes(strip(needle)) || p.en.toLowerCase().includes(needle) || p.today.toLowerCase().includes(needle)).sort((a, b) => a.en.localeCompare(b.en));
  const pickStop = (s) => { const n = stop === s.key ? null : s.key; setStop(n); if (n) { const p = BY[s.p], v = view.current, [w, h] = size.current, x = p.sxy[0] * v.k + v.x, y = p.sxy[1] * v.k + v.y; if (x < 60 || y < 50 || x > w - 60 || y > h - 50) fly(centre(p.lon, p.lat, v.k)); } };
  const btn = 'transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';
  const Img = (n, cls) => store.url ? <img src={store.url + 'art/' + n + '.webp'} alt="" className={cls} draggable={false} /> : null;
  const Row = (key, on, click, inner) => <li key={key}><button type="button" onClick={click} className={btn + ' w-full text-left rounded-lg px-2.5 min-h-[44px] flex items-center justify-between gap-3'} style={{ background: on ? c.on : 'transparent', outlineColor: c.accent }} onMouseEnter={(e) => { if (!on) e.currentTarget.style.background = c.hover; }} onMouseLeave={(e) => { if (!on) e.currentTarget.style.background = 'transparent'; }}>{inner}</button></li>;
  const thumb = (s) => s.clip || s.trip.find((x) => x.clip).clip;
  const StoryRow = (s) => <li key={s.id}><button type="button" onClick={() => open({ type: 'story', id: s.id })} className={btn + ' w-full text-left rounded-lg px-2.5 py-1.5 flex items-center gap-3'} style={{ outlineColor: c.accent }} onMouseEnter={(e) => { e.currentTarget.style.background = c.hover; }} onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}>{store.url && <img src={store.url + 'video/thumb/' + thumb(s) + '.webp'} alt="" width="80" height="45" loading="lazy" decoding="async" draggable={false} className="shrink-0 w-[80px] h-[45px] object-cover" style={{ borderRadius: 6, background: '#E9BE4F', boxShadow: '0 0 0 1px ' + c.line }} />}<span className="min-w-0"><span className="block text-[14px] font-medium leading-snug" style={{ color: c.text }}>{s.en}</span><span dir="rtl" lang="fa" className="block text-left leading-snug" style={{ fontFamily: MARK, fontSize: 17, color: c.mute }}>{s.fa}</span></span></button></li>;
  const Seg = (val, set, opts, label) => <div role="group" aria-label={label} className="inline-flex rounded-full p-[3px]" style={{ background: c.bg, boxShadow: '0 0 0 1px ' + c.line }}>{opts.map(([v, t, l]) => <button key={v} type="button" lang={l} aria-pressed={val === v} onClick={() => set(v)} className={btn + ' rounded-full px-3 h-[30px] text-[13px] font-medium'} style={{ background: val === v ? c.solid : 'transparent', color: val === v ? c.solidText : c.mute, outlineColor: c.accent }}>{t}</button>)}</div>;
  const mapBtn = btn + ' h-9 rounded-full px-3 text-[13px] font-medium inline-flex items-center justify-center gap-1.5', mb = { background: c.bg, color: c.text, boxShadow: '0 0 0 1px ' + c.line, outlineColor: c.accent };

  const List = () => (
    <>
      <div className="px-2.5 pt-1">
        <h1 className="m-0" style={{ color: c.text }}><span dir="rtl" lang="fa" className="block text-left" style={{ fontFamily: NAST, fontWeight: 700, fontSize: 30, lineHeight: 2.3 }}>جهانِ شاهنامه</span><span className="block text-[15px] font-medium">The world of the Shahnameh</span></h1>
        <p className="m-0 mt-1.5 mb-4 text-[13px] leading-[1.5]" style={{ color: c.mute }}>{PLACES.length} places from Ferdowsi's poem on the real terrain, with {STORIES.length} of its stories. Every story has an animation.</p>
        <div className="mb-4 p-1.5" style={leaf}>{TRIPS.map((s, i) => <button key={s.id} type="button" onClick={() => open({ type: 'story', id: s.id })} className={btn + ' w-full rounded-lg pl-2 pr-3 py-1.5 flex items-center gap-3 text-left hover:bg-[rgba(27,52,118,.07)]'} style={{ outlineColor: LAPIS, borderTop: i ? '1px solid rgba(217,178,76,.55)' : 0, borderRadius: i ? '0 0 9px 9px' : '9px 9px 0 0' }}><span className="shrink-0 w-[66px] flex justify-center">{Img(s.rider, 'h-[60px] w-auto')}</span><span className="min-w-0"><span dir="rtl" lang="fa" className="block text-left" style={{ fontFamily: NAST, fontWeight: 700, fontSize: 17, lineHeight: 2.1, color: RED }}>{s.fa}</span><span className="block text-[14px] font-medium leading-snug">{s.call}</span></span></button>)}</div>
        {Seg(tab, setTab, [['stories', 'Stories'], ['places', 'Places']], 'List')}
      </div>
      {tab === 'stories' ? ['Myth', 'Heroes', 'History'].map((age) => <section key={age} className="mt-4"><h2 className="m-0 px-2.5 mb-1 text-[13px] font-medium" style={{ color: c.mute }}>{{ Myth: 'The age of myth', Heroes: 'The age of heroes', History: 'The age of history' }[age]}</h2><ul className="m-0 p-0 list-none">{STORIES.filter((s) => s.age === age && !s.trip).map(StoryRow)}</ul></section>)
        : <section className="mt-3"><div className="px-2.5"><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search in English or فارسی" aria-label="Search places" className="w-full h-10 rounded-full px-4 text-[14px] bg-transparent outline-none focus-visible:outline focus-visible:outline-2" style={{ color: c.text, boxShadow: '0 0 0 1px ' + c.line, outlineColor: c.accent }} /></div><ul className="m-0 mt-2 p-0 list-none">{found.map((p) => Row(p.id, false, () => open({ type: 'place', id: p.id }), <><span className="text-[14px] font-medium" style={{ color: c.text }}>{p.en}</span><span dir="rtl" lang="fa" className="shrink-0" style={{ fontFamily: MARK, fontSize: 17, color: c.mute }}>{p.fa}</span></>))}</ul>{!found.length && <p className="px-2.5 text-[13px]" style={{ color: c.mute }}>No place matches “{q}”.</p>}</section>}
      <section className="mt-5 px-2.5 pb-3 text-[13px] leading-[1.55]" style={{ color: c.mute }}>
        <button type="button" onClick={() => setAbout(!about)} aria-expanded={about} className={btn + ' underline underline-offset-2'} style={{ color: c.accent, outlineColor: c.accent }}>{about ? 'Hide sources and limits' : 'Sources and limits'}</button>
        {about && <div className="mt-2 space-y-2"><p className="m-0">Names, verses and counts come from Ganjoor's text of the Shahnameh, 49,610 couplets. Counts include derived forms, so ایران also counts ایرانیان. Other editions differ. The English lines are plain translations made for this map.</p><p className="m-0">Only the Jeyhun is a border the poem states. The other edges between the realms are soft on purpose, and they mix the poem's different ages.</p><p className="m-0">Modern identifications follow common scholarship, including Encyclopaedia Iranica on Kangdez and the Brazen Fort. A name with ؟ is a guess or a legend. Roads join the stops the poem names; the line between them is drawn, not recorded.</p><p className="m-0">Terrain is from public elevation data and coastlines are from Natural Earth. The Aral Sea has its old, larger size. Rostam's forty days with Sohrab on his shoulders are a folk tale, not part of the poem. The small paintings and the animations are AI-made in the manner of Safavid miniatures.</p></div>}
      </section>
    </>
  );
  // the verse card is drawn as part of the map, so it keeps the map's paper and ink in both themes
  const leaf = { background: PAPER, color: INK, borderRadius: 14, boxShadow: '0 0 0 1px #14265C, inset 0 0 0 3px ' + PAPER + ', inset 0 0 0 4px #D9B24C' }, soft = '#66566E';
  const Journey = () => {
    const s = story.trip[trip], w = wordsOf(story), icon = (d) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>, round = btn + ' w-10 h-10 rounded-full inline-flex items-center justify-center disabled:opacity-35', ring = { boxShadow: 'inset 0 0 0 1px rgba(36,20,46,.28)', color: INK, outlineColor: LAPIS };
    return (
      <section aria-label={'The road: ' + story.en} className="px-5 pt-2.5 pb-4" style={leaf}>
        <style>{'@keyframes khan-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}@media (prefers-reduced-motion:reduce){.khan-in{animation:none!important}}'}</style>
        <div key={trip} className="khan-in" aria-live={playing ? 'off' : 'polite'} style={{ animation: 'khan-in .45s ease-out both' }}>
          <div className="flex items-center justify-between gap-3"><span className="text-[13px] whitespace-nowrap" style={{ color: soft }}>{trip === 0 ? w.before : trip === LAST ? w.after : w.unit + ' ' + trip + ' of 7'}</span><span dir="rtl" lang="fa" style={{ fontFamily: NAST, fontWeight: 700, fontSize: 21, lineHeight: 2.3, color: RED }}>{s.fa + (trip && trip < LAST && (roomy || !wide) ? ': ' + s.fb : '')}</span></div>
          {s.clip && store.url && <div className="mt-1.5 mb-3"><Clip key={s.clip} base={store.url} name={s.clip} calm={calm()} label={s.alt} /></div>}
          <div className="text-[17px] font-semibold leading-snug">{s.en}</div>
          {s.note && <p className="m-0 mt-0.5 text-[13px] leading-[1.5]" style={{ color: soft }}>{s.note[0]} <a href={s.note[1]} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 whitespace-nowrap" style={{ color: LAPIS }}>Source</a></p>}
          {!roomy && <p className="m-0 mt-1 text-[14px] leading-[1.5]" style={{ color: soft }}>{s.t}</p>}
          <div dir="rtl" lang="fa" className="mt-1" style={{ fontFamily: NAST, fontWeight: 500, fontSize: roomy ? 20 : 17, lineHeight: 2.35 }}><div>{s.v[2]}</div><div style={{ textAlign: 'left' }}>{s.v[3]}</div></div>
          <p className="m-0 mt-2 text-[14px] leading-[1.5]">{s.v[4]} <a href={verseUrl(s.v)} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 whitespace-nowrap text-[13px]" style={{ color: LAPIS }}>Read on Ganjoor</a></p>
        </div>
        <div className={'mt-2 pt-1.5 flex items-center gap-2' + (roomy ? '' : ' sticky bottom-0 pb-2 -mb-2')} style={{ background: PAPER }}>
          <button type="button" aria-label={'Previous ' + w.unit.toLowerCase()} title={'Previous ' + w.unit.toLowerCase()} disabled={trip === 0} onClick={() => goTo(trip - 1)} className={round} style={ring}>{icon('M15 6l-6 6 6 6')}</button>
          <button type="button" onClick={play} className={btn + ' h-10 px-5 rounded-full inline-flex items-center gap-2 text-[14px] font-medium'} style={{ background: LAPIS, color: '#fff', outlineColor: LAPIS }}>{playing ? icon('M9 6v12M15 6v12') : icon('M8 5.5v13l10-6.5z')}{playing ? 'Pause' : trip === LAST ? w.again : w.go}</button>
          <button type="button" aria-label={'Next ' + w.unit.toLowerCase()} title={'Next ' + w.unit.toLowerCase()} disabled={trip === LAST} onClick={() => goTo(trip + 1)} className={round} style={ring}>{icon('M9 6l6 6-6 6')}</button>
        </div>
      </section>
    );
  };
  const side = story && !story.trip ? sideOf(story) : null;
  const StoryCard = () => (
    <section aria-label={'The animation: ' + story.en} className="px-5 pt-4 pb-4" style={leaf}>
      {store.url && <Clip key={story.clip} base={store.url} name={story.clip} calm={calm()} label={story.alt} />}
      <p className="m-0 mt-3 text-[15px] font-semibold leading-snug">{story.cap}</p>
      <div dir="rtl" lang="fa" className="mt-0.5" style={{ fontFamily: NAST, fontWeight: 500, fontSize: side ? 20 : 17, lineHeight: 2.35 }}><div>{story.cv[2]}</div><div style={{ textAlign: 'left' }}>{story.cv[3]}</div></div>
      <p className="m-0 mt-2 text-[14px] leading-[1.5]">{story.cv[4]} <a href={verseUrl(story.cv)} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 whitespace-nowrap text-[13px]" style={{ color: LAPIS }}>Read on Ganjoor</a></p>
    </section>
  );
  const TripPanel = () => (
    <div className="px-2.5 pb-4">
      <div className="-ml-2">{Back()}</div>
      {!roomy && <div className="mt-1 mb-4">{Journey()}</div>}
      <h1 className="m-0 mt-1" style={{ color: c.text }}><span dir="rtl" lang="fa" className="block text-left" style={{ fontFamily: NAST, fontWeight: 700, fontSize: 24, lineHeight: 2.5 }}>{story.fa}</span><span className="block text-[17px] font-semibold leading-snug">{story.en}</span></h1>
      <p className="m-0 mt-2.5 text-[14px] leading-[1.55]" style={{ color: c.text }}>{story.intro}</p>
      <ol className="m-0 mt-3 p-0 list-none">{story.trip.map((s, i) => { const on = trip === i, mid = i && i < LAST; return <li key={i} data-step={i}><button type="button" aria-current={on ? 'step' : undefined} onClick={() => goTo(i)} className={btn + ' w-full text-left rounded-lg px-2 py-2.5 flex gap-3'} style={{ background: on ? c.on : 'transparent', outlineColor: c.accent }} onMouseEnter={(e) => { if (!on) e.currentTarget.style.background = c.hover; }} onMouseLeave={(e) => { if (!on) e.currentTarget.style.background = 'transparent'; }}><span className="shrink-0 w-[22px] h-[22px] rounded-full inline-flex items-center justify-center text-[12px] font-semibold text-white" style={mid ? { background: RED } : { boxShadow: 'inset 0 0 0 2px ' + (dark ? '#EF7A6A' : RED) }}>{mid ? i : ''}</span><span className="min-w-0"><span className="block text-[14px] font-semibold leading-[22px]" style={{ color: c.text }}>{s.en} <span dir="rtl" lang="fa" className="font-medium" style={{ fontFamily: MARK, fontSize: 16, color: c.mute }}>{i && i < LAST ? s.fb : s.fa}</span></span><span className="block text-[13px] leading-[1.5]" style={{ color: c.mute }}>{s.t}</span></span></button></li>; })}</ol>
    </div>
  );
  const Back = () => <button type="button" onClick={back} className={btn + ' h-9 pl-2 pr-3 rounded-full inline-flex items-center gap-1 text-[13px] font-medium'} style={{ color: c.accent, outlineColor: c.accent }}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>All stories and places</button>;
  const StoryView = () => (
    <div className="px-2.5 pb-4">
      <div className="-ml-2">{Back()}</div>
      <div className="flex items-end justify-between gap-3 mt-1"><h1 className="m-0 min-w-0" style={{ color: c.text }}><span dir="rtl" lang="fa" className="block text-left" style={{ fontFamily: NAST, fontWeight: 700, fontSize: 24, lineHeight: 2.5 }}>{story.fa}</span><span className="block text-[17px] font-semibold leading-snug">{story.en}</span></h1>{story.art && Img(story.art[0], 'h-[92px] w-auto max-w-[120px] object-contain shrink-0')}</div>
      {!side && story.clip && <div className="mt-3 mb-4">{StoryCard()}</div>}
      <p className="m-0 mt-2.5 text-[14px] leading-[1.55]" style={{ color: c.text }}>{story.intro}</p>
      <ol className="m-0 mt-3 p-0 list-none">{story.list.map((s, i) => { const p = BY[s.p], on = stop === s.key, v = s.v === undefined ? p.v : s.v, head = story.legs && s.ri !== (i ? story.list[i - 1].ri : -1) && story.id === 'khosrow' ? ['Out', 'Home', 'The end'][s.ri] : null; const lab = story.labours && i === (story.labourLeg || 0) ? <li key="lab" className="pl-[42px] pr-1 py-2"><ol className="m-0 p-0 list-none space-y-1.5">{story.labours.map((t, n) => <li key={n} className="flex gap-2.5 text-[13px] leading-[1.45]" style={{ color: c.mute }}><span className="shrink-0 w-[18px] h-[18px] rounded-full inline-flex items-center justify-center text-[11px] font-semibold" style={{ boxShadow: 'inset 0 0 0 1.5px ' + (dark ? '#EF7A6A' : RED), color: dark ? '#EF7A6A' : RED }}>{n + 1}</span>{t}</li>)}</ol></li> : null; return <React.Fragment key={s.key}>{head && <li className="px-2 pt-3 pb-1 text-[13px] font-medium" style={{ color: c.mute }}>{head}</li>}<li className="rounded-lg" style={{ background: on ? c.on : 'transparent' }}><button type="button" aria-expanded={on} onClick={() => pickStop(s)} className={btn + ' w-full text-left rounded-lg px-2 py-2 flex gap-3'} style={{ outlineColor: c.accent }}><span className="shrink-0 w-[22px] h-[22px] rounded-full inline-flex items-center justify-center text-[12px] font-semibold text-white" style={{ background: RED }}>{story.labours ? '' : s.num}</span><span className="min-w-0"><span className="block text-[14px] font-semibold leading-[22px]" style={{ color: c.text }}>{p.en} <span dir="rtl" lang="fa" className="font-medium" style={{ fontFamily: MARK, fontSize: 16, color: c.mute }}>{p.fa}</span></span><span className="block text-[13px] leading-[1.5]" style={{ color: c.mute }}>{s.t}</span></span></button>{on && <div className="pl-[42px] pr-3 pb-3 -mt-1"><Verse v={v} c={c} /><button type="button" onClick={() => open({ type: 'place', id: p.id })} className={btn + ' mt-2 text-[13px] underline underline-offset-2'} style={{ color: c.accent, outlineColor: c.accent }}>About {p.en}</button></div>}</li>{lab}</React.Fragment>; })}</ol>
    </div>
  );
  const PlaceView = () => { const inS = STORIES.filter((s) => s.list.some((x) => x.p === place.id)); return (
    <div className="px-2.5 pb-4">
      <div className="-ml-2">{Back()}</div>
      <h1 className="m-0 mt-1" style={{ color: c.text }}><span dir="rtl" lang="fa" className="block text-left" style={{ fontFamily: NAST, fontWeight: 700, fontSize: 26, lineHeight: 2.4 }}>{place.fa}</span><span className="block text-[17px] font-semibold leading-snug">{place.en}</span></h1>
      <p className="m-0 mt-2.5 text-[14px] leading-[1.55]" style={{ color: c.text }}>{place.t}</p>
      <Verse v={place.v} c={c} />
      <dl className="m-0 mt-4 pt-3 text-[13px] leading-[1.5] grid grid-cols-[72px_1fr] gap-y-1.5" style={{ borderTop: '1px solid ' + c.line, color: c.text }}><dt style={{ color: c.mute }}>Today</dt><dd className="m-0">{place.today}</dd><dt style={{ color: c.mute }}>Location</dt><dd className="m-0">{CERT[place.c]}</dd>{place.n ? <><dt style={{ color: c.mute }}>Named</dt><dd className="m-0">in {place.n.toLocaleString('en-US')} couplets</dd></> : null}</dl>
      {inS.length > 0 && <section className="mt-4"><h2 className="m-0 mb-1 text-[13px] font-medium" style={{ color: c.mute }}>Stories that pass here</h2><ul className="m-0 p-0 list-none -mx-2.5">{inS.map(StoryRow)}</ul></section>}
    </div>); };

  return (
    <div ref={root} className="w-full" style={{ height: 'var(--app-height, 100vh)' }}>
      <div className={wide ? 'flex h-full gap-3' : 'flex flex-col h-full gap-2'} style={frame ? { marginLeft: frame.ml, width: frame.w } : { width: '100%' }}>
        <div ref={box} className="relative overflow-hidden min-w-0 min-h-0" style={{ flex: wide ? '1 1 0' : '0 0 54%', order: wide ? 2 : 1, borderRadius: 14, background: LAPIS }}>
          <canvas ref={cv} tabIndex={0} onKeyDown={keys} role="img" aria-label="Map of the lands of the Shahnameh. Every place and story is also in the list." className="absolute inset-0 w-full h-full touch-none select-none focus-visible:outline-none" style={{ cursor: 'grab' }} />
          <div aria-hidden="true" className="absolute inset-0 pointer-events-none" style={{ borderRadius: 14, boxShadow: 'inset 0 0 0 1px #14265C, inset 0 0 0 4px #E9C767, inset 0 0 0 5px #14265C, inset 0 0 0 6.5px #C42F1D' + (dark ? ', inset 0 0 0 2000px rgba(12,12,24,.14)' : '') }} />
          {!ready && <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-[14px] text-white px-6 text-center" role="status">{err || store.error ? <><span>The map could not load. {err || store.error.message}</span><button type="button" onClick={() => setTry(try_ + 1)} className="h-9 px-4 rounded-full bg-white text-zinc-900 text-[13px] font-medium">Try again</button></> : 'Loading the map'}</div>}
          {ready && <>
            <div className="absolute bottom-4 flex justify-end gap-2" style={{ right: 60 }}>{Seg(lang, setLang, [['fa', 'فارسی', 'fa'], ['en', 'English', 'en']], 'Map labels')}<button type="button" aria-pressed={modern} onClick={() => setModern(!modern)} className={mapBtn} style={modern ? { ...mb, background: c.solid, color: c.solidText } : mb}>Modern borders</button>{wide && <button type="button" onClick={save} className={mapBtn} style={mb}>{busy || 'Save image'}</button>}</div>
            <div className="absolute right-4 bottom-4 flex flex-col rounded-full overflow-hidden" style={{ background: c.bg, boxShadow: '0 0 0 1px ' + c.line, color: c.text }}>{[['Zoom in', () => mid(1.45), 'M12 6v12M6 12h12'], ['Zoom out', () => mid(1 / 1.45), 'M6 12h12'], ['Show the whole map', () => fly(story ? fitTo(story) : home()), 'M5 9V5h4M19 9V5h-4M5 15v4h4M19 15v4h-4']].map(([l, f, d]) => <button key={l} type="button" title={l} aria-label={l} onClick={f} className={btn + ' w-9 h-9 inline-flex items-center justify-center'} style={{ outlineColor: c.accent }}><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg></button>)}</div>
            {story && roomy && (story.trip || side) && <div key={selKey} className={'absolute overflow-y-auto ' + (side === 'right' ? 'right-4 top-4' : 'left-4 bottom-4')} style={{ width: CARD, maxHeight: side === 'right' ? 'calc(100% - 172px)' : 'calc(100% - 32px)', borderRadius: 14, scrollbarWidth: 'thin' }}>{story.trip ? Journey() : StoryCard()}</div>}
            {wide && frame.w > 1080 && !(story && (story.trip || side === 'left')) && <div className="absolute left-4 bottom-4 rounded-full h-9 px-3.5 flex items-center gap-4 text-[12.5px]" style={{ background: c.bg, boxShadow: '0 0 0 1px ' + c.line, color: c.text }}><span className="inline-flex items-center gap-1.5"><svg width="9" height="9" aria-hidden="true"><circle cx="4.5" cy="4.5" r="4" fill="currentColor" /></svg>Known</span><span className="inline-flex items-center gap-1.5"><svg width="10" height="10" aria-hidden="true"><circle cx="5" cy="5" r="3.9" fill="none" stroke="currentColor" strokeWidth="1.7" /></svg>Approximate</span><span className="inline-flex items-center gap-1.5"><b lang="fa" style={{ fontFamily: MARK, fontSize: 17, lineHeight: 1 }}>؟</b>Unknown</span></div>}
          </>}
        </div>
        <aside ref={panelRef} className="min-h-0 overflow-y-auto overscroll-contain" style={{ flex: wide ? '0 0 ' + (frame && frame.w < 1000 ? 300 : 336) + 'px' : '1 1 0', order: wide ? 1 : 2, scrollbarWidth: 'thin' }}>{story && story.trip ? TripPanel() : story ? StoryView() : place ? PlaceView() : List()}</aside>
      </div>
    </div>
  );
}
