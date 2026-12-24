// Drugi prolaz · stanja — peristil F (D1–6) kao funkcija podataka.
// Ulaz: privatna podloga (osnova iz crteža) + visine.json (vertikale iz R04/R06). Isti modul radi u Node-u i u pregledaču.
// Četiri stanja istog mesta: gradja (samo nađeno na mestu), hipoteza (proračun autora + ručice), dozivljaj (sočivo iz matrice teorije), montaza (oba odjednom).

export const STANJA = ['gradja', 'hipoteza', 'dozivljaj', 'montaza'];
export const SOCIVA = ['zona', 'pogled', 'put'];
export const PRAGOVI = ['D/F zapad', 'D/F istok', '16/F'];
export const RUCICE = { zid: [4.5, 6, 8], krov: [0, 12, 20], kapitel: [0.35, 0.45, 0.6], ostatak: [0, 0.5, 1.5], oko: [1.55, 1.65, 1.75], pluteus: [0, 1.3, 1.5, 1.7] };
export const OSNOVNO = { zid: 6, krov: 12, kapitel: 0.45, ostatak: 0, oko: 1.65, pluteus: 0 };
// pluteus: niski zid među stubovima, „continued all the way round the peristyle“ (Elsner 1995, str. 64, Vila misterija, oko 1,5 m).
// Za peristil F nema dokaza; scenario T30. Debljina nije data ni kod Elsnera: 0,30 m je pretpostavka modela.
export const PLUTEUS_DEB = 0.30;
const REDOVI = [['S1', 'S2', 'S3', 'S4', 'S5'], ['J1', 'J2', 'J3', 'J4', 'J5'], ['J1', 'Z', 'S1'], ['J5', 'I', 'S5']];
const OKVIR = { x0: -13, x1: 19, y0: -12, y1: 12 };          // isečak podloge oko peristila
const sred = a => Array.isArray(a) ? (a[0] + a[1]) / 2 : a;
const zaok = (n, d = 3) => Math.round(n * 10 ** d) / 10 ** d;

// --- maska zida (run-length po redovima, ćelija 5 cm) ---
// Simboli stubova su u podlozi deo zidne mase; ovde se izuzimaju, jer stub u stanju Građa ne stoji.
export function maska(P) {
  const { x0, y1, c, nx, ny, rows } = P.grid, st = Object.values(P.stubovi);
  return (x, y) => {
    for (const [sx, sy, rr] of st) if (Math.abs(x - sx) < rr + 0.12 && Math.abs(y - sy) < rr + 0.12) return false;
    const j = Math.floor((x - x0) / c), i = Math.floor((y1 - y) / c);
    if (i < 0 || j < 0 || i >= ny || j >= nx) return true;
    const r = rows[i]; let n = 0;
    for (let k = 0; k < r.length && r[k] <= j; k++) n++;
    return n % 2 === 1;
  };
}

// --- okvir peristila: linije kolonade iz centara stubova, lica zidova iz maske ---
export function okvir(P) {
  const S = P.stubovi, m = k => k.map(n => S[n]), pros = (a, i) => a.reduce((s, v) => s + v[i], 0) / a.length;
  const kx0 = pros(m(['S1', 'J1', 'Z']), 0), kx1 = pros(m(['S5', 'J5', 'I']), 0);
  const ky1 = pros(m(['S1', 'S2', 'S3', 'S4', 'S5']), 1), ky0 = pros(m(['J1', 'J2', 'J3', 'J4', 'J5']), 1);
  const zid = maska(P), cx = (kx0 + kx1) / 2, cy = (ky0 + ky1) / 2;
  const hod = (x, y, dx, dy) => { let t = 0; while (t < 12 && !zid(x + dx * t, y + dy * t)) t += 0.025; return t; };
  // lice zida: najkraći od zraka iz sredina međustubnih polja (zrak kroz vrata daje veću meru i otpada)
  const mid = (a, b, i) => (S[a][i] + S[b][i]) / 2, min = a => Math.min(...a);
  const zy0 = ky0 - min([['J1', 'J2'], ['J2', 'J3'], ['J3', 'J4'], ['J4', 'J5']].map(([a, b]) => hod(mid(a, b, 0), ky0, 0, -1)));
  const zy1 = ky1 + min([['S1', 'S2'], ['S3', 'S4'], ['S4', 'S5']].map(([a, b]) => hod(mid(a, b, 0), ky1, 0, 1)));
  const zx0 = kx0 - min([['J1', 'Z'], ['Z', 'S1']].map(([a, b]) => hod(kx0, mid(a, b, 1), -1, 0)));
  const zx1 = kx1 + min([['J5', 'I'], ['I', 'S5']].map(([a, b]) => hod(kx1, mid(a, b, 1), 1, 0)));
  return { kx0, kx1, ky0, ky1, zx0, zx1, zy0, zy1, cx, cy,
    trem: { jug: ky0 - zy0, sever: zy1 - ky1, zapad: kx0 - zx0, istok: zx1 - kx1 } };
}

