// Romulijana · Hod — polje dodira: gde masa staje na tlo i gde se dva zida sastaju, svetlo neba je zaklonjeno.
// Čist račun nad trouglovima tela (bez three.js): osnova svakog tela (njegova gornja lica, gledana odozgo) upisuje se
// kao zauzetost 0–1, pa se razliva dva puta: usko (dodir, σ ≈ 0,45 m) i široko (zaklon neba visoke mase, σ ≈ 3 m).
// Na samom licu pravog debelog zida razlivena zauzetost je 0,5; u unutrašnjem uglu i u uskom prolazu je veća.
// Dva sloja: A = tela koja polaze sa tla ili blizu njega (donja ivica ispod 3 m), B = tela koja polaze sa poda iznad tla (3–9 m; cela na podijumu).
// Težina tela je njegova visina (do 0,9 m = 1), pa otisak od 5 cm ne senči, a plinta, žrtvenik i zid senče.
// Izlaz: RGBA po tački osnove = A usko, A široko, B usko, B široko (0–255).
// Granica: polje ne zna otvore u zidu iznad tla (pod lukom kapije nebo je zaklonjeno kao pod punom masom) ni tačnu visinu; to je senčenje, ne mera.

export const DODIR = { usko_m: 0.6, siroko_m: 3.0 };

// Tri prolaza kutijom u oba pravca ≈ Gaus; a je ulaz i izlaz, b radni niz. Računa se samo prozor [x0..x1] × [y0..y1]:
// pozivalac ga zadaje tako da je van njega sve nula i posle razlivanja (obuhvat zauzetih tačaka proširen za 3r + 1).
// Uspravan prolaz ide red po red sa zbirom po koloni (zb), pa procesor čita niz redom; redosled sabiranja u svakoj
// koloni je isti kao u prolazu kolonu po kolonu, i izlaz je isti do poslednjeg bita (proba: alati/proba-dodir.mjs).
// Jedan prolaz je jedan korak računa: vodoravan (a → b), pa uspravan (b → a).
function vodoravno(a, b, n, r, x0, x1, y0, y1) {
  const k = 1 / (2 * r + 1);
  for (let y = y0; y <= y1; y++) {
    const o = y * n; let s = 0;
    for (let x = x0 - r; x <= x0 + r; x++) s += a[o + Math.min(x1, Math.max(x0, x))];
    for (let x = x0; x <= x1; x++) { b[o + x] = s * k; s += a[o + Math.min(x1, x + r + 1)] - a[o + Math.max(x0, x - r)]; }
  }
}
function uspravno(a, b, n, r, x0, x1, y0, y1, zb) {
  const k = 1 / (2 * r + 1);
  zb.fill(0, x0, x1 + 1);
  for (let y = y0 - r; y <= y0 + r; y++) { const o = Math.min(y1, Math.max(y0, y)) * n; for (let x = x0; x <= x1; x++) zb[x] += b[o + x]; }
  for (let y = y0; y <= y1; y++) {
    const o = y * n, o1 = Math.min(y1, y + r + 1) * n, o0 = Math.max(y0, y - r) * n;
    for (let x = x0; x <= x1; x++) { a[o + x] = zb[x] * k; zb[x] += b[o1 + x] - b[o0 + x]; }
  }
}
// obuhvat tačaka sloja koje nisu nula, proširen za m tačaka i odsečen na polje; null ako je sloj prazan
function obuhvat(L, n, m) {
  let x0 = n, x1 = -1, y0 = n, y1 = -1;
  for (let y = 0; y < n; y++) { const o = y * n; let prvi = -1, zadnji = -1;
    for (let x = 0; x < n; x++) if (L[o + x] !== 0) { if (prvi < 0) prvi = x; zadnji = x; }
    if (prvi >= 0) { if (prvi < x0) x0 = prvi; if (zadnji > x1) x1 = zadnji; if (y < y0) y0 = y; y1 = y; } }
  if (x1 < 0) return null;
  return [Math.max(0, x0 - m), Math.min(n - 1, x1 + m), Math.max(0, y0 - m), Math.min(n - 1, y1 + m)];
}
// poluprečnik kutije za traženo σ u tačkama: σ² = 3 (w² − 1) / 12, w = 2r + 1
const rZa = sig => Math.max(1, Math.round((Math.sqrt(4 * sig * sig + 1) - 1) / 2));
const sigmaZa = r => Math.sqrt(3 * ((2 * r + 1) ** 2 - 1) / 12);

// tela: [{ pos: Float32Array, od, do }] (od, do: donja i gornja visina tela u metrima), aktivno: Uint8Array ili null;
// okvir: [x0, z0, strana] ili null (tada iz obuhvata svih tela, da polje pokriva isto mesto u svakom stanju prizora).
// Račun je niz kratkih koraka (popuna, pa po jedan prolaz razlivanja): poljeDodira ih izvrši odjednom, a
// poljeDodiraPostupno između koraka pušta stranu da diše (dah), pa ulazni list ostaje živ dok se polje računa.
export function poljeDodira(tela, aktivno, opcije) { const k = koraciPolja(tela, aktivno, opcije); for (const f of k.koraci) f(); return k.ishod(); }
export async function poljeDodiraPostupno(tela, aktivno, opcije, dah) { const k = koraciPolja(tela, aktivno, opcije); for (const f of k.koraci) { f(); await dah(); } return k.ishod(); }

