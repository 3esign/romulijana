// Romulijana · Hod — sudar, tlo i zrak nad trouglovima tela. Čist račun, bez three.js i bez DOM-a.
// Ulaz: tela = [{ pos: Float32Array (9 brojeva po trouglu, koordinate sveta: x istok, y gore, z jug) }].
// Trouglovi leže u mreži ćelija od 2 m po osnovi. Telo se pali i gasi (aktivno[i]) kad se promeni stanje prizora,
// pa sudar uvek odgovara onome što se vidi.
// Granice: nema plafona (ne skače se), tlo van tela je ravan datum y = 0, zid je sve što je strmije od 60°.

const C = 2, POM = 256, RED = 1024;      // ćelija 2 m; pomeraj indeksa; ključ = ix * RED + iz
const kljuc = (ix, iz) => (ix + POM) * RED + (iz + POM);

export function gradi(tela) {
  let n = 0; for (const t of tela) n += t.pos.length / 9;
  const P = new Float32Array(n * 9), N = new Float32Array(n * 3), Y = new Float32Array(n * 2), T = new Uint16Array(n);
  const aktivno = new Uint8Array(tela.length).fill(1);
  const celije = new Map();
  let k = 0;
  tela.forEach((t, ti) => {
    const p = t.pos;
    for (let i = 0; i < p.length; i += 9, k++) {
      P.set(p.subarray(i, i + 9), k * 9);
      const ax = p[i], ay = p[i + 1], az = p[i + 2], ux = p[i + 3] - ax, uy = p[i + 4] - ay, uz = p[i + 5] - az, vx = p[i + 6] - ax, vy = p[i + 7] - ay, vz = p[i + 8] - az;
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const L = Math.hypot(nx, ny, nz) || 1;
      N[k * 3] = nx / L; N[k * 3 + 1] = ny / L; N[k * 3 + 2] = nz / L;
      Y[k * 2] = Math.min(ay, p[i + 4], p[i + 7]); Y[k * 2 + 1] = Math.max(ay, p[i + 4], p[i + 7]);
      T[k] = ti;
      if (L < 1e-10) continue;                               // izrođen trougao
      upisi(k, ax, az, p[i + 3], p[i + 5], p[i + 6], p[i + 8]);
    }
  });
  function upisi(id, ax, az, bx, bz, cx, cz) {
    const x0 = Math.floor(Math.min(ax, bx, cx) / C), x1 = Math.floor(Math.max(ax, bx, cx) / C), z0 = Math.floor(Math.min(az, bz, cz) / C), z1 = Math.floor(Math.max(az, bz, cz) / C);
    const mali = (x1 - x0 + 1) * (z1 - z0 + 1) <= 4;
    // ivice trougla kao ose razdvajanja (trougao u osnovi može biti duž: tada ostaje samo osa upravna na nju)
    const ose = []; for (const [px, pz, qx, qz] of [[ax, az, bx, bz], [bx, bz, cx, cz], [cx, cz, ax, az]]) { const ex = -(qz - pz), ez = qx - px, l = Math.hypot(ex, ez); if (l > 1e-9) ose.push([ex / l, ez / l]); }
    for (let ix = x0; ix <= x1; ix++) for (let iz = z0; iz <= z1; iz++) {
      let ok = true;
      if (!mali) for (const [ex, ez] of ose) {
        const t0 = ax * ex + az * ez, t1 = bx * ex + bz * ez, t2 = cx * ex + cz * ez, tmin = Math.min(t0, t1, t2), tmax = Math.max(t0, t1, t2);
        const c0 = (ix * C + C / 2) * ex + (iz * C + C / 2) * ez, r = C / 2 * (Math.abs(ex) + Math.abs(ez)) + 1e-6;
        if (c0 + r < tmin || c0 - r > tmax) { ok = false; break; }
      }
      if (!ok) continue;
      const q = kljuc(ix, iz); let a = celije.get(q); if (!a) celije.set(q, a = []); a.push(id);
    }
  }
  for (const [q, a] of celije) celije.set(q, Int32Array.from(a));
  const pecat = new Uint32Array(n); let krug = 0;

  // visina tla pod tačkom: najviša gornja površina koja nije iznad yMax (noge + visina koraka)
  function tlo(x, z, yMax) {
    let naj = 0; const a = celije.get(kljuc(Math.floor(x / C), Math.floor(z / C))); if (!a) return 0;
    for (let j = 0; j < a.length; j++) {
      const i = a[j]; if (!aktivno[T[i]] || N[i * 3 + 1] <= 0.5 || Y[i * 2] > yMax || Y[i * 2 + 1] <= naj) continue;
      const o = i * 9, ax = P[o], az = P[o + 2], bx = P[o + 3], bz = P[o + 5], cx = P[o + 6], cz = P[o + 8];
      const d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (Math.abs(d) < 1e-12) continue;
      const u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d, w = 1 - u - v;
      if (u < -1e-4 || v < -1e-4 || w < -1e-4) continue;
      const y = u * P[o + 1] + v * P[o + 4] + w * P[o + 7];
      if (y <= yMax && y > naj) naj = y;
    }
    return naj;
  }

  // krug poluprečnika r u osnovi (telo hodača između visina y0 i y1) izgurava se iz zidova. Menja p.x i p.z; vraća broj dodira.
  const poli = new Float64Array(24);
  function gurni(p, r, y0, y1) {
    let dodira = 0;
    for (let prolaz = 0; prolaz < 3; prolaz++) {
      let bilo = false; krug++;
      const x0 = Math.floor((p.x - r - 0.35) / C), x1 = Math.floor((p.x + r + 0.35) / C), z0 = Math.floor((p.z - r - 0.35) / C), z1 = Math.floor((p.z + r + 0.35) / C);
      for (let ix = x0; ix <= x1; ix++) for (let iz = z0; iz <= z1; iz++) {
        const a = celije.get(kljuc(ix, iz)); if (!a) continue;
        for (let j = 0; j < a.length; j++) {
          const i = a[j]; if (pecat[i] === krug) continue; pecat[i] = krug;
          if (!aktivno[T[i]] || Math.abs(N[i * 3 + 1]) > 0.5 || Y[i * 2] >= y1 || Y[i * 2 + 1] <= y0) continue;
          let nx = N[i * 3], nz = N[i * 3 + 2]; const nl = Math.hypot(nx, nz); nx /= nl; nz /= nl;
          // deo trougla u pojasu visine [y0, y1]: raspon duž zida u osnovi
          const m = isecak(i, y0, y1); if (m < 2) continue;
          const tx = -nz, tz = nx; let s0 = 1e9, s1 = -1e9, d0 = 0;
          for (let q = 0; q < m; q++) { const s = poli[q * 2] * tx + poli[q * 2 + 1] * tz; if (s < s0) s0 = s; if (s > s1) s1 = s; }
          d0 = poli[0] * nx + poli[1] * nz;
          const d = p.x * nx + p.z * nz - d0, s = p.x * tx + p.z * tz;
          if (d <= -0.3 || d >= r) continue;
          if (s >= s0 && s <= s1) { p.x += nx * (r - d); p.z += nz * (r - d); bilo = true; dodira++; }
          else if (d > -0.05) {
            const se = s < s0 ? s0 : s1, ex = tx * se + nx * d0, ez = tz * se + nz * d0, dx = p.x - ex, dz = p.z - ez, l = Math.hypot(dx, dz);
            if (l < r && l > 1e-6) { p.x += dx / l * (r - l); p.z += dz / l * (r - l); bilo = true; dodira++; }
          }
        }
      }
      if (!bilo) break;
    }
    return dodira;
  }
  function isecak(i, y0, y1) {      // Sutherland–Hodgman po visini; u poli ostaju (x, z) temena
    const o = i * 9; let ul = [P[o], P[o + 1], P[o + 2], P[o + 3], P[o + 4], P[o + 5], P[o + 6], P[o + 7], P[o + 8]];
    for (const [g, zn] of [[y0, 1], [y1, -1]]) {
      const iz = []; const m = ul.length / 3;
      for (let a = 0; a < m; a++) {
        const b = (a + 1) % m, ya = (ul[a * 3 + 1] - g) * zn, yb = (ul[b * 3 + 1] - g) * zn;
        if (ya >= 0) iz.push(ul[a * 3], ul[a * 3 + 1], ul[a * 3 + 2]);
        if ((ya >= 0) !== (yb >= 0)) { const t = ya / (ya - yb); iz.push(ul[a * 3] + (ul[b * 3] - ul[a * 3]) * t, g, ul[a * 3 + 2] + (ul[b * 3 + 2] - ul[a * 3 + 2]) * t); }
      }
      ul = iz; if (ul.length < 6) return 0;
    }
    const m = Math.min(ul.length / 3, 12);
    for (let a = 0; a < m; a++) { poli[a * 2] = ul[a * 3]; poli[a * 2 + 1] = ul[a * 3 + 2]; }
    return m;
  }

  // presek zraka i trougla (Möller–Trumbore, obe strane); vraća t ili -1
  function pogodak(i, ox, oy, oz, dx, dy, dz) {
    const o = i * 9, ax = P[o], ay = P[o + 1], az = P[o + 2], e1x = P[o + 3] - ax, e1y = P[o + 4] - ay, e1z = P[o + 5] - az, e2x = P[o + 6] - ax, e2y = P[o + 7] - ay, e2z = P[o + 8] - az;
    const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, det = e1x * px + e1y * py + e1z * pz;
    if (det > -1e-10 && det < 1e-10) return -1;
    const inv = 1 / det, tx = ox - ax, ty = oy - ay, tz = oz - az, u = (tx * px + ty * py + tz * pz) * inv; if (u < 0 || u > 1) return -1;
    const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, v = (dx * qx + dy * qy + dz * qz) * inv; if (v < 0 || u + v > 1) return -1;
    const t = (e2x * qx + e2y * qy + e2z * qz) * inv; return t > 1e-6 ? t : -1;
  }
  // hod zraka kroz ćelije osnove; f(i, t) se zove za svaki pogođen trougao aktivnog tela; f vraća true da prekine
  function kroz(ox, oy, oz, dx, dy, dz, tMax, f) {
    krug++;
    let ix = Math.floor(ox / C), iz = Math.floor(oz / C);
    const sx = dx > 0 ? 1 : -1, sz = dz > 0 ? 1 : -1;
    const tdx = Math.abs(dx) > 1e-12 ? C / Math.abs(dx) : Infinity, tdz = Math.abs(dz) > 1e-12 ? C / Math.abs(dz) : Infinity;
    let tx = Math.abs(dx) > 1e-12 ? ((dx > 0 ? (ix + 1) * C - ox : ox - ix * C) / Math.abs(dx)) : Infinity;
    let tz = Math.abs(dz) > 1e-12 ? ((dz > 0 ? (iz + 1) * C - oz : oz - iz * C) / Math.abs(dz)) : Infinity;
    let t0 = 0, granica = tMax;
    for (let korak = 0; korak < 4096; korak++) {
      const a = celije.get(kljuc(ix, iz));
      if (a) for (let j = 0; j < a.length; j++) {
        const i = a[j]; if (pecat[i] === krug) continue; pecat[i] = krug; if (!aktivno[T[i]]) continue;
        const t = pogodak(i, ox, oy, oz, dx, dy, dz);
        if (t > 0 && t <= granica) { const r = f(i, t); if (r === true) return; if (typeof r === 'number') granica = r; }
      }
      if (tx < tz) { t0 = tx; tx += tdx; ix += sx; } else { t0 = tz; tz += tdz; iz += sz; }
      if (t0 > granica || ix < -POM || ix >= POM || iz < -POM || iz >= POM) return;
    }
  }
  // najbliži pogodak: { t, telo, trougao } ili null
  function zrak(o, d, tMax = 600) {
    let naj = null;
    kroz(o.x, o.y, o.z, d.x, d.y, d.z, tMax, (i, t) => { if (!naj || t < naj.t) naj = { t, telo: T[i], trougao: i }; return naj.t; });
    return naj;
  }
  // duž a → b: 0 slobodno, 1 zaklanja drugo telo, 2 zaklanja telo iz skupa „svoje“ (Uint8Array po telu)
  function zaklon(ax, ay, az, bx, by, bz, svoje) {
    let dx = bx - ax, dy = by - ay, dz = bz - az; const L = Math.hypot(dx, dy, dz); if (L < 1e-6) return 0; dx /= L; dy /= L; dz /= L;
    let ishod = 0;
    kroz(ax, ay, az, dx, dy, dz, L - 1e-3, i => { if (svoje && svoje[T[i]]) { ishod = 2; return true; } ishod = 1; });
    return ishod;
  }
  return { aktivno, tlo, gurni, zrak, zaklon, trouglova: n, celija: celije.size, normala: i => [N[i * 3], N[i * 3 + 1], N[i * 3 + 2]] };
}