// --- visine složenog stuba ---
export function stub(V, r, jaci) {
  const v = V.v, plinta = jaci ? v.V12.m : sred(v.V11.m), baza = jaci ? v.V13a.m : v.V13b.m, stablo = jaci ? v.V17.m : v.V16.m;
  const kapitel = jaci ? r.kapitel : v.V14.m;
  return { plinta, baza, stablo, kapitel, vrhStabla: plinta + baza + stablo, vrh: plinta + baza + stablo + kapitel };
}

// --- pragovi: unutrašnja normala (ka F), debljina zida i dubina trema iz maske ---
export function pragovi(P) {
  const zid = maska(P), O = okvir(P), F = [O.cx, O.cy], out = {};
  for (const ime of [...PRAGOVI, 'F/G prag', 'F zapad']) {
    const u = P.vrata[ime].u_zidu, [a, b] = u.seg, c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
    let n = [-d[1], d[0]]; if (n[0] * (F[0] - c[0]) + n[1] * (F[1] - c[1]) < 0) n = [-n[0], -n[1]];
    const os = Math.abs(n[0]) > Math.abs(n[1]) ? [Math.sign(n[0]), 0] : [0, Math.sign(n[1])];   // zidovi su ortogonalni na tabli do 1°
    // debljina zida: uz dovratnik, 0,3 m van otvora, hod u oba smera do izlaska iz zida
    const q = [a[0] - d[0] * 0.3, a[1] - d[1] * 0.3]; let t1 = 0, t2 = 0;
    while (t1 < 3 && zid(q[0] + os[0] * t1, q[1] + os[1] * t1)) t1 += 0.025;
    while (t2 < 3 && zid(q[0] - os[0] * t2, q[1] - os[1] * t2)) t2 += 0.025;
    const unutra = [c[0] + os[0] * t1, c[1] + os[1] * t1], spolja = [c[0] - os[0] * t2, c[1] - os[1] * t2];
    // dubina trema: od unutrašnjeg lica do linije kolonade
    const trem = os[1] > 0 ? O.ky0 - unutra[1] : os[1] < 0 ? unutra[1] - O.ky1 : os[0] > 0 ? O.kx0 - unutra[0] : unutra[0] - O.kx1;
    out[ime] = { ime, c, d, n: os, sirina: u.sirina, premer: P.vrata[ime].sirina, zid: zaok(t1 + t2, 2), trem: zaok(trem, 2), unutra, spolja,
      oko: [unutra[0] + os[0] * 0.3, unutra[1] + os[1] * 0.3] };
  }
  return out;
}