function koraciPolja(tela, aktivno, { n = 2048, okvir = null, margina = 14 } = {}) {
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  if (okvir) { x0 = okvir[0]; z0 = okvir[1]; x1 = x0 + okvir[2]; z1 = z0 + okvir[2]; }
  else {
    for (const t of tela) { const p = t.pos; for (let i = 0; i < p.length; i += 3) { if (p[i] < x0) x0 = p[i]; if (p[i] > x1) x1 = p[i]; if (p[i + 2] < z0) z0 = p[i + 2]; if (p[i + 2] > z1) z1 = p[i + 2]; } }
    const s = Math.max(x1 - x0, z1 - z0) + 2 * margina, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; x0 = cx - s / 2; z0 = cz - s / 2; x1 = x0 + s; z1 = z0 + s;
  }
  const strana = x1 - x0, px = strana / n;
  const A = new Float32Array(n * n), B = new Float32Array(n * n);
  // popuna trougla u osnovi (po redovima), najveća težina ostaje
  const popuni = (L, ax, az, bx, bz, cx, cz, v) => {
    ax = (ax - x0) / px; bx = (bx - x0) / px; cx = (cx - x0) / px; az = (az - z0) / px; bz = (bz - z0) / px; cz = (cz - z0) / px;
    const r0 = Math.max(0, Math.ceil(Math.min(az, bz, cz) - 0.5)), r1 = Math.min(n - 1, Math.floor(Math.max(az, bz, cz) - 0.5));
    for (let r = r0; r <= r1; r++) {
      const y = r + 0.5; let lo = Infinity, hi = -Infinity;
      for (const [px0, pz0, px1, pz1] of [[ax, az, bx, bz], [bx, bz, cx, cz], [cx, cz, ax, az]]) {
        if ((pz0 <= y && pz1 > y) || (pz1 <= y && pz0 > y)) { const x = px0 + (px1 - px0) * (y - pz0) / (pz1 - pz0); if (x < lo) lo = x; if (x > hi) hi = x; }
      }
      if (hi < lo) continue;
      const c0 = Math.max(0, Math.ceil(lo - 0.5)), c1 = Math.min(n - 1, Math.floor(hi - 0.5)), o = r * n;
      for (let c = c0; c <= c1; c++) if (L[o + c] < v) L[o + c] = v;
    }
  };
  let lica = 0; const koraci = [];
  koraci.push(() => tela.forEach((t, ti) => {
    if (aktivno && !aktivno[ti]) return;
    const od = t.od || 0, vis = (t.do == null ? od + 2 : t.do) - od; if (od >= 9 || vis <= 0) return;
    const sloj = od < 3 ? A : B, v = Math.min(1, vis / 0.9), p = t.pos;
    for (let i = 0; i < p.length; i += 9) {
      const ax = p[i], ay = p[i + 1], az = p[i + 2], bx = p[i + 3], by = p[i + 4], bz = p[i + 5], cx = p[i + 6], cy = p[i + 7], cz = p[i + 8];
      const ny = (bz - az) * (cx - ax) - (bx - ax) * (cz - az);      // y komponenta normale (bez dužine)
      const nx = (by - ay) * (cz - az) - (bz - az) * (cy - ay), nz = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax), L = Math.hypot(nx, ny, nz);
      if (L < 1e-9 || ny / L < 0.5) continue;
      popuni(sloj, ax, az, bx, bz, cx, cz, v); lica++;
    }
  }));
  const ru = rZa(DODIR.usko_m / px), rs = rZa(DODIR.siroko_m / px);
  const out = new Uint8Array(n * n * 4), rad = new Float32Array(n * n), kop = new Float32Array(n * n), zb = new Float64Array(n);
  [[A, 0], [B, 2]].forEach(([L, k]) => {
    [[ru, 0], [rs, 1]].forEach(([r, kan]) => {
      let o = null;      // prozor računa; prazan sloj ostaje nula
      koraci.push(() => { o = obuhvat(L, n, 3 * r + 1); if (o) kop.set(L); });
      for (let p = 0; p < 3; p++) {
        koraci.push(() => { if (o) vodoravno(kop, rad, n, r, o[0], o[1], o[2], o[3]); });
        koraci.push(() => { if (o) uspravno(kop, rad, n, r, o[0], o[1], o[2], o[3], zb); });
      }
      koraci.push(() => { if (!o) return;
        for (let y = o[2]; y <= o[3]; y++) for (let i = y * n + o[0], kraj = y * n + o[1]; i <= kraj; i++) out[i * 4 + k + kan] = Math.min(255, Math.round(kop[i] * 255)); });
    });
  });
  return { koraci, ishod: () => ({ n, x0, z0, strana, px, podaci: out, lica, sigma_usko_m: +(sigmaZa(ru) * px).toFixed(3), sigma_siroko_m: +(sigmaZa(rs) * px).toFixed(3) }) };
}
