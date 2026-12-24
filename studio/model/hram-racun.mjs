// Drugi prolaz · Veliki hram — račun vidljivosti žrtvenika (zajednički za Node i pregledač).
// Okvir: x istok, y sever, z gore; z = 0 na tlu kod istočne ivice stereobata. Sve što nije iz izvora je parametar varijante.

export const VARIJANTE = {
  hz: { ime: 'visina glavnog bloka žrtvenika', vrednosti: [1.0, 1.5, 2.2], jed: 'm', poreklo: 'nema mere u izvoru („masivni žrtvenik“, R04 p082) — raspon pretpostavke' },
  dg: { ime: 'pad tla do žrtvenika (x = 12 m)', vrednosti: [0, -0.4, -0.8], jed: 'm', poreklo: 'R04 p082: temelj „u blagom nagibu prema istoku“; iznos nepoznat (OB-SLEPO-01)' },
  oko: { ime: 'visina oka iznad poda', vrednosti: [1.55, 1.65, 1.75], jed: 'm', poreklo: 'matrica: oko_165cm; raspon ±10 cm' }
};
export const OSNOVNA = { hz: 1.5, dg: -0.4, oko: 1.65 };
export const PODIJUM = 4.5;          // R04 p082: „Stereobat visine 4,5 m“
export const CELA_H = 10;            // hipoteza; ne utiče na pogled ka istoku

export function sveVarijante() {
  const out = [];
  for (const hz of VARIJANTE.hz.vrednosti) for (const dg of VARIJANTE.dg.vrednosti) for (const oko of VARIJANTE.oko.vrednosti) out.push({ hz, dg, oko });
  return out;
}
export const tlo = (H, v, x) => v.dg * x / 12;

// kutije [x0,y0,z0,x1,y1,z1]
export function tela(H, v) {
  const [sx0, sy0, sx1, sy1] = H.stereobat, [tx0, ty0, tx1, ty1] = H.stepenice;
  const K = [];
  K.push({ ime: 'podijum', b: [sx0, sy0, -3, tx0, sy1, PODIJUM] });
  K.push({ ime: 'severno krilo', b: [tx0, ty1, -3, sx1, sy1, PODIJUM] });
  K.push({ ime: 'južno krilo', b: [tx0, sy0, -3, sx1, ty0, PODIJUM] });
  const g = H.gazista_x, n = g.length - 1;            // 15 linija = 14 gazišta, 15 visina po 0,30 m
  for (let k = 0; k < n; k++) K.push({ ime: 'gazište ' + (k + 1), b: [tx0, ty0, -3, g[k + 1], ty1, PODIJUM - PODIJUM * (k + 1) / (n + 1)], stepen: k });   // stepenasto telo: gazište k do svoje istočne ivice
  const [cx0, cy0, cx1, cy1] = H.cela; K.push({ ime: 'cela', b: [cx0, cy0, PODIJUM, cx1, cy1, PODIJUM + CELA_H] });
  const z = H.zrtvenik, gz = tlo(H, v, (z.glavni[0] + z.glavni[2]) / 2);
  K.push({ ime: 'žrtvenik', b: [z.glavni[0], z.glavni[1], gz - 0.5, z.glavni[2], z.glavni[3], gz + v.hz], cilj: true });
  K.push({ ime: 'stepen žrtvenika 1', b: [z.istok1[0], z.istok1[1], gz - 0.5, z.istok1[2], z.istok1[3], gz + v.hz * 2 / 3] });
  K.push({ ime: 'stepen žrtvenika 2', b: [z.istok1[2], z.istok2[1], gz - 0.5, z.istok2[2], z.istok2[3], gz + v.hz / 3] });
  return K;
}

// tačke cilja: telo (lica i vrh), mensa (vrh), jezgro (središnji kvadrat 2 × 2 na vrhu); 1 cm ispred lica
export function ciljevi(H, v) {
  const [x0, y0, x1, y1] = H.zrtvenik.glavni, [jx0, jy0, jx1, jy1] = H.zrtvenik.jezgro, gz = tlo(H, v, (x0 + x1) / 2), top = gz + v.hz, e = 0.01;
  const lin = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * (i + 0.5) / n);
  const telo = [], mensa = [], jezgro = [];
  for (const y of lin(y0, y1, 4)) for (const z of lin(gz, top, 3)) telo.push([x0 - e, y, z]);
  for (const x of lin(x0, x1, 4)) for (const z of lin(gz, top, 3)) { telo.push([x, y1 + e, z]); telo.push([x, y0 - e, z]); }
  for (const x of lin(x0, x1, 4)) for (const y of lin(y0, y1, 4)) mensa.push([x, y, top + e]);
  for (const x of lin(jx0, jx1, 3)) for (const y of lin(jy0, jy1, 3)) jezgro.push([x, y, top + e]);
  return { telo: [...telo, ...mensa], mensa, jezgro };
}