// --- elementi scene sa visinom po stanju: g = građa (nađeno na mestu), h = hipoteza ---
export function elementi(P, V, r = OSNOVNO) {
  const O = okvir(P), E = [], v = V.v;
  const niz = stub(V, r, false), vis = stub(V, r, true), gredaVrh = v.V18.m, gredaDeb = gredaVrh - niz.vrh;
  for (const [ime, [x, y, rs]] of Object.entries(P.stubovi)) {
    const J = P.jaci_par.includes(ime), s = J ? vis : niz, id = 'stub:' + ime;
    E.push({ id: id + ':plinta', grupa: id, vrsta: 'plinta', oblik: 'kutija', x, y, dx: 2 * rs, dy: 2 * rs, g: [0, s.plinta], h: [0, s.plinta], nivo: 'L1', izvor: J ? 'V12' : 'V11' });
    E.push({ id: id + ':baza', grupa: id, vrsta: 'baza', oblik: 'valjak', x, y, rad: rs * 1.12, g: [s.plinta, 0], h: [s.plinta, s.baza], nivo: 'L1', mesto: 'L3', izvor: J ? 'V13a' : 'V13b' });
    E.push({ id: id + ':stablo', grupa: id, vrsta: 'stablo', oblik: 'valjak', x, y, rad: rs, g: [s.plinta, 0], h: [s.plinta + s.baza, s.stablo], nivo: 'L3', izvor: J ? 'V17' : 'V16' });
    E.push({ id: id + ':kapitel', grupa: id, vrsta: 'kapitel', oblik: 'kutija', x, y, dx: 2.3 * rs, dy: 2.3 * rs, g: [s.plinta, 0], h: [s.vrhStabla, s.kapitel], nivo: J ? 'L5' : 'L1', mesto: 'L3', izvor: J ? 'ručica' : 'V14' });
  }
  // grede: između susednih stubova; nad nižim redom vrh je 3,58 m (V18), nad višim parom nema izvora
  const S = P.stubovi;
  for (const red of REDOVI) for (let i = 0; i + 1 < red.length; i++) {
    const a = S[red[i]], b = S[red[i + 1]], oba = P.jaci_par.includes(red[i]) && P.jaci_par.includes(red[i + 1]);
    const uz = Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]), w = 2 * Math.min(a[2], b[2]);
    const z0 = oba ? vis.vrh : niz.vrh;
    E.push({ id: 'greda:' + red[i] + '-' + red[i + 1], grupa: 'greda', vrsta: 'greda', oblik: 'kutija', x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2,
      dx: uz ? Math.abs(b[0] - a[0]) : w, dy: uz ? w : Math.abs(b[1] - a[1]), g: [0, 0], h: [z0, gredaDeb], nivo: oba ? 'L5' : 'L3', izvor: oba ? 'bez izvora' : 'V18', krajevi: [red[i], red[i + 1]] });
  }
  // pluteus (scenario T30): kutija od lica do lica stuba; u građi ga nema
  if (r.pluteus > 0) for (const q of pluteusi(P)) {
    const uz = Math.abs(q.b[0] - q.a[0]) > Math.abs(q.b[1] - q.a[1]), L = Math.hypot(q.b[0] - q.a[0], q.b[1] - q.a[1]);
    E.push({ id: q.id, grupa: 'pluteus', vrsta: 'pluteus', oblik: 'kutija', x: (q.a[0] + q.b[0]) / 2, y: (q.a[1] + q.b[1]) / 2, dx: uz ? L : PLUTEUS_DEB, dy: uz ? PLUTEUS_DEB : L,
      g: [0, 0], h: [0, r.pluteus], nivo: 'L5', izvor: 'scenario T30 (Elsner 1995, str. 64); za F bez dokaza', krajevi: q.krajevi });
  }
  // krov trema: četiri kosine od grede (3,58 m) do zida; nagib je ručica
  const tg = Math.tan(r.krov * Math.PI / 180), k = (ime, t) => ({ id: 'krov:' + ime, grupa: 'krov', vrsta: 'krov', oblik: 'kosina', t, g: [0, 0], h: [0, 1], nivo: 'L5', izvor: 'bez izvora' });
  const z = d => gredaVrh + d * tg;
  E.push(k('jug', [[O.kx0, O.ky0, gredaVrh], [O.kx1, O.ky0, gredaVrh], [O.zx1, O.zy0, z(O.trem.jug)], [O.zx0, O.zy0, z(O.trem.jug)]]));
  E.push(k('sever', [[O.kx1, O.ky1, gredaVrh], [O.kx0, O.ky1, gredaVrh], [O.zx0, O.zy1, z(O.trem.sever)], [O.zx1, O.zy1, z(O.trem.sever)]]));
  E.push(k('zapad', [[O.kx0, O.ky1, gredaVrh], [O.kx0, O.ky0, gredaVrh], [O.zx0, O.zy0, z(O.trem.zapad)], [O.zx0, O.zy1, z(O.trem.zapad)]]));
  E.push(k('istok', [[O.kx1, O.ky0, gredaVrh], [O.kx1, O.ky1, gredaVrh], [O.zx1, O.zy1, z(O.trem.istok)], [O.zx1, O.zy0, z(O.trem.istok)]]));
  // zidovi: pravougaonici mase iz podloge u isečku; sačuvana visina za F nije objavljena
  let n = 0;
  for (const f of P.fragmenti) for (const [x, y, w, h] of f.r) {
    const cx = x + w / 2, cy = y + h / 2; if (cx < OKVIR.x0 || cx > OKVIR.x1 || cy < OKVIR.y0 || cy > OKVIR.y1) continue;
    E.push({ id: 'zid:' + (n++), grupa: 'zid', vrsta: 'zid', oblik: 'kutija', x: cx, y: cy, dx: w, dy: h, g: [0, r.ostatak || 0], h: [0, r.zid], nivo: 'L5', nivoG: r.ostatak ? 'analogija sa A (V1)' : 'otisak; visina nije objavljena', izvor: 'ručica' });
  }
  // kameni sud: prečnik iz R06 (št. 106), položaj iz crteža; visina nije data
  const [fx, fy, fr] = P.fontana;
  E.push({ id: 'sud', grupa: 'sud', vrsta: 'sud', oblik: 'valjak', x: fx, y: fy, rad: fr, g: [0, 0.05], h: [0, 0.6], nivo: 'L5', nivoG: 'L1 položaj i prečnik', izvor: 'bez izvora za visinu' });
  return E;
}