// ravnomerno raspoređene tačke po površini tela (po površini trouglova), pomerene 3 cm od površine; seme je stalno
export function uzorci(tela, koja, broj, seme = 20261225) {
  let s = seme >>> 0; const rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const tri = []; let uk = 0;
  for (const ti of koja) { const p = tela[ti].pos; for (let i = 0; i < p.length; i += 9) {
    const ux = p[i + 3] - p[i], uy = p[i + 4] - p[i + 1], uz = p[i + 5] - p[i + 2], vx = p[i + 6] - p[i], vy = p[i + 7] - p[i + 1], vz = p[i + 8] - p[i + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, A = Math.hypot(nx, ny, nz) / 2; if (A < 1e-6) continue;
    uk += A; tri.push([ti, i, uk, nx / (2 * A), ny / (2 * A), nz / (2 * A)]); } }
  const out = [];
  for (let q = 0; q < broj; q++) {
    const cilj = (q + rnd()) / broj * uk; let lo = 0, hi = tri.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (tri[m][2] < cilj) lo = m + 1; else hi = m; }
    const [ti, i, , nx, ny, nz] = tri[lo], p = tela[ti].pos; let u = rnd(), v = rnd(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const w = 1 - u - v;
    out.push({ telo: ti, x: w * p[i] + u * p[i + 3] + v * p[i + 6] + nx * 0.03, y: w * p[i + 1] + u * p[i + 4] + v * p[i + 7] + ny * 0.03, z: w * p[i + 2] + u * p[i + 5] + v * p[i + 8] + nz * 0.03, nx, ny, nz });
  }
  return out;
}
