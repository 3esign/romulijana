// Romulijana · Hod — hodač: korak, okviri mesta i račun vidljivosti. Čist modul (bez three.js i DOM-a),
// pa isti kôd pokreće čoveka u pregledaču i bota u Node-u (alati/bot.mjs).
export const OKO = 1.65, TELO_R = 0.35, KORAK = 0.5, HOD = 1.4, BRZO = 4.2;      // visina oka, poluprečnik tela, najviši stepenik, korak i brz hod (m/s)
export const STANJA_STARIJEG = ['stoji', 'kule', 'srusen'];

// da li je telo u prizoru za datu materijalizaciju (1–6) i stanje starijeg bedema; jedino pravilo za sliku, sudar i račun
export function uPrizoru(a, m, stariji) {
  // 3D snimak današnjeg stanja postoji samo u Nađenom; tela modela koja on zamenjuje (sken_menja, upisuje prizor.js kad snimak stigne) tada izlaze
  if (a.sken) return m === 2;
  // Nađeno pokazuje današnje ostatke: poluga starijeg bedema (da li je stajao) tu ne menja ništa
  if (m === 2) return !a.sken_menja && (a.nivo === 'N' || a.nivo === 'P' || (a.cvor === 'L.H.V' && a.deo === 'stereobat'));
  if (a.cvor === 'L.U.1') { if (stariji === 'srusen') return false; if (stariji === 'kule') return a.deo === 'stariji kule'; }
  return true;
}

// okviri iz opisa tela (tela.json): osa istočne kapije i lokalni okvir hrama (x istok, y sever; ishodište je istočna ivica stereobata u osi stepeništa)
export function okviri(T) {
  const g = T.kapije.istok, cv = { x: g.srediste_xz[0], z: g.srediste_xz[1] };
  let ux = g.osa_ka_unutra_xz[0], uz = g.osa_ka_unutra_xz[1]; const l = Math.hypot(ux, uz); ux /= l; uz /= l;
  const un = { x: ux, z: uz }; let jug = { x: -uz, z: ux }; if (jug.z < 0) jug = { x: uz, z: -ux };
  const u = T.hram.ugao_rad, o = T.hram.ishodiste_xz;
  const hl = (lx, ly) => ({ x: o[0] + lx * Math.cos(u) + ly * Math.sin(u), z: o[1] + lx * Math.sin(u) - ly * Math.cos(u) });
  return { cv, un, jug, hl, POCETAK: { x: cv.x - un.x * 28, z: cv.z - un.z * 28 },      // 28 m pred kapijom, na osi
    PODNOZJE: hl(2.6, 0), PODIJUM: hl(-9, 0), HRAM_SR: hl(-13, 0),                       // podnožje stepeništa, pronaos na podijumu (stepenište se završava na −6,4 m), sredina hrama
    PRAVAC0: Math.atan2(-un.x, -un.z) };
}

export function hodac(S, pocetak, pravac, visinaTla = null) {
  const H = { x: pocetak.x, y: 0, z: pocetak.z, vx: 0, vz: 0, vy: 0, pravac, nagib: 0.06, predjeno: 0 };
  const tmp = { x: 0, z: 0 };
  // zx, zz: željeni pravac u svetu (dužine 0–1); brzina u m/s. Vraća pređeni put u osnovi.
  function pomeri(dt, zx, zz, brzina) {
    const k = 1 - Math.exp(-dt / 0.10);
    H.vx += (zx * brzina - H.vx) * k; H.vz += (zz * brzina - H.vz) * k;
    if (Math.abs(H.vx) < 1e-4) H.vx = 0; if (Math.abs(H.vz) < 1e-4) H.vz = 0;
    const x0 = H.x, z0 = H.z, put = Math.hypot(H.vx, H.vz) * dt, n = Math.max(1, Math.ceil(put / 0.1));
    for (let i = 0; i < n; i++) {
      tmp.x = H.x + H.vx * dt / n; tmp.z = H.z + H.vz * dt / n;
      S.gurni(tmp, TELO_R, H.y + KORAK + 0.05, H.y + 1.7);
      H.x = Math.max(-300, Math.min(300, tmp.x)); H.z = Math.max(-300, Math.min(300, tmp.z));
    }
    const tb = S.tlo(H.x, H.z, H.y + KORAK), tl = tb > 0 || !visinaTla ? tb : visinaTla(H.x, H.z);
    if (tl >= H.y - 0.3) { H.y += (tl - H.y) * (1 - Math.exp(-dt / 0.07)); H.vy = 0; if (Math.abs(tl - H.y) < 0.002) H.y = tl; }
    else { H.vy -= 9.81 * dt; H.y += H.vy * dt; if (H.y <= tl) { H.y = tl; H.vy = 0; } }
    const d = Math.hypot(H.x - x0, H.z - z0); H.predjeno += d; return d;
  }
  function vrati() { Object.assign(H, { x: pocetak.x, y: 0, z: pocetak.z, vx: 0, vz: 0, vy: 0, pravac, nagib: 0.06, predjeno: 0 }); }
  return { H, pomeri, vrati };
}