// nivo znanja elementa u prikazu: ulomak izmerene visine vraćen na stub je L1 po meri, a L3 po položaju
export const OKVIR_SCENE = OKVIR;
export function nivoPrikaza(e, k) {
  if (k === 'g') return e.vrsta === 'zid' ? e.nivoG : e.vrsta === 'sud' ? 'L1 položaj i prečnik' : e.nivo;
  return e.mesto && e.nivo === 'L1' ? 'L1 mera · L3 položaj' : e.nivo;
}
// sažetak onoga što je stvarno podignuto u prikazu (važi i za sočiva, gde je podignut samo deo)
export function sazetakPrikaza(E, pr) {
  const po = {}; let max = 0;
  for (const e of E) {
    const c = pr[e.id], kos = e.oblik === 'kosina'; if (!(kos ? c.h > 0.5 : c.h > 0.04)) continue;
    const k = kos || Math.abs(c.h - e.h[1]) < 1e-9 && Math.abs(c.z0 - e.h[0]) < 1e-9 && !(e.vrsta === 'plinta') ? 'h' : 'g';
    const vrh = kos ? Math.max(...e.t.map(p => p[2])) : c.z0 + c.h, niv = nivoPrikaza(e, k);
    (po[niv] = po[niv] || { delova: 0, max: 0, vrste: {} }); po[niv].delova++; po[niv].max = zaok(Math.max(po[niv].max, vrh)); po[niv].vrste[e.vrsta] = (po[niv].vrste[e.vrsta] || 0) + 1; max = Math.max(max, vrh);
  }
  return { najvise: zaok(max), poNivou: po };
}

// --- sažetak stanja: šta stoji, do koje visine, na kom nivou znanja ---
export function sazetak(E, stanje) {
  const k = stanje === 'gradja' ? 'g' : 'h', po = {};
  let max = 0;
  for (const e of E) {
    const h = e.oblik === 'kosina' ? (k === 'h' ? Math.max(...e.t.map(p => p[2])) : 0) : e[k][0] + e[k][1];
    const stoji = e.oblik === 'kosina' ? k === 'h' : e[k][1] > 0.04 || (e.vrsta === 'plinta');
    if (!stoji) continue;
    const niv = nivoPrikaza(e, k);
    (po[niv] = po[niv] || { delova: 0, max: 0, vrste: {} }); po[niv].delova++; po[niv].max = zaok(Math.max(po[niv].max, h)); po[niv].vrste[e.vrsta] = (po[niv].vrste[e.vrsta] || 0) + 1;
    max = Math.max(max, h);
  }
  return { stanje, najvise: zaok(max), poNivou: po };
}

// --- provere doslednosti i posledice koje zavise od ručica ---
export function posledice(P, V, r = OSNOVNO) {
  const O = okvir(P), v = V.v, niz = stub(V, r, false), vis = stub(V, r, true), PR = pragovi(P);
  const raspon = [v.V11.m[0] + v.V13b.m + v.V16.m + v.V14.m, v.V11.m[1] + v.V13b.m + v.V16.m + v.V14.m];
  const urez = vis.vrhStabla - v.V15.m, out = {
    nizi_stub_vrh: zaok(niz.vrh), nizi_stub_raspon: raspon.map(x => zaok(x)), greda_vrh: v.V18.m, greda_debljina: [zaok(v.V18.m - raspon[1]), zaok(v.V18.m - raspon[0])],
    urez_na_visem_stablu: zaok(urez), urez_u_gredi: urez >= raspon[0] && urez <= v.V18.m,
    visi_stub_vrh: zaok(vis.vrh), visi_iznad_grede: zaok(vis.vrh - v.V18.m), trem_dubina: Object.fromEntries(Object.entries(O.trem).map(([k, x]) => [k, zaok(x, 2)])),
    dvoriste: [zaok(O.kx1 - O.kx0, 2), zaok(O.ky1 - O.ky0, 2)], sa_vrata: {} };
  for (const ime of ['D/F zapad', 'D/F istok']) {
    const p = PR[ime], d1 = O.ky0 - p.oko[1], d2 = O.ky1 - p.oko[1], ugao = Math.atan2(v.V18.m - r.oko, d1);
    const naSeveru = r.oko + d2 * Math.tan(ugao);
    out.sa_vrata[ime] = { do_juzne_grede_m: zaok(d1, 2), granica_pogleda_navise_deg: zaok(ugao * 180 / Math.PI, 1), vidljivo_na_severnom_redu_do_m: zaok(naSeveru, 2),
      vrh_viseg_para_pod_gredom: vis.vrh + (v.V18.m - niz.vrh) <= naSeveru, nebo_nad_dvoristem: r.krov >= 0 };
  }
  return out;
}