function sece(o, d, b) {   // zrak o + t·d, t ∈ (1e-4, 1 − 1e-4)
  let t0 = 1e-4, t1 = 1 - 1e-4;
  for (let a = 0; a < 3; a++) {
    if (Math.abs(d[a]) < 1e-12) { if (o[a] < b[a] || o[a] > b[a + 3]) return false; continue; }
    let ta = (b[a] - o[a]) / d[a], tb = (b[a + 3] - o[a]) / d[a];
    if (ta > tb) { const q = ta; ta = tb; tb = q; }
    if (ta > t0) t0 = ta; if (tb < t1) t1 = tb; if (t0 > t1) return false;
  }
  return true;
}
export function vidi(o, p, K) {
  const d = [p[0] - o[0], p[1] - o[1], p[2] - o[2]];
  for (const k of K) if (sece(o, d, k.b)) return false;
  return true;
}
// gde stoji telo: tlo, podijum ili gazište; null ako tačka nije prohodna (cela, žrtvenik)
export function pod(H, v, x, y) {
  const [sx0, sy0, sx1, sy1] = H.stereobat, [tx0, ty0, tx1, ty1] = H.stepenice, [cx0, cy0, cx1, cy1] = H.cela, z = H.zrtvenik;
  const u = (b, m = 0) => x >= b[0] - m && x <= b[2] + m && y >= b[1] - m && y <= b[3] + m;
  if (u(z.glavni, 0.25) || u(z.istok1, 0.25) || (x >= z.istok1[2] && u(z.istok2, 0.25))) return null;
  if (x >= tx0 && x <= tx1 && y >= ty0 && y <= ty1) { const g = H.gazista_x; let k = 0; while (k < g.length - 1 && x >= g[k + 1]) k++; return { nivo: 'stepenište', z: PODIJUM - PODIJUM * (k + 1) / g.length }; }
  if (x >= sx0 && x <= sx1 && y >= sy0 && y <= sy1) { if (x >= cx0 - 0.3 && x <= cx1 + 0.3 && y >= cy0 - 0.3 && y <= cy1 + 0.3) return null; return { nivo: 'podijum', z: PODIJUM }; }
  return { nivo: 'tlo', z: tlo(H, v, x) };
}
export function procena(H, v, x, y, K = tela(H, v), C = ciljevi(H, v)) {
  const p = pod(H, v, x, y); if (!p) return null;
  const o = [x, y, p.z + v.oko], r = { nivo: p.nivo };
  for (const [ime, T] of Object.entries(C)) { let n = 0; for (const t of T) if (vidi(o, t, K)) n++; r[ime] = n / T.length; }
  return r;
}
// najmanji bočni pomak (upravno na pravac ka središtu žrtvenika) iz kog deo cilja izlazi iza prepreke
export function bocniPomak(H, v, x, y, cilj = 'telo', maks = 12, korak = 0.05) {
  const K = tela(H, v), C = ciljevi(H, v), [x0, y0, x1, y1] = H.zrtvenik.glavni;
  const dx = (x0 + x1) / 2 - x, dy = (y0 + y1) / 2 - y, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
  const p0 = procena(H, v, x, y, K, C);
  if (p0 && p0[cilj] > 0) return { pomak: 0, smer: null, udeo: p0[cilj] };
  for (let s = korak; s <= maks + 1e-9; s += korak) for (const sg of [1, -1]) {
    const px = x + nx * s * sg, py = y + ny * s * sg, p = procena(H, v, px, py, K, C);
    if (p && p0 && p.nivo !== p0.nivo) continue;   // pomak ostaje na istom nivou (tlo, podijum, stepenište)
    if (p && p[cilj] > 0) return { pomak: +s.toFixed(2), smer: sg > 0 ? 'levo (gledano ka žrtveniku)' : 'desno (gledano ka žrtveniku)', tacka: [+px.toFixed(2), +py.toFixed(2)], nivo: p.nivo, udeo: +p[cilj].toFixed(3) };
  }
  return { pomak: null };
}
