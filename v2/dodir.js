// Romulijana · Hod — polje dodira: gde masa staje na tlo i gde se dva zida sastaju, svetlo neba je zaklonjeno.
// Čist račun nad trouglovima tela (bez three.js): osnova svakog tela (njegova gornja lica, gledana odozgo) upisuje se
// kao zauzetost 0–1, pa se razliva dva puta: usko (dodir, σ ≈ 0,45 m) i široko (zaklon neba visoke mase, σ ≈ 3 m).
// Na samom licu pravog debelog zida razlivena zauzetost je 0,5; u unutrašnjem uglu i u uskom prolazu je veća.
// Dva sloja: A = tela koja polaze sa tla ili blizu njega (donja ivica ispod 3 m), B = tela koja polaze sa poda iznad tla (3–9 m; cela na podijumu).
// Težina tela je njegova visina (do 0,9 m = 1), pa otisak od 5 cm ne senči, a plinta, žrtvenik i zid senče.
// Izlaz: RGBA po tački osnove = A usko, A široko, B usko, B široko (0–255).
// Granica: polje ne zna otvore u zidu iznad tla (pod lukom kapije nebo je zaklonjeno kao pod punom masom) ni tačnu visinu; to je senčenje, ne mera.

export const DODIR = { usko_m: 0.6, siroko_m: 3.0 };

function razlij(a, b, n, r) {      // tri prolaza kutijom u oba pravca ≈ Gaus; a je ulaz i izlaz, b radni niz
  const w = 2 * r + 1, k = 1 / w;
  for (let p = 0; p < 3; p++) {
    for (let y = 0; y < n; y++) {
      const o = y * n; let s = 0;
      for (let x = -r; x <= r; x++) s += a[o + Math.min(n - 1, Math.max(0, x))];
      for (let x = 0; x < n; x++) { b[o + x] = s * k; s += a[o + Math.min(n - 1, x + r + 1)] - a[o + Math.max(0, x - r)]; }
    }
    for (let x = 0; x < n; x++) {
      let s = 0;
      for (let y = -r; y <= r; y++) s += b[Math.min(n - 1, Math.max(0, y)) * n + x];
      for (let y = 0; y < n; y++) { a[y * n + x] = s * k; s += b[Math.min(n - 1, y + r + 1) * n + x] - b[Math.max(0, y - r) * n + x]; }
    }
  }
}
// poluprečnik kutije za traženo σ u tačkama: σ² = 3 (w² − 1) / 12, w = 2r + 1
const rZa = sig => Math.max(1, Math.round((Math.sqrt(4 * sig * sig + 1) - 1) / 2));
const sigmaZa = r => Math.sqrt(3 * ((2 * r + 1) ** 2 - 1) / 12);

// tela: [{ pos: Float32Array, od, do }] (od, do: donja i gornja visina tela u metrima), aktivno: Uint8Array ili null;
// okvir: [x0, z0, strana] ili null (tada iz obuhvata svih tela, da polje pokriva isto mesto u svakom stanju prizora)
export function poljeDodira(tela, aktivno, { n = 2048, okvir = null, margina = 14 } = {}) {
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
  let lica = 0;
  tela.forEach((t, ti) => {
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
  });
  const ru = rZa(DODIR.usko_m / px), rs = rZa(DODIR.siroko_m / px);
  const out = new Uint8Array(n * n * 4), rad = new Float32Array(n * n), kop = new Float32Array(n * n);
  [[A, 0], [B, 2]].forEach(([L, k]) => {
    kop.set(L); razlij(kop, rad, n, ru); for (let i = 0; i < n * n; i++) out[i * 4 + k] = Math.min(255, Math.round(kop[i] * 255));
    kop.set(L); razlij(kop, rad, n, rs); for (let i = 0; i < n * n; i++) out[i * 4 + k + 1] = Math.min(255, Math.round(kop[i] * 255));
  });
  return { n, x0, z0, strana, px, podaci: out, lica, sigma_usko_m: +(sigmaZa(ru) * px).toFixed(3), sigma_siroko_m: +(sigmaZa(rs) * px).toFixed(3) };
}