// --- izovista sa praga (visina oka, stubovi kao valjci po simbolu iz crteža) ---
export function izovista(P, ime, sa_stubovima = true, N = 720, R = 40) {
  const zid = maska(P), p = pragovi(P)[ime], [ex, ey] = p.oko, st = Object.entries(P.stubovi);
  const tacke = [], pogodak = [];
  for (let i = 0; i < N; i++) {
    const a = 2 * Math.PI * i / N, dx = Math.cos(a), dy = Math.sin(a);
    let tS = R, kS = null;
    if (sa_stubovima) for (const [k, [cx, cy, rr]] of st) {
      const ox = ex - cx, oy = ey - cy, b = ox * dx + oy * dy, c = ox * ox + oy * oy - rr * rr, D = b * b - c;
      if (D > 0) { const t = -b - Math.sqrt(D); if (t > 0 && t < tS) { tS = t; kS = k; } }
    }
    let t = 0; while (t < tS && !zid(ex + dx * t, ey + dy * t)) t += 0.03;
    if (t >= tS) { tacke.push([ex + dx * tS, ey + dy * tS]); pogodak.push(kS ? 'stub:' + kS : null); }
    else { tacke.push([ex + dx * t, ey + dy * t]); pogodak.push('zid'); }
  }
  let A = 0; for (let i = 0; i < N; i++) { const a = tacke[i], b = tacke[(i + 1) % N]; A += (a[0] - ex) * (b[1] - ey) - (b[0] - ex) * (a[1] - ey); }
  // dubina po Schmarsowu: slobodna dužina pred telom u pravcu ulaska
  const kI = Math.round(((Math.atan2(p.n[1], p.n[0]) + 2 * Math.PI) % (2 * Math.PI)) / (2 * Math.PI) * N) % N;
  const dub = Math.hypot(tacke[kI][0] - ex, tacke[kI][1] - ey);
  // prag G: koliki deo otvora (između dovrataka) se vidi
  const G = pragovi(P)['F/G prag'], M = 33; let vid = 0; const delovi = [];
  for (let i = 0; i < M; i++) {
    const s = (i + 0.5) / M - 0.5, tx = G.unutra[0] + G.d[0] * s * G.sirina, ty = G.unutra[1] + G.d[1] * s * G.sirina - 0.05 * Math.sign(G.unutra[1] - ey);
    const L = Math.hypot(tx - ex, ty - ey), ux = (tx - ex) / L, uy = (ty - ey) / L; let ok = true;
    if (sa_stubovima) for (const [, [cx, cy, rr]] of st) { const ox = ex - cx, oy = ey - cy, b = ox * ux + oy * uy, D = b * b - (ox * ox + oy * oy - rr * rr); if (D > 0) { const t = -b - Math.sqrt(D); if (t > 0 && t < L) { ok = false; break; } } }
    if (ok) for (let t = 0.05; t < L - 0.05; t += 0.03) if (zid(ex + ux * t, ey + uy * t)) { ok = false; break; }
    delovi.push(ok ? 1 : 0); vid += ok ? 1 : 0;
  }
  return { prag: ime, oko: p.oko, tacke, pogodak, povrsina: zaok(Math.abs(A) / 2, 1), dubina: zaok(dub, 2), pragG_vidljivo: zaok(vid / M, 2), pragG_delovi: delovi.join(''),
    stubova_u_pogledu: [...new Set(pogodak.filter(x => x && x.startsWith('stub:')))].map(x => x.slice(5)).sort() };
}