// udeo tela Velikog hrama koji se vidi iz oka: od tačaka koje bi se videle da je hram sam u prizoru,
// koliko ih ne zaklanja nijedno drugo telo. UZ su tačke po površini (sudar.js uzorci), svoje[i] = 1 za tela hrama.
export function racunVida(S, UZ, svoje) {
  return function udeoHrama(ex, ey, ez) {
    let vid = 0, mog = 0;
    for (const u of UZ) {
      if (!S.aktivno[u.telo] || (ex - u.x) * u.nx + (ey - u.y) * u.ny + (ez - u.z) * u.nz <= 0) continue;
      const r = S.zaklon(ex, ey, ez, u.x, u.y, u.z, svoje); if (r === 2) continue;
      mog++; if (r === 0) vid++;
    }
    return { udeo: mog >= 20 ? vid / mog : null, vid, mog };
  };
}
export const jeCiljHrama = a => a.cvor === 'L.H.V' && !/^(temelj|žrtvenik)/.test(a.deo);

// bočni razmak do zida levo i desno od tačke na osi kapije (visina oka); s je put po osi, pozitivan ka unutra
export function bocno(S, O, s) {
  const d = zn => { const h = S.zrak({ x: O.cv.x + O.un.x * s, y: OKO, z: O.cv.z + O.un.z * s }, { x: O.jug.x * zn, y: 0, z: O.jug.z * zn }, 60); return h ? h.t : Infinity; };
  return [d(-1), d(1)];
}
// pojas kapije na osi prolaza: gde su zidovi sa obe strane bliže od granice
export function zonaKapije(S, O, granica = 7) {
  const u = s => { const [a, b] = bocno(S, O, s); return a < granica && b < granica; };
  if (!u(0)) return null; let a = 0, b = 0;
  while (a > -60 && u(a - 0.1)) a -= 0.1; while (b < 60 && u(b + 0.1)) b += 0.1; return [+a.toFixed(1), +b.toFixed(1)];
}

// reljef okoline: mreža visina (tela.json → teren, Copernicus GLO-30 na 100 m) svedena na kotu baze.
// Unutar pravougaonika utvrđenja (bedem + 30 m) tlo je ravan datum; reljef se uvodi postepeno kroz narednih 160 m.
// To je oblik okoline za pogled, a ne visina za hod: mikroreljef unutar bedema ne postoji u podacima.
export const RAVNO = { x0: -181, x1: 185, z0: -178, z1: 159, prelaz: 160 };
export function teren(TR) {
  if (!TR) return () => 0;
  const xs = TR.xs_m, zs = TR.zs_m, E = TR.elev_m, nc = TR.cols, nr = TR.rows, baza = TR.baza_m, dx = xs[1] - xs[0], dz = zs[1] - zs[0];
  return function visina(x, z) {
    const ox = Math.max(RAVNO.x0 - x, 0, x - RAVNO.x1), oz = Math.max(RAVNO.z0 - z, 0, z - RAVNO.z1), d = Math.hypot(ox, oz);
    if (d <= 0) return 0;
    let t = Math.min(1, d / RAVNO.prelaz); t = t * t * (3 - 2 * t);
    const fx = Math.max(0, Math.min(nc - 1.0001, (x - xs[0]) / dx)), fz = Math.max(0, Math.min(nr - 1.0001, (z - zs[0]) / dz)), c = Math.floor(fx), r = Math.floor(fz), u = fx - c, v = fz - r;
    const e = (E[r * nc + c] * (1 - u) + E[r * nc + c + 1] * u) * (1 - v) + (E[(r + 1) * nc + c] * (1 - u) + E[(r + 1) * nc + c + 1] * u) * v;
    return t * (e - baza);
  };
}