// --- put tela od praga do praga G oko prepreka (mreža 0,1 m, telo r = 0,25 m, zatim skraćivanje po vidnoj liniji) ---
export function put(P, ime, sud = true, plut = false) {
  const zid = maska(P), PR = pragovi(P), a = PR[ime], g = PR['F/G prag'], c = 0.1, RT = 0.25;
  const X0 = -11, Y0 = -10, NX = 280, NY = 200, st = Object.values(P.stubovi), [fx, fy, fr] = P.fontana, PL = plut ? pluteusi(P) : [];
  const slobodno = (x, y) => {
    for (const [cx, cy, rr] of st) if (Math.hypot(x - cx, y - cy) < rr + RT) return false;
    if (sud && Math.hypot(x - fx, y - fy) < fr + RT) return false;
    if (plut) for (const q of PL) if (udalj(x, y, q.a, q.b) < PLUTEUS_DEB / 2 + RT) return false;
    for (let k = 0; k < 8; k++) if (zid(x + RT * Math.cos(k * Math.PI / 4), y + RT * Math.sin(k * Math.PI / 4))) return false;
    return !zid(x, y);
  };
  const A = [a.unutra[0] + a.n[0] * 0.4, a.unutra[1] + a.n[1] * 0.4], B = [g.unutra[0] + g.n[0] * 0.4, g.unutra[1] + g.n[1] * 0.4];
  const idx = (x, y) => [Math.round((x - X0) / c), Math.round((y - Y0) / c)], poz = (i, j) => [X0 + i * c, Y0 + j * c];
  const [ai, aj] = idx(...A), [bi, bj] = idx(...B), D = new Float64Array(NX * NY).fill(Infinity), pre = new Int32Array(NX * NY).fill(-1), sl = new Int8Array(NX * NY).fill(-1);
  const free = (i, j) => { const k = j * NX + i; if (sl[k] < 0) sl[k] = slobodno(...poz(i, j)) ? 1 : 0; return sl[k] === 1; };
  const H = [[0, aj * NX + ai]]; D[aj * NX + ai] = 0;
  const push = e => { H.push(e); let i = H.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (H[p][0] <= H[i][0]) break; [H[p], H[i]] = [H[i], H[p]]; i = p; } };
  const pop = () => { const t = H[0], l = H.pop(); if (H.length) { H[0] = l; let i = 0; for (;;) { let m = i; const a2 = 2 * i + 1, b2 = a2 + 1; if (a2 < H.length && H[a2][0] < H[m][0]) m = a2; if (b2 < H.length && H[b2][0] < H[m][0]) m = b2; if (m === i) break; [H[m], H[i]] = [H[i], H[m]]; i = m; } } return t; };
  const cilj = bj * NX + bi;
  while (H.length) {
    const [d, k] = pop(); if (d > D[k]) continue; if (k === cilj) break;
    const i = k % NX, j = (k - i) / NX;
    for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) {
      if (!di && !dj) continue; const ni = i + di, nj = j + dj; if (ni < 0 || nj < 0 || ni >= NX || nj >= NY || !free(ni, nj)) continue;
      const nk = nj * NX + ni, nd = d + (di && dj ? Math.SQRT2 : 1) * c; if (nd < D[nk]) { D[nk] = nd; pre[nk] = k; push([nd, nk]); }
    }
  }
  if (!isFinite(D[cilj])) return { prag: ime, dostizno: false };
  let lin = []; for (let k = cilj; k >= 0; k = pre[k]) lin.push(poz(k % NX, (k - k % NX) / NX)); lin.reverse();
  const vidi = (p, q) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]); for (let t = 0; t <= L; t += 0.05) if (!slobodno(p[0] + (q[0] - p[0]) * t / L, p[1] + (q[1] - p[1]) * t / L)) return false; return true; };
  const kr = [lin[0]]; let i = 0; while (i < lin.length - 1) { let j = lin.length - 1; while (j > i + 1 && !vidi(lin[i], lin[j])) j--; kr.push(lin[j]); i = j; }
  let duz = 0; for (let k = 1; k < kr.length; k++) duz += Math.hypot(kr[k][0] - kr[k - 1][0], kr[k][1] - kr[k - 1][1]);
  const prava = Math.hypot(B[0] - A[0], B[1] - A[1]);
  return { prag: ime, dostizno: true, od: A.map(x => zaok(x, 2)), do: B.map(x => zaok(x, 2)), prava_m: zaok(prava, 2), put_m: zaok(duz, 2), odnos: zaok(duz / prava, 3), skretanja: kr.length - 2, prava_slobodna: vidi(A, B), linija: kr.map(p => p.map(x => zaok(x, 2))) };
}

// --- cilj prikaza: visina svakog elementa u izabranom stanju ---
// vraća { [id]: {z0, h, duh} }; duh = 1 znači da se hipoteza crta kao obris preko građe
export function prikaz(P, V, E, st, r = OSNOVNO) {
  const out = {}, PR = st.stanje === 'dozivljaj' ? pragovi(P) : null;
  let uZoni = null, vidjeno = null;
  if (st.stanje === 'dozivljaj' && st.socivo === 'zona') {
    const Z = zone(P, V); uZoni = e => Z.some(z => Math.abs((e.x ?? 1e9) - z.x) <= z.dx / 2 + 0.9 && Math.abs((e.y ?? 1e9) - z.y) <= z.dy / 2 + 0.9);
  }
  if (st.stanje === 'dozivljaj' && st.socivo === 'pogled') {
    const I = izovista(P, st.prag), vs = new Set(I.stubova_u_pogledu), zidP = I.tacke.filter((_, i) => I.pogodak[i] === 'zid');
    const dn = pragovi(P)[st.prag].n;
    vidjeno = e => e.grupa.startsWith('stub:') ? vs.has(e.grupa.slice(5)) : e.vrsta === 'greda' || e.vrsta === 'pluteus' ? e.krajevi.some(k => vs.has(k))
      : e.vrsta === 'zid' ? zidP.some(p => Math.abs(p[0] - e.x) <= e.dx / 2 + 0.08 && Math.abs(p[1] - e.y) <= e.dy / 2 + 0.08) : e.vrsta === 'sud';
    void dn;
  }
  for (const e of E) {
    let k = 'g', duh = 0;
    if (st.stanje === 'hipoteza') k = 'h';
    else if (st.stanje === 'montaza') { k = 'g'; duh = 1; }
    else if (st.stanje === 'dozivljaj') {
      if (st.socivo === 'zona') k = e.vrsta !== 'krov' && uZoni(e) ? 'h' : 'g';
      else if (st.socivo === 'pogled') k = e.vrsta !== 'krov' && vidjeno(e) ? 'h' : 'g';
      else k = e.vrsta === 'krov' ? 'g' : 'h';
    }
    out[e.id] = { z0: e[k][0], h: e[k][1], duh };
  }
  void PR; void r;
  return out;
}

// --- zone pragova (Benjamin O2a,1): od spoljnog lica zida do linije kolonade ---
export function zone(P, V) {
  const PR = pragovi(P), out = [];
  for (const ime of [...PRAGOVI, 'F/G prag']) {
    const p = PR[ime], L = p.zid + p.trem, c = [p.spolja[0] + p.n[0] * L / 2, p.spolja[1] + p.n[1] * L / 2], uzX = Math.abs(p.n[0]) > 0;
    out.push({ ime, x: c[0], y: c[1], dx: uzX ? L : p.sirina, dy: uzX ? p.sirina : L, visina: V.v.V18.m, zid: p.zid, trem: p.trem, dubina: zaok(L, 2), sirina: p.sirina, odnos: zaok(L / p.sirina, 2) });
  }
  return out;
}

// --- pluteus i dve tačke gledanja (Elsner 1995, str. 64–66, sl. 5) ---
const udalj = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy); };
// odsečci pluteusa: između susednih stubova svakog reda, od lica do lica stuba
export function pluteusi(P) {
  const S = P.stubovi, out = [];
  for (const red of REDOVI) for (let i = 0; i + 1 < red.length; i++) {
    const a = S[red[i]], b = S[red[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
    out.push({ id: 'pluteus:' + red[i] + '-' + red[i + 1], krajevi: [red[i], red[i + 1]], a: [a[0] + u[0] * a[2], a[1] + u[1] * a[2]], b: [b[0] - u[0] * b[2], b[1] - u[1] * b[2]] });
  }
  return out;
}
// A: sredina otvorenog dvorišta; B: južni trem na osi praga G, na pola dubine trema. Obe gledaju ka pragu G.
export function tackeGledanja(P) {
  const O = okvir(P), G = pragovi(P)['F/G prag'];
  return { A: { ime: 'A · dvorište', oko: [O.cx, O.cy], ka: G.unutra }, B: { ime: 'B · trem', oko: [G.c[0], (O.zy0 + O.ky0) / 2], ka: G.unutra } };
}
// presek prave oko→cilj sa osom pluteusa, pomeren na dalje lice zida (pola debljine po kosom zraku): deo puta s ∈ (0,1)
function presek(e, q, a, b) {
  const rx = q[0] - e[0], ry = q[1] - e[1], sx = b[0] - a[0], sy = b[1] - a[1], d = rx * sy - ry * sx; if (Math.abs(d) < 1e-12) return -1;
  const t = ((a[0] - e[0]) * sy - (a[1] - e[1]) * sx) / d, u = ((a[0] - e[0]) * ry - (a[1] - e[1]) * rx) / d;
  if (!(t > 1e-6 && t < 1 - 1e-6 && u >= 0 && u <= 1)) return -1;
  const sin = Math.abs(d) / (Math.hypot(rx, ry) * Math.hypot(sx, sy));
  return Math.min(1 - 1e-6, t + PLUTEUS_DEB / 2 / (sin * Math.hypot(rx, ry)));
}
// vidljivost u osnovi (zidovi i stubovi su viši od oka u svakom stanju sa nadgradnjom) i najdalji prelaz preko pluteusa
function zrak(P, zid, st, PL, e, q) {
  const L = Math.hypot(q[0] - e[0], q[1] - e[1]), ux = (q[0] - e[0]) / L, uy = (q[1] - e[1]) / L;
  for (const [cx, cy, rr] of st) { const ox = e[0] - cx, oy = e[1] - cy, b = ox * ux + oy * uy, D = b * b - (ox * ox + oy * oy - rr * rr); if (D > 0) { const t = -b - Math.sqrt(D); if (t > 0 && t < L) return null; } }
  for (let t = 0.05; t < L - 0.05; t += 0.04) if (zid(e[0] + ux * t, e[1] + uy * t)) return null;
  let s = 0; for (const p of PL) { const x = presek(e, q, p.a, p.b); if (x > s) s = x; }
  return { s, L };
}
// najniža vidljiva visina na cilju: zrak oko→cilj mora proći iznad pluteusa na mestu najdaljeg prelaza
export const najnizaVidljiva = (s, oko, hP) => s > 0 && hP > 0 ? Math.max(0, oko - (oko - hP) / s) : 0;
// osnova polja (ne zavisi od ručica): za svaku ćeliju poda unutar peristila — vidi li se u osnovi i gde zrak prelazi pluteus
export function poljeOsnova(P, oko, c = 0.25) {
  const O = okvir(P), zid = maska(P), st = Object.values(P.stubovi), PL = pluteusi(P), [fx, fy, fr] = P.fontana, celije = [];
  for (let y = O.zy0 + c / 2; y < O.zy1; y += c) for (let x = O.zx0 + c / 2; x < O.zx1; x += c) {
    if (zid(x, y) || st.some(([cx, cy, rr]) => Math.hypot(x - cx, y - cy) < rr) || Math.hypot(x - fx, y - fy) < fr || PL.some(p => udalj(x, y, p.a, p.b) < PLUTEUS_DEB / 2)) continue;
    if (Math.hypot(x - oko[0], y - oko[1]) < 0.3) continue;
    const z = x > O.kx0 && x < O.kx1 && y > O.ky0 && y < O.ky1 ? 'dvoriste' : 'trem', w = zrak(P, zid, st, PL, oko, [x, y]);
    celije.push([x, y, z, w ? w.s : -1]);
  }
  // prag G: 33 tačke preko otvora, odmah iza unutrašnjeg lica zida (kao u izovisti)
  const G = pragovi(P)['F/G prag'], prag = [];
  for (let i = 0; i < 33; i++) { const sv = (i + 0.5) / 33 - 0.5, q = [G.unutra[0] + G.d[0] * sv * G.sirina, G.unutra[1] + G.d[1] * sv * G.sirina - 0.05 * Math.sign(G.unutra[1] - oko[1])]; const w = zrak(P, zid, st, PL, oko, q); prag.push(w ? w.s : -1); }
  return { oko, c, celije, prag };
}
// mere polja za zadatu visinu oka i pluteusa: m² poda nad kojim se vidi visina h (0 = pod, 1,0 = pojas, 1,6 = glava čoveka)
export const VISINE_CILJA = [0, 1.0, 1.6];
export function polje(B, oko, hP) {
  const a = B.c * B.c, po = { dvoriste: {}, trem: {} }, uk = { dvoriste: 0, trem: 0 };
  for (const z of ['dvoriste', 'trem']) for (const h of VISINE_CILJA) po[z][h] = 0;
  for (const [, , z, s] of B.celije) { uk[z] += a; if (s < 0) continue; const m = najnizaVidljiva(s, oko, hP); for (const h of VISINE_CILJA) if (m <= h + 1e-9) po[z][h] += a; }
  const pragG = {}; for (const h of VISINE_CILJA) pragG[h] = zaok(B.prag.filter(s => s >= 0 && najnizaVidljiva(s, oko, hP) <= h + 1e-9).length / B.prag.length, 2);
  for (const z in po) for (const h in po[z]) po[z][h] = zaok(po[z][h], 1);
  return { oko, pluteus: hP, pod: { dvoriste: uk.dvoriste, trem: uk.trem }, vidi: po, pragG };
}
