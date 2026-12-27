// Romulijana · Hod — šetnja u visini oka od istočne kapije do Velikog hrama.
// Ista tela i istih šest materijalizacija kao na listu; poluga starijeg bedema menja i sliku i sudar i račun.
// Adresa: m=1..6 · stariji=stoji|kule|srusen · sat=9.5 · j=en · poz=x,z,pravac°,nagib°[,y] · snimak=1 (jedan kadar bez ulaza)
import * as THREE from 'three';
import { prizor, MAT, STANJA } from './prizor.js';
import { gradi, uzorci } from './sudar.js';
import { OKO, KORAK, HOD, BRZO, okviri, hodac, racunVida, zonaKapije, bocno } from './hodac.js';
import { palata, mestoPalate, MESTA_PALATE, CILJEVI, uloge, OCI, KORACI } from './uloge.js';
import { merilo, zapisnik } from './zapis.js';
import { U, EN, MOB, t, ulogeHtml } from './ulaz.js';      // ulazni list je već ispisan; odatle su jezik, vrsta uređaja i stanje učitavanja

const Q = new URLSearchParams(location.search);
const SAT = +(Q.get('sat') || 9.5);
// studentski parovi (parovi.js): lokalni sloj interpretacije uloga; javna kopija ga gasi (alati/javno.cjs) dok Semir ne odluči drugačije
const PAROVI_NA = false;
const R = { greske: [] };
window.__MERA = R;
addEventListener('error', e => { R.greske.push(String(e.message)); document.title = 'GRESKA: ' + e.message; });
addEventListener('unhandledrejection', e => { R.greske.push(String(e.reason && e.reason.stack || e.reason)); document.title = 'GRESKA: ' + e.reason; });

const br = (x, d = 0) => x.toFixed(d).replace('.', EN ? '.' : ',');
const $ = id => document.getElementById(id);

const CVOR = { 'L.U.2': ['Mlađi bedem', 'Younger rampart'], 'L.U.K': ['Kule mlađeg bedema', 'Towers of the younger rampart'], 'L.U.IK': ['Istočna kapija', 'East gate'],
  'L.U.ZK': ['Zapadna kapija', 'West gate'], 'L.U.1': ['Stariji bedem', 'Older rampart'], 'L.H.V': ['Veliki hram', 'Large Temple'],
  'L.P.1': ['Palata I', 'Palace I'], 'L.P.PE': ['Peristil F Palate I', 'Peristyle F of Palace I'], 'L.P.AU': ['Dvorana G Palate I', 'Hall G of Palace I'],
  'L.UL': ['Glavna ulica istok–zapad', 'Main east–west street'],
  'L.P.2': ['Palata II (D3, D4, D5)', 'Palace II (D3, D4, D5)'], 'L.H.M': ['Mali hram', 'Small Temple'], 'L.JB': ['Južni blok (građevine E, F, G, J)', 'Southern block (buildings E, F, G, J)'],
  'L.T': ['Terme H', 'Baths H'] };
const NIVO_IME = { N: ['nađeno', 'found'], I: ['izvedeno iz mere u izvoru', 'derived from a measure in a source'], H: ['pretpostavka', 'conjecture'], P: ['otisak u osnovi', 'footprint only'] };
const GRADJA_IME = { gips: ['bez građe', 'no material'], opus_mixtum: ['opus mixtum', 'opus mixtum'], opus_listatum: ['opus listatum nad soklom od tufopeščara', 'opus listatum over a tuff-sandstone plinth'],
  pescar_kvaderi: ['kvaderi peščara', 'sandstone ashlar'], opus_mixtum_hram: ['tri reda kamena, tri reda opeke', 'three courses of stone, three of brick'], beli_krecnjak: ['beli krečnjak', 'white limestone'],
  beli_mermer: ['beli mermer', 'white marble'], zelena_breca: ['zelena breča', 'green breccia'], mermerne_tegule: ['mermerne tegule', 'marble tegulae'], lomljeni_kamen: ['lomljeni kamen u malteru', 'rubble in mortar'],
  trpanac: ['trpanac', 'rubble core'], otisak: ['otisak', 'footprint'], sken_kamen: ['3D snimak, bez boje', '3D scan, no colour'], tlo: ['tlo', 'ground'], ulica: ['utabana zemlja; građa ulice nije u bazi', 'trodden earth; street material not in the database'], zid_neopisan: ['slog i vrsta kamena nisu u bazi', 'bond and stone not in the database'] };
const LINIJA_IME = { izmereno_na_mestu: ['očuvana visina izmerena na tom mestu', 'surviving height measured at that spot'], uopsteno: ['očuvana visina uopštena za ceo zid', 'surviving height generalised for the whole wall'],
  donja_granica: ['očuvana visina je donja granica', 'surviving height is a lower bound'], analogija: ['očuvana visina po analogiji sa zapadnom kapijom', 'surviving height by analogy with the west gate'],
  procena: ['očuvana visina je procena modela', 'surviving height is a model estimate'] };

async function pokreni() {
  const M_POLAZNO = Math.min(6, Math.max(1, +(Q.get('m') || 1)));
  const P = await prizor({ sat: SAT, mob: MOB, dodir: Q.get('dodir') !== '0', m: M_POLAZNO, napredak: U.faza });
  const tPrizor = performance.now();
  const { camera, tela, T } = P;
  const platno = $('platno'), c = P.renderer.domElement; platno.appendChild(c);
  const soup = P.soup;
  const S = gradi(soup);

  // ---------------------------------------------------------------- okviri: kapija i hram
  const O = okviri(T), { cv, un, jug, POCETAK, PODNOZJE, HRAM_SR } = O;
  P.letva(cv.x + un.x * 16 + jug.x * 3.2, cv.z + un.z * 16 + jug.z * 3.2);
  const lh = O.hl(8.6, -5.2); P.letva(lh.x, lh.z);
  const PA = palata(T), ULOGE = uloge(T, O, PA);
  if (PA) { const lp = PA.uSvet(-3.4, -5.2); P.letva(lp.x, lp.z); }
  // studentski parovi: uloge sa karticama i zabranom, i trase koje je bot prešao (alati/parovi.mjs). Bez fajlova šetnja je ista kao pre.
  const PV = PAROVI_NA ? await import('./parovi.js').catch(e => { R.greske.push('parovi.js: ' + e.message); return null; }) : null;
  const TR = PV ? await fetch('./parovi-trase.json').then(r => r.ok ? r.json() : null).catch(() => null) : null;
  if (PV) ULOGE.push(...PV.parovi(T, O, PA));
  R.parovi = PV ? { uloga: ULOGE.filter(u => u.par).length, trase: TR ? Object.keys(TR.trase).length : 0, trase_za_ova_tela: !!TR && TR.glb_sha256 === T.glb.sha256 } : null;

  // ---------------------------------------------------------------- stanje
  let m = M_POLAZNO, stariji = STANJA[Q.get('stariji')] ? Q.get('stariji') : 'kule';
  let treba = true;
  const { H, pomeri } = hodac(S, POCETAK, O.PRAVAC0, P.visinaTla);
  // ciljevi pogleda: tačke po površini tela cilja; aktivan cilj zadaje uloga (ili mesto, u slobodnom hodu)
  const CILJ = {};
  for (const [id, c] of Object.entries(CILJEVI)) {
    const koja = tela.map((x, i) => !x.meta.sken && c.je(x.meta) ? i : -1).filter(i => i >= 0), sv = new Uint8Array(tela.length); for (const i of koja) sv[i] = 1;
    const UZc = koja.length ? uzorci(soup, koja, 900) : []; let sx = 0, sz = 0; for (const u of UZc) { sx += u.x; sz += u.z; }
    // 3D snimak je cilj samo u Nađenom i ima svoje tačke: tačke modela i brojevi ostalih stanja ostaju isti kao bez snimka
    const snimak = tela.map((x, i) => x.meta.sken && x.meta.cilj === id ? i : -1).filter(i => i >= 0); for (const i of snimak) sv[i] = 1;
    const UZs = snimak.length ? uzorci(soup, snimak, 600) : [];
    CILJ[id] = { ...c, id, racun: racunVida(S, UZc.concat(UZs), sv), tacaka: UZc.length, tacaka_snimka: UZs.length, sred: UZc.length ? { x: sx / UZc.length, z: sz / UZc.length } : null };
  }
  let ciljId = 'hram', oko = OKO, korakHoda = HOD, uloga = ULOGE[0], stanica = null;
  const udeoHrama = (x, y, z) => CILJ[ciljId].racun(x, y, z);
  const meriCvorove = merilo(S, soup, tela.map(x => x.meta), uzorci);
  R.uzoraka = CILJ.hram.tacaka; R.trouglova_sudara = S.trouglova; R.celija = S.celija; R.dodir_ms = P.dodirMs;
  if (P.sken) { R.sken = { tacaka: CILJ.hram.tacaka_snimka, zamenjuje_tela: tela.filter(x => x.meta.sken_menja).length, fina_stigla: false };
    P.izmena = () => { R.sken.fina_stigla = true; R.sken.fina_ms = P.sken.ms; treba = true; }; }
  let zona = null, prolaz = null, vid = { udeo: null, vid: 0, mog: 0 }, vidMesto = null;
  function stanje(noviM, noviStariji) {
    const bioM = m, bioS = stariji; m = noviM; stariji = noviStariji;
    P.primeni(m, stariji);
    if (zap) { if (bioM !== m) zap.cin('materijalizacija', H, tHoda, { iz: 'M' + bioM, u: 'M' + m }); if (bioS !== stariji) zap.cin('poluga', H, tHoda, { poluga: 'stariji', vrednost: stariji }); }
    tela.forEach((x, i) => { S.aktivno[i] = x.mesh.visible ? 1 : 0; });
    zona = zonaKapije(S, O, 10); prolaz = zonaKapije(S, O, 7); vidMesto = null; treba = true; osveziTraku(); pokaziOpis();
  }

  // ---------------------------------------------------------------- kretanje
  function kamera() {
    camera.position.set(H.x, H.y + oko, H.z); camera.rotation.set(H.nagib, H.pravac, 0);
  }
  function naPocetak() { postaviUlogu(uloga.id); }

  // ---------------------------------------------------------------- uloga, poluge tela, zapis prolaska
  let zap = null, tHoda = 0, frSvez = false, upitTelo = -1;
  const fr = new THREE.Frustum(), pm = new THREE.Matrix4(), tv = new THREE.Vector3();
  const uKadru = (x, y, z) => {
    if (!frSvez) { kamera(); camera.updateMatrixWorld(); camera.matrixWorldInverse.copy(camera.matrixWorld).invert(); fr.setFromProjectionMatrix(pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); frSvez = true; }
    return fr.containsPoint(tv.set(x, y, z));
  };
  function noviZapis() {
    tHoda = 0; upitTelo = -1;
    zap = zapisnik({ meri: meriCvorove, zaglavlje: { verzija_scene_sha256: T.glb.sha256, snimak_sha256: P.sken ? P.sken.opis.izlazi['hram-sken-sudar.glb'].sha256 : null, ugovor_tela_sha256: T.ulazi_sha256['hod/tela/tela-ugovor.json'], rezim: uloga.rezim, uloga: uloga.id === 'slobodan' ? null : uloga.id, staza: null,
      poluge: { stariji, oko_m: oko, korak_m_s: korakHoda }, sunce: { dan_u_godini: 122, datum: '1. maj 305 (julijanski)', sat: SAT }, materijalizacija: 'M' + m, kompozicija: null,
      vreme_na_koje_se_odnosi: 'mlađe utvrđenje u punoj visini; godina nije zadata', vreme_zapisa: new Date().toISOString(), okvir: 'savremen', ko: 'čovek', platno: [innerWidth, innerHeight], dodir: MOB, jezik: EN ? 'en' : 'sr' } });
  }
  function postaviUlogu(id) {
    uloga = ULOGE.find(u => u.id === id) || ULOGE[0]; ciljId = uloga.cilj; stanica = null;
    const p = uloga.pocetak;
    Object.assign(H, { x: p.x, z: p.z, y: S.tlo(p.x, p.z, uloga.y_max), vx: 0, vz: 0, vy: 0, pravac: uloga.pravac, nagib: 0.06, predjeno: 0 });
    vidMesto = null; treba = true; zabranaDo = 0; par2 = null; zatvoriList(); noviZapis(); osveziUlaz(); crtajPar();
  }

  // ---------------------------------------------------------------- studentski par: dijagramske linije po tlu, tanki kolčići i merna letva para
  // sopstvena trasa je tanka neprekinuta linija, trasa para isprekidana; tačka susreta ima prsten na tlu i letvu od 2 m. Crta se u letvama: Opažaj ih ne duplira.
  const parGrupa = new THREE.Group(); parGrupa.name = 'parovi'; P.letve.add(parGrupa);
  let zabranaDo = 0, zabranaKad = 0;
  function trakaPara(linija, sirina, boja, isprekidano) {
    const pos = [], y = (x, z) => Math.max(0, P.visinaTla(x, z)) + 0.04, crt = 1.1, praz = 0.9;
    const kvad = (ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz); if (l < 1e-3) return; const nx = -dz / l * sirina / 2, nz = dx / l * sirina / 2;
      const A = [ax + nx, y(ax, az), az + nz], B = [ax - nx, y(ax, az), az - nz], C = [bx - nx, y(bx, bz), bz - nz], D = [bx + nx, y(bx, bz), bz + nz]; pos.push(...A, ...B, ...C, ...A, ...C, ...D); };
    let faza = 0;
    for (let i = 1; i < linija.length; i++) {
      const [ax, az] = linija[i - 1], [bx, bz] = linija[i], l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(l / 2));
      for (let k = 0; k < n; k++) { const s0 = k / n, s1 = (k + 1) / n, px = ax + (bx - ax) * s0, pz = az + (bz - az) * s0, qx = ax + (bx - ax) * s1, qz = az + (bz - az) * s1;
        if (!isprekidano) { kvad(px, pz, qx, qz); continue; }
        let s = 0; const d = l / n; while (s < d - 1e-6) { const u = faza < crt ? crt - faza : crt + praz - faza, e = Math.min(d, s + u);
          if (faza < crt) kvad(px + (qx - px) * s / d, pz + (qz - pz) * s / d, px + (qx - px) * e / d, pz + (qz - pz) * e / d);
          faza = (faza + (e - s)) % (crt + praz); s = e; } }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: boja, transparent: true, opacity: isprekidano ? 0.56 : 0.68, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  }
  function stubic(x, z, boja, visina, susret = false) {
    const g = new THREE.Group(), y0 = Math.max(0, P.visinaTla(x, z));
    const mat = new THREE.MeshBasicMaterial({ color: boja, transparent: true, opacity: susret ? 0.92 : 0.78 });
    if (susret) {
      // tačka susreta: čist arhitektonski prsten ukrštanja u ravni tla i merna letva od 2 m (grafit/krem po 50 cm)
      for (let i = 0; i < 4; i++) {
        const d = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.5, 10), new THREE.MeshStandardMaterial({ color: i % 2 ? 0xf2efe6 : 0x26262a, roughness: 0.82 }));
        d.position.y = 0.25 + i * 0.5; d.castShadow = true; g.add(d);
      }
      const spolja = new THREE.Mesh(new THREE.RingGeometry(0.82, 0.98, 36).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xf2efe6, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false }));
      spolja.position.y = 0.048; g.add(spolja);
      const unutra = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.50, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x1c1c20, transparent: true, opacity: 0.82, side: THREE.DoubleSide, depthWrite: false }));
      unutra.position.y = 0.05; g.add(unutra);
    } else {
      const kolac = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, visina, 8), mat);
      kolac.position.y = visina / 2; g.add(kolac);
      const prsten = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.36, 28).rotateX(-Math.PI / 2), mat.clone());
      prsten.position.y = 0.045; prsten.material.side = THREE.DoubleSide; prsten.material.depthWrite = false; g.add(prsten);
    }
    g.position.set(x, y0, z); return g;
  }
  function crtajPar() {
    for (const c of parGrupa.children.slice()) { parGrupa.remove(c); c.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); }
    if (!PV || !uloga.par) return;
    const par = PV.PAROVI.find(x => x.id === uloga.par); if (!par) return;
    for (const gid of par.grupe) {
      const U2 = ULOGE.find(u => u.id === gid), tr = TR && TR.trase[gid], boja = PV.BOJE[gid], svoja = gid === uloga.id; if (!U2) continue;
      if (tr) parGrupa.add(trakaPara(tr.linija, svoja ? 0.18 : 0.14, boja, !svoja));
      for (const s of U2.stanice) parGrupa.add(stubic(s.x, s.z, s.susret ? 0xf2efe6 : boja, s.susret ? 2.0 : 1.05, !!s.susret));
    }
    const drugi = par.grupe.find(g => g !== uloga.id), t1 = TR && TR.trase[uloga.id], t2 = TR && TR.trase[drugi];
    if (t1 && t2 && t1.linija.length > 1 && t2.linija.length > 1) {
      // merna letva para (2,0 m, bez ljudskog tela: pravilo ART_BIBLE) sa prstenom na tlu i crtom visine oka
      const telo = new THREE.Group(), boja2 = PV.BOJE[drugi], mat = new THREE.MeshBasicMaterial({ color: boja2, transparent: true, opacity: 0.88 });
      const letva = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 2.0, 10), mat); letva.position.y = 1.0;
      const okoPrsten = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.018, 8, 24).rotateX(Math.PI / 2), mat.clone()); okoPrsten.position.y = oko;
      const podPrsten = new THREE.Mesh(new THREE.RingGeometry(0.38, 0.48, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: boja2, transparent: true, opacity: 0.68, side: THREE.DoubleSide, depthWrite: false }));
      podPrsten.position.y = 0.045;
      telo.add(letva, okoPrsten, podPrsten); telo.name = 'silueta';
      const zrak = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1, 6), new THREE.MeshBasicMaterial({ color: 0x2e8b57, transparent: true, opacity: 0.82 }));
      zrak.name = 'zrak'; zrak.frustumCulled = false; zrak.visible = false;
      parGrupa.add(telo, zrak);
      const d1 = duzineLinije(t1.linija), d2 = duzineLinije(t2.linija);
      par2 = { U2: ULOGE.find(u => u.id === drugi), l1: t1.linija, d1, D1: d1[d1.length - 1], l2: t2.linija, d2, D2: d2[d2.length - 1], telo, zrak, kad: 0, stanje: null, kljuc: '' };
    }
    treba = true;
  }
  // ---------------------------------------------------------------- par u hodu: silueta druge uloge na istom udelu njene trase i zrak oko–oko
  // udeo je položaj na sopstvenoj trasi (najbliža tačka linije), ne vreme: silueta je „gde bi par bio da ide istim tempom kroz svoje tačke“.
  // Silueta je telo visine oka + 0,1 m; zrak je račun nad telima Hoda (S.zrak), zelen kad je slobodan, crven kad ga telo zaklanja.
  let par2 = null;
  const duzineLinije = l => { const d = [0]; for (let i = 1; i < l.length; i++) d.push(d[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1])); return d; };
  function naLiniji(l, d, x, z) { let naj = Infinity, s = 0;
    for (let i = 1; i < l.length; i++) { const [ax, az] = l[i - 1], [bx, bz] = l[i], vx = bx - ax, vz = bz - az, L2 = vx * vx + vz * vz, u = L2 < 1e-9 ? 0 : Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / L2));
      const q = (ax + u * vx - x) ** 2 + (az + u * vz - z) ** 2; if (q < naj) { naj = q; s = d[i - 1] + u * Math.sqrt(L2); } }
    return s; }
  function tackaNa(l, d, s) { for (let i = 1; i < l.length; i++) if (d[i] >= s) { const u = (s - d[i - 1]) / Math.max(1e-9, d[i] - d[i - 1]); return { x: l[i - 1][0] + (l[i][0] - l[i - 1][0]) * u, z: l[i - 1][1] + (l[i][1] - l[i - 1][1]) * u }; }
    const k = l[l.length - 1]; return { x: k[0], z: k[1] }; }
  function osveziPar2(sad) {
    if (!par2 || sad - par2.kad < 200) return; par2.kad = sad === Infinity ? performance.now() : sad;
    const u = par2.D1 ? naLiniji(par2.l1, par2.d1, H.x, H.z) / par2.D1 : 0, p = tackaNa(par2.l2, par2.d2, u * par2.D2), y2 = Math.max(0, P.visinaTla(p.x, p.z));
    const o = { x: H.x, y: H.y + oko, z: H.z }, e = { x: p.x, y: y2 + oko, z: p.z }, dx = e.x - o.x, dy = e.y - o.y, dz = e.z - o.z, L = Math.hypot(dx, dy, dz);
    const h = L > 0.3 ? S.zrak(o, { x: dx / L, y: dy / L, z: dz / L }, L) : null, vidi = !h || h.t > L - 0.3;
    par2.stanje = { uloga: par2.U2.id, udeo: +u.toFixed(3), x: +p.x.toFixed(2), z: +p.z.toFixed(2), razmak_m: +L.toFixed(1), vidi, zaklon_m: h && !vidi ? +h.t.toFixed(1) : null };
    const kljuc = [p.x.toFixed(2), p.z.toFixed(2), H.x.toFixed(2), H.z.toFixed(2), H.y.toFixed(2), vidi].join();
    if (kljuc === par2.kljuc) return; par2.kljuc = kljuc;
    par2.telo.position.set(p.x, y2, p.z);
    const v0 = new THREE.Vector3(o.x, o.y - 0.14, o.z), v1 = new THREE.Vector3(e.x, e.y, e.z), dv = v1.clone().sub(v0), dL = dv.length();
    if (dL > 1.6) {
      // počni zrak 1,3 m ispred oka da ne pravi široki klin u prednjem planu kamere
      const dir = dv.clone().normalize(), s0 = v0.clone().addScaledVector(dir, 1.3), dS = dL - 1.3;
      par2.zrak.visible = true; par2.zrak.position.copy(s0).addScaledVector(dir, dS * 0.5);
      par2.zrak.scale.set(0.75, dS, 0.75); par2.zrak.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    } else par2.zrak.visible = false;
    par2.zrak.material.color.setHex(vidi ? 0x2e8b57 : 0xb83227); treba = true;
  }
  // list grupe: isečak strane predaje (./listovi, lokalno); u kartici sličica, preko celog ekrana na klik ili L
  const listEl = document.createElement('div'); listEl.id = 'list'; listEl.hidden = true; document.body.appendChild(listEl);
  function otvoriList() {
    const l = stanica && stanica.list; if (!l) return;
    const ai = /^g01-/.test(l.fajl) ? ' ' + t('Grupa 01 navodi da su njene mape crtane uz pomoć AI (str. 73).', 'Group 01 states that its maps were drawn with the help of AI (p. 73).') : '';
    const imaFokus = Array.isArray(l.fokus) && l.fokus.length === 4;
    listEl.classList.remove('zum', 'fokus');
    if (imaFokus) {
      const [fx, fy, fw, fh] = l.fokus;
      listEl.classList.add('fokus');
      listEl.style.setProperty('--fw', fw + '%');
      listEl.style.setProperty('--fh', fh + '%');
      listEl.style.setProperty('--fs', (100 / fw).toFixed(4));
      listEl.style.setProperty('--ar', ((l.w * fw) / (l.h * fh)).toFixed(4));
      listEl.style.setProperty('--fx', (-fx) + '%');
      listEl.style.setProperty('--fy', (-fy) + '%');
    }
    const dugmeTekst = imaFokus ? t('Ceo izvorni list', 'Full source sheet') : t('Uvećaj crtež', 'Zoom sheet');
    listEl.innerHTML = `<div class="list-okvir"><figure><div class="list-paspartu"><div class="list-kadar"><img src="./listovi/${l.fajl}" width="${l.w}" height="${l.h}" alt="${t(l.sr, l.en)}"></div></div><figcaption><b>${l.fajl.slice(1, 3).replace(/^/, t('Grupa ', 'Group '))}</b> · ${t(l.sr, l.en)} · ${t('strana PDF-a grupe', 'page of the group’s PDF')} ${l.strana}.${ai} ${t('Studentski rad, nije deo baze tvrdnji.', 'Student work, not part of the claims database.')}</figcaption></figure></div><div class="list-bar"><button type="button" class="prim" data-zum="1">${dugmeTekst}</button><button type="button" data-zatvori="1">${t('Zatvori', 'Close')}${MOB ? '' : ' · L / Esc'}</button></div>`;
    listEl.hidden = false; document.body.classList.add('ima-list'); if (zap) zap.cin('list', H, tHoda, { stajaliste: stanica.id, strana: l.strana });
  }
  function zatvoriList() { if (listEl.hidden) return; listEl.hidden = true; listEl.classList.remove('zum', 'fokus'); listEl.innerHTML = ''; document.body.classList.remove('ima-list'); }
  listEl.addEventListener('click', e => {
    const b = e.target.closest('button[data-zum]');
    if (b) {
      e.stopPropagation();
      const l = stanica && stanica.list;
      if (l && Array.isArray(l.fokus)) {
        const fok = listEl.classList.toggle('fokus');
        b.textContent = fok ? t('Ceo izvorni list', 'Full source sheet') : t('Uvećaj dijagram', 'Focus diagram');
      } else {
        const on = listEl.classList.toggle('zum');
        b.textContent = on ? t('Ceo list', 'Fit sheet') : t('Uvećaj crtež', 'Zoom sheet');
      }
      return;
    }
    if (e.target.closest('img') && (listEl.classList.contains('zum') || listEl.classList.contains('fokus'))) { e.stopPropagation(); return; }
    zatvoriList();
  });
  function sacuvajZapis() {
    const Z = zap.zavrsi(H, tHoda), a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(Z)], { type: 'application/json' })); a.download = 'hod-zapis-' + Z.zaglavlje.vreme_zapisa.replace(/[:.]/g, '-') + '.json';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); R.sacuvano = (R.sacuvano || 0) + 1; osveziUlaz();
  }

  // ---------------------------------------------------------------- natpisi
  const vrh = $('vrh'), opis = $('opis'), traka = $('traka'), karta = $('karta'), teza = $('teza'), ulaz = $('ulaz');
  const ulogeEl = ulaz.querySelector('.uloge'), polugeEl = ulaz.querySelector('.poluge'), zapisEl = ulaz.querySelector('.zapis');
  teza.addEventListener('click', e => { if (e.target.closest('[data-list]')) otvoriList(); });
  function osveziUlaz() {
    ulogeEl.innerHTML = ulogeHtml(ULOGE, uloga.id, !!ulogeEl.querySelector('details.studenti[open]'), PV ? PV.PAROVI : null);      // otvoren red parova ostaje otvoren posle izbora
    polugeEl.innerHTML = `<h2>${t('Telo: poluge studija, bez izvora', 'Body: studio levers, no source')}</h2>` +
      `<div><span>${t('oko', 'eye')}</span>${OCI.map(v => `<button type="button" data-oko="${v}" class="${v === oko ? 'on' : ''}">${br(v, 2)} m</button>`).join('')}</div>` +
      `<div><span>${t('korak', 'pace')}</span>${KORACI.map(v => `<button type="button" data-korak="${v}" class="${v === korakHoda ? 'on' : ''}">${br(v, 1)} m/s</button>`).join('')}</div>`;
    const z = zap ? zap.Z : null;
    zapisEl.innerHTML = `<h2>${t('Zapis prolaska', 'Walk record')}</h2><p>${z ? t(`${z.z1.length} uzoraka, ${br(H.predjeno)} m, ${z.z3.length} činova. Šta se sa puta moglo videti, šta je ušlo u kadar i šta si izdvojio. Ostaje na ovom uređaju dok ga sam ne sačuvaš.`, `${z.z1.length} samples, ${br(H.predjeno)} m, ${z.z3.length} acts. What could be seen from the path, what entered the frame and what you singled out. Stays on this device until you save it.`) : ''}</p>` +
      `<button type="button" data-zapis="1">${t('Sačuvaj zapis kao fajl', 'Save the record as a file')}</button>` + (R.sacuvano ? `<i>${t('sačuvano', 'saved')}: ${R.sacuvano}</i>` : '');
  }
  U.preuzeto = true;      // odavde izbor uloge i Kreni vodi ovaj modul (ulaz.js prestaje da ih pamti)
  ulaz.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.id === 'kreni') return;
    if (b.dataset.u) { postaviUlogu(b.dataset.u); kamera(); }
    else if (b.dataset.oko) { oko = +b.dataset.oko; if (zap) zap.cin('poluga', H, tHoda, { poluga: 'oko_m', vrednost: oko }); vidMesto = null; treba = true; osveziUlaz(); }
    else if (b.dataset.korak) { korakHoda = +b.dataset.korak; if (zap) zap.cin('poluga', H, tHoda, { poluga: 'korak_m_s', vrednost: korakHoda }); osveziUlaz(); }
    else if (b.dataset.zapis) sacuvajZapis();
  });
  traka.innerHTML = MAT.map(x => `<button type="button" data-m="${x.id}" aria-label="${t(x.ime, x.en)}"><b>${x.id}</b><span>${t(x.ime, x.en)}</span></button>`).join('') +
    `<button type="button" class="pt" data-q="1" aria-label="${t('Šta gledam', 'What am I looking at')}"><b>Q</b><span>${t('šta gledam', 'what is this')}</span></button>` +
    `<button type="button" class="st" data-s="1"><b>B</b><span></span></button>` +
    `<button type="button" class="mn" data-p="1" aria-label="${t('Uloga i zapis', 'Role and record')}"><b>U</b><span>${t('uloga i zapis', 'role and record')}</span></button>`;
  function osveziTraku() {
    for (const b of traka.querySelectorAll('button[data-m]')) b.classList.toggle('on', +b.dataset.m === m);
    traka.querySelector('.st span').innerHTML = `${t('stariji bedem', 'older rampart')}: <em>${t(STANJA[stariji].sr, STANJA[stariji].en)}</em>`;
    traka.querySelector('.pt').classList.toggle('on', upit);
    document.body.classList.toggle('papir', m === 4 || m === 5);
  }
  let opisDo = 0;
  function pokaziOpis() {
    const x = MAT[m - 1];
    opis.innerHTML = `<b>${t(x.ime, x.en)}</b><span>${t(x.red, x.red_en)}</span>` + (m === 2 && P.sken ? `<span>${t(x.sken, x.sken_en)}</span>` : '') + (m === 2 ? '' : `<i>${t('stariji bedem', 'older rampart')}: ${t(STANJA[stariji].sr, STANJA[stariji].en)}</i>`);
    opis.classList.remove('tiho'); opisDo = performance.now() + 7000;
  }
  const TRAKT_IMENA = { D2: ['Trakt D2 (Palata I)', 'Wing D2 (Palace I)'], 'D1 istok': ['Istočni aneks Palate I', 'East annex of Palace I'], D5: ['Atrijum D5 (Palata II)', 'Atrium D5 (Palace II)'],
    D4: ['Trakt D4 (Palata II)', 'Wing D4 (Palace II)'], D3: ['Trakt D3 (Palata II)', 'Wing D3 (Palace II)'], E: ['Građevina E', 'Building E'], F: ['Građevina F (petobrodna)', 'Building F (five-aisled)'],
    G: ['Građevina G (sa portikom)', 'Building G (with portico)'], J: ['Građevina J', 'Building J'], H: ['Terme H', 'Baths H'] };
  function mesto() {
    if (stanica) return t(stanica.sr, stanica.en);
    const mp = mestoPalate(PA, H.x, H.z); if (mp) return t(MESTA_PALATE[mp][0], MESTA_PALATE[mp][1]);
    const tr = T.traktovi;
    if (tr) {
      if (tr.mali_hram && Math.hypot(H.x - tr.mali_hram.srediste_xz[0], H.z - tr.mali_hram.srediste_xz[1]) < 28) return t('Kod Malog hrama (temenos D3)', 'At the Small Temple (D3 temenos)');
      for (const [k, g] of Object.entries(tr.grupe || {})) {
        const b = g.obuhvat_xz; if (b && H.x >= b[0] - 1 && H.x <= b[2] + 1 && H.z >= b[1] - 1 && H.z <= b[3] + 1 && TRAKT_IMENA[k]) return t(TRAKT_IMENA[k][0], TRAKT_IMENA[k][1]);
      }
    }
    const dx = H.x - cv.x, dz = H.z - cv.z, s = dx * un.x + dz * un.z, b = dx * jug.x + dz * jug.z;
    const dh = Math.hypot(H.x - PODNOZJE.x, H.z - PODNOZJE.z), uHramu = Math.hypot(H.x - HRAM_SR.x, H.z - HRAM_SR.z) < 24;
    if (uHramu && H.y > 4.2) return t('Na podijumu Velikog hrama', 'On the podium of the Large Temple');
    if (uHramu && H.y > 0.2) return t('Na stepeništu Velikog hrama', 'On the stairs of the Large Temple');
    if (prolaz && s >= prolaz[0] && s <= prolaz[1] && Math.abs(b) < 6) return t('U prolazu istočne kapije', 'In the passage of the east gate');
    if (zona && s >= zona[0] && s <= zona[1] && Math.abs(b) < 10) return t('Između kula istočne kapije', 'Between the towers of the east gate');
    if (dh < 30) return t('Pred Velikim hramom', 'Before the Large Temple');
    if (s < 0) return t('Pred istočnom kapijom', 'Before the east gate');
    return t('Između istočne kapije i Velikog hrama', 'Between the east gate and the Large Temple');
  }
  const vel = x => x.charAt(0).toUpperCase() + x.slice(1);
  function osveziVrh() {
    const C = CILJ[ciljId], dh = C.sred ? Math.hypot(H.x - C.sred.x, H.z - C.sred.z) : 0;
    let v;
    if (!C.tacaka || vid.udeo == null) v = t(`${vel(C.ime_sr)}: nije u ovom prizoru ili nema dovoljno tačaka za račun`, `${vel(C.ime_en)}: not in this scene, or too few points to compute`);
    else if (vid.vid === 0) v = t(`${vel(C.ime_sr)} se odavde ne vidi`, `The ${C.ime_en} cannot be seen from here`);
    else {
      const fx = -Math.sin(H.pravac), fz = -Math.cos(H.pravac);
      const van = C.sred && dh > 4 && ((C.sred.x - H.x) * fx + (C.sred.z - H.z) * fz) / dh < 0.25;
      v = van && uloga.id === 'slobodan'
        ? t(`van kadra (iza pogleda: nezaklonjeno ${br(vid.udeo * 100)} %)`, `off-frame (behind view: ${br(vid.udeo * 100)} % unobstructed)`)
        : t(`nezaklonjeno ${br(vid.udeo * 100)} % ${C.sr}${van ? ' (van kadra)' : ''}`, `${br(vid.udeo * 100)} % ${C.en} unobstructed${van ? ' (off-frame)' : ''}`);
    }
    const d = dh < 6 ? '' : t(`${C.ime_sr} na ${br(dh)} m · `, `${C.ime_en} at ${br(dh)} m · `);
    vrh.children[0].textContent = 'Romulijana · Hod' + (uloga.id === 'slobodan' ? '' : ' · ' + t(uloga.sr, uloga.en)); vrh.children[1].textContent = mesto(); vrh.children[2].textContent = d + v;
  }

  // upit pod nišanom (Q): šta gledam, na kom je nivou znanja i odakle je mera
  let upit = false;
  function osveziKartu() {
    document.body.classList.toggle('ima-kartu', upit);
    if (!upit) { karta.hidden = true; upitTelo = -1; return; }
    const o = camera.position, d = camera.getWorldDirection(new THREE.Vector3());
    const h = S.zrak(o, d, 800), tT = d.y < -1e-4 ? -o.y / d.y : Infinity;
    karta.hidden = false;
    if (!h || tT < h.t) {
      karta.innerHTML = tT < 800 ? `<small>${t('Tlo', 'Ground')}</small><b>${t('ravan datum', 'flat datum')}</b><p>${t('Tlo unutar bedema nije podatak: mikroreljef i popločanje nisu telo, i sve visine u prizoru mere se od ove ravni. Od puteva je telo samo traka glavne ulice (29 m, RT-020). Van bedema tlo prati reljef okoline iz mreže od 100 m.', 'The ground inside the rampart is not data: micro-relief and paving are not bodies, and every height in the scene is measured from this plane. Of the roads, only the main street strip (29 m, RT-020) is a body. Outside the rampart the ground follows the surrounding terrain from a 100 m grid.')}</p><i>${t('daljina', 'distance')} ${br(tT, 1)} m</i>`
        : `<small>${t('Nebo', 'Sky')}</small><b>${t('nema tela pod nišanom', 'nothing under the crosshair')}</b>`;
      return;
    }
    if (zap && h.telo !== upitTelo) { upitTelo = h.telo; const q = tela[h.telo].meta; zap.cin('upit', H, tHoda, { cilj: { cvor: q.cvor, deo: q.deo, nivo: q.nivo }, daljina_m: +h.t.toFixed(1) }); }
    const a = tela[h.telo].meta, cn = CVOR[a.cvor] || [a.cvor, a.cvor], nv = NIVO_IME[a.nivo] || ['', ''], gr = GRADJA_IME[a.gradja] || [a.gradja, a.gradja], ln = a.linija && LINIJA_IME[a.linija];
    karta.innerHTML = `<small>${t(cn[0], cn[1])} · ${t(nv[0], nv[1])}</small><b>${a.deo}</b>` +
      `<span>${t('od', 'from')} ${br(a.od, 2)} ${t('do', 'to')} ${br(a.do, 2)} m · ${t(gr[0], gr[1])}</span>` + (ln ? `<span>${t(ln[0], ln[1])}</span>` : '') + (a.vrata ? `<span>${a.vrata}</span>` : '') +
      `<p>${a.izvor || t('bez izvora', 'no source')}</p><i>${t('daljina', 'distance')} ${br(h.t, 1)} m${EN ? ' · source text is in Serbian' : ''}</i>`;
  }

  // teza na mestu zastoja: navod, i broj koji se na tom mestu može izračunati
  let TEZE = null;
  fetch('./podaci/rezimi.json').then(r => r.json()).then(j => { TEZE = Object.fromEntries(j.teze.map(x => [x.id, x])); }).catch(() => {});
  let tezaId = '';
  function osveziTezu(stoji) {
    let id = '';
    if (zabranaDo > performance.now()) id = 'Z:' + uloga.id;
    else if (stoji && stanica) id = 'S:' + stanica.id;
    else if (stoji && TEZE) {
      const s = (H.x - cv.x) * un.x + (H.z - cv.z) * un.z, b = (H.x - cv.x) * jug.x + (H.z - cv.z) * jug.z;
      if (zona && s >= zona[0] && s <= zona[1] && Math.abs(b) < 10) id = 'T01';
      else if (ciljId === 'hram' && vid.udeo != null && vid.vid > 0 && s > 0 && !mestoPalate(PA, H.x, H.z)) id = 'T14';
    }
    if (id === tezaId) return;      // tekst se piše jednom po zastoju
    tezaId = id; teza.hidden = !id; document.body.classList.toggle('ima-tezu', !!id); if (!id) return;
    const izvorGrupe = g => t(`Studentska interpretacija uloge, ${g.replace('g', 'Grupa ')}; strana je strana PDF-a grupe. Nije deo baze tvrdnji.`, `Student role interpretation, ${g.replace('g', 'Group ')}; the page is the page of the group’s PDF. Not part of the claims database.`);
    if (id.startsWith('Z:')) {
      const z = uloga.zabrana;
      teza.innerHTML = `<div class="st-badge">${t('Studentska interpretacija · nije deo baze', 'Student interpretation · not part of the database')}</div><cite>${t(uloga.sr, uloga.en)} · ${t('ovde ne prolaziš', 'you do not pass here')}</cite><span><em class="oznaka" title="${t('oznaka dokaza same grupe', 'the group’s own evidence mark')}">${z.oznaka}</em> ${t(z.sr, z.en)}</span>` +
        `<div class="mera">${t(z.granica_sr || 'Pravilo grupe zaustavlja hod.', z.granica_en || 'The group’s rule stops the walk.')} ${t(z.provera_sr, z.provera_en)}</div><div class="ne">${izvorGrupe(z.grupa)} ${z.strana}.</div>`;
      return;
    }
    if (id.startsWith('S:') && stanica.kartica) {
      const k = stanica.kartica, C = CILJ[ciljId], hb = vid.udeo == null ? t('nema računa', 'no computation') : br(vid.udeo * 100) + ' %';
      const tr = TR && TR.trase[uloga.id], dok = tr && tr.tacke.find(q => q.id === stanica.id);
      const put = dok ? t(` Najkraći prohodan put kroz tačke grupe: do ovde <b>${br(dok.do_ovde_m)} m</b>, cela trasa ${br(tr.duzina_m)} m.`, ` Shortest walkable path through the group’s points: <b>${br(dok.do_ovde_m)} m</b> to here, ${br(tr.duzina_m)} m in all.`) : '';
      const ko = stanica.susret ? k.grupa.replace(/^(\d\d)x(\d\d)$/, (_, a, b) => t(`Grupa ${a} × Grupa ${b}`, `Group ${a} × Group ${b}`)) : t(uloga.sr, uloga.en);
      const gde = t(stanica.sr, stanica.en).replace(/^(Grupa|Group) \d\d · /, '');      // naziv tačke bez grupe: grupa je već u ulozi
      osveziPar2(Infinity); const q = par2 && par2.stanje, ime2 = q ? t(par2.U2.sr, par2.U2.en) : '';
      const parTekst = q ? t(` Par: ${ime2} je na istom udelu svoje trase (${br(q.udeo * 100)} %), ${br(q.razmak_m)} m od tebe; zrak oko–oko ${q.vidi ? 'je <b>slobodan</b>' : `zaklanja telo na <b>${br(q.zaklon_m)} m</b>`}.`,
        ` Pair: ${ime2} is at the same share of its route (${br(q.udeo * 100)} %), ${br(q.razmak_m)} m from you; the eye-to-eye ray is ${q.vidi ? '<b>clear</b>' : `blocked by a body at <b>${br(q.zaklon_m)} m</b>`}.`) : '';
      const l = stanica.list, listDugme = l ? `<button type="button" class="list" data-list="1"><img src="./listovi/${l.fajl}" alt="" onerror="this.parentNode.remove()"><span>${t('List grupe', 'Group sheet')}, ${t('str.', 'p.')} ${l.strana}: ${t(l.sr, l.en)}${MOB ? '' : t(' · taster L', ' · key L')}</span></button>` : '';
      const hex = c => '#' + c.toString(16).padStart(6, '0');
      const parLeg = (PV && uloga.par && q) ? `<div class="par-leg"><span><i class="lin-puna" style="background:${hex(PV.BOJE[uloga.id])}"></i>${t(uloga.grupa, uloga.grupa.replace('Grupa', 'Group'))}</span><span><i class="lin-isp" style="border-color:${hex(PV.BOJE[q.uloga])}"></i>${t(par2.U2.grupa, par2.U2.grupa.replace('Grupa', 'Group'))}</span><span><i class="lin-zrak" style="background:${q.vidi ? '#2e8b57' : '#b83227'}"></i>${t('zrak oko–oko', 'eye-to-eye ray')}</span></div>` : '';
      teza.innerHTML = `<div class="st-badge">${t('Studentska interpretacija · nije deo baze', 'Student interpretation · not part of the database')}</div><cite>${ko} · ${gde}</cite>${parLeg}<span class="st-glavno"><em class="oznaka" title="${t('oznaka dokaza same grupe', 'the group’s own evidence mark')}">${k.oznaka}</em> ${t(k.sr, k.en)}</span>` + listDugme +
        `<div class="mera">${t(`Hod: nezaklonjeno <b>${hb}</b> ${C.sr}, oko na ${br(oko, 2)} m.`, `Walk: <b>${hb}</b> ${C.en} unobstructed, eye at ${br(oko, 2)} m.`)}${put}${parTekst}</div>` +
        `<div class="ne">${t('Provera', 'Check')}: ${t(k.provera_sr, k.provera_en)}</div><div class="ne">${stanica.susret ? t('Studentska interpretacija para; strane su strane PDF-a grupa. Nije deo baze tvrdnji.', 'Student interpretation of the pair; pages are pages of the groups’ PDFs. Not part of the claims database.') : izvorGrupe(k.grupa)} ${k.strana}.</div>`;
      return;
    }
    if (id.startsWith('S:')) {
      const C = CILJ[ciljId], b = stanica.b2, hb = vid.udeo == null ? t('nema računa', 'no computation') : br(vid.udeo * 100) + ' %';
      teza.innerHTML = `<cite>${t(uloga.sr, uloga.en)} · ${t(stanica.sr, stanica.en)}</cite><span>${t(uloga.zastupa_sr, uloga.zastupa_en)}</span>` +
        `<div class="mera">${t(`Hod: nezaklonjeno <b>${hb}</b> ${C.sr}, oko na ${br(oko, 2)} m.`, `Walk: <b>${hb}</b> ${C.en} unobstructed, eye at ${br(oko, 2)} m.`)}` +
        (b ? t(` Blizanac 2 na istom stajalištu: <b>${br(b.udeo * 100)} %</b> (raspon ${br(b.raspon[0] * 100)}–${br(b.raspon[1] * 100)} %${b.opis ? '; ' + b.opis : ''}).`, ` Twin 2 at the same station: <b>${br(b.udeo * 100)} %</b> (range ${br(b.raspon[0] * 100)}–${br(b.raspon[1] * 100)} %).`) : '') + '</div>' +
        `<div class="ne">${t('Uloga je merni instrument, ne lik: zadaje mesto, visinu oka i cilj pogleda. Dva broja dolaze iz dva modela (tela Hoda; mase atlasa) i ne moraju se slagati.', 'A role is a measuring instrument, not a character: it sets the place, the eye height and the target. The two numbers come from two models (the bodies of the Walk; the masses of the atlas) and need not agree.')}</div>`;
      return;
    }
    const x = TEZE[id]; let mera;
    if (id === 'T01') {
      const s = (H.x - cv.x) * un.x + (H.z - cv.z) * un.z;
      const [bs, bj] = bocno(S, O, s), zid = prolaz ? prolaz[1] - prolaz[0] : null;
      mera = t(`Pojas kapije dug je <b>${br(zona[1] - zona[0], 1)} m</b>: od čela kula do unutrašnjeg lica zida${zid ? `, od čega je sam zid ${br(zid, 1)} m` : ''}. Stojiš na ${br(s - zona[0], 1)} m od spoljne ivice; zidovi su ${br(bs, 1)} m severno i ${br(bj, 1)} m južno od ose. Pojas je meren po telima: gde su zidovi sa obe strane ose bliže od 10 m.`,
        `The gate zone is <b>${br(zona[1] - zona[0], 1)} m</b> deep: from the front of the towers to the inner face of the wall${zid ? `, of which the wall itself is ${br(zid, 1)} m` : ''}. You stand ${br(s - zona[0], 1)} m from its outer edge; walls are ${br(bs, 1)} m north and ${br(bj, 1)} m south of the axis. The zone is measured on the bodies: where walls on both sides of the axis are closer than 10 m.`);
    } else {
      const dh = Math.hypot(H.x - HRAM_SR.x, H.z - HRAM_SR.z);
      mera = t(`Odavde se vidi <b>${br(vid.udeo * 100)} %</b> tela Velikog hrama, sa ${br(dh)} m. Stariji bedem: ${STANJA[stariji].sr}.`,
        `From here <b>${br(vid.udeo * 100)} %</b> of the body of the Large Temple is visible, from ${br(dh)} m. Older rampart: ${STANJA[stariji].en}.`);
    }
    teza.innerHTML = `<q>${x.navod}</q><cite>${x.delo.split(',').slice(0, 2).join(',')}, ${t('str.', 'p.')} ${x.strana}</cite>` + (EN ? '' : `<span>${x.tvrdi}</span>`) +
      `<div class="mera">${mera}</div><div class="ne">${t('Veza navoda i mesta je predlog. Broj je račun nad modelom, a ne opažanje ni doživljaj.', 'Linking the quotation to this place is a proposal. The number is a computation on the model, not perception or experience.')}</div>`;
  }

  // ---------------------------------------------------------------- ulaz
  const kreni = $('kreni');      // naslov, uvod, tasteri i granica su ispisani u ulaz.js, pre prizora
  let aktivan = false, zakljucan = false;
  function zakljucaj() { if (MOB || !c.requestPointerLock) return; try { const p = c.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (e) {} }
  function pocni() { if (!U.spreman) { U.zakazi(); return; }      // prizor se još priprema: zapamti, hod polazi sam
    aktivan = true; ulaz.hidden = true; document.body.classList.remove('ceka'); kreni.textContent = t('Nastavi', 'Continue'); zakljucaj(); pokaziOpis(); treba = true; }
  function pauza() { aktivan = false; zatvoriList(); osveziUlaz(); ulaz.hidden = false; document.body.classList.add('ceka'); tasteri.clear(); palac = null; pogled = null; $('palac').style.display = 'none'; if (document.pointerLockElement) document.exitPointerLock(); kreni.focus(); }
  kreni.addEventListener('click', pocni);
  document.addEventListener('pointerlockchange', () => { const bio = zakljucan; zakljucan = document.pointerLockElement === c; if (bio && !zakljucan && aktivan) pauza(); });

  const tasteri = new Set();
  addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (aktivan) pauza(); return; }      // dok je miš zaključan, pregledač sam troši Esc i javlja pointerlockchange
    if (!aktivan) { if (e.key === 'Enter') pocni(); return; }
    if (e.key >= '1' && e.key <= '6') return stanje(+e.key, stariji);
    const k = e.key.toLowerCase();
    if (k === 'b') return sledeciStariji();
    if (k === 'q') { upit = !upit; osveziTraku(); osveziKartu(); return; }
    if (k === 'r') return naPocetak();
    if (k === 'l') { if (listEl.hidden) otvoriList(); else zatvoriList(); return; }
    if (k === 'u') return pauza();
    tasteri.add(e.code); if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
  });
  addEventListener('keyup', e => tasteri.delete(e.code));
  addEventListener('blur', () => tasteri.clear());
  function sledeciStariji() { const k = Object.keys(STANJA); stanje(m, k[(k.indexOf(stariji) + 1) % k.length]); }
  traka.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.p) { b.blur(); pauza(); return; }
    if (b.dataset.m) stanje(+b.dataset.m, stariji); else if (b.dataset.s) sledeciStariji(); else { upit = !upit; osveziTraku(); osveziKartu(); }
    b.blur(); if (aktivan && !MOB) zakljucaj();
  });

  // miš i dodir: levo je hod (palac), desno je pogled
  let palac = null, pogled = null;
  const okreni = (dx, dy, k) => { H.pravac -= dx * k; H.nagib = Math.max(-1.35, Math.min(1.35, H.nagib - dy * k)); treba = true; };
  platno.addEventListener('pointerdown', e => {
    if (!aktivan) return;
    if (e.pointerType === 'mouse') { if (!zakljucan) { zakljucaj(); pogled = { id: e.pointerId, x: e.clientX, y: e.clientY }; } return; }
    if (e.clientX < innerWidth / 2 && !palac) { palac = { id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: 0, dy: 0 }; const p = $('palac'); p.style.display = 'block'; p.style.left = e.clientX + 'px'; p.style.top = e.clientY + 'px'; p.firstChild.style.transform = ''; }
    else if (!pogled) pogled = { id: e.pointerId, x: e.clientX, y: e.clientY };
    try { platno.setPointerCapture(e.pointerId); } catch (er) {}
  });
  platno.addEventListener('pointermove', e => {
    if (palac && e.pointerId === palac.id) {
      let dx = (e.clientX - palac.x0) / 56, dy = (e.clientY - palac.y0) / 56; const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; }
      palac.dx = dx; palac.dy = dy; $('palac').firstChild.style.transform = `translate(${dx * 56}px, ${dy * 56}px)`;
    } else if (pogled && e.pointerId === pogled.id) { okreni(e.clientX - pogled.x, e.clientY - pogled.y, e.pointerType === 'mouse' ? 0.0035 : 0.0055); pogled.x = e.clientX; pogled.y = e.clientY; }
  });
  const pusti = e => { if (palac && e.pointerId === palac.id) { palac = null; $('palac').style.display = 'none'; } if (pogled && e.pointerId === pogled.id) pogled = null; };
  platno.addEventListener('pointerup', pusti); platno.addEventListener('pointercancel', pusti);
  document.addEventListener('mousemove', e => { if (zakljucan && aktivan) okreni(e.movementX, e.movementY, 0.0022); });

  // ---------------------------------------------------------------- krug
  const mera = () => { P.velicina(innerWidth, innerHeight); treba = true; };
  addEventListener('resize', mera); mera();
  // polje dodira (u koracima) i program senčenja (u grafici) pripremaju se dok je list već upotrebljiv; tek onda prvo stanje i prvi kadar
  const tSlozen = performance.now(); U.faza('sencenje'); const priprema = await P.pripremi(m, stariji);
  stanje(m, stariji);
  postaviUlogu(U.uloga);      // izbor sa ulaznog lista (ili iz adrese) napravljen pre nego što je prizor stigao
  const poz = (Q.get('poz') || '').split(',').map(Number);
  if (poz.length >= 2 && poz.every(isFinite)) { H.x = poz[0]; H.z = poz[1]; if (poz.length > 2) H.pravac = poz[2] * Math.PI / 180; if (poz.length > 3) H.nagib = poz[3] * Math.PI / 180; H.y = S.tlo(H.x, H.z, (poz[4] || 0) + KORAK); }

  let proslo = performance.now(), mirno = 0, vidKad = 0, vrhKad = 0, kartaKad = 0, kadrova = 0, zbirMs = 0;
  const pogledPre = { p: H.pravac, n: H.nagib };
  function korak(sad) {
    const dt = Math.min(0.05, Math.max(0.001, (sad - proslo) / 1000)); proslo = sad;
    let zx = 0, zz = 0, brzina = korakHoda;
    if (aktivan) {
      let f = 0, d = 0;
      if (tasteri.has('KeyW') || tasteri.has('ArrowUp')) f += 1; if (tasteri.has('KeyS') || tasteri.has('ArrowDown')) f -= 1;
      if (tasteri.has('KeyD') || tasteri.has('ArrowRight')) d += 1; if (tasteri.has('KeyA') || tasteri.has('ArrowLeft')) d -= 1;
      if (tasteri.has('ShiftLeft') || tasteri.has('ShiftRight')) brzina = BRZO;
      if (palac) { const l = Math.hypot(palac.dx, palac.dy); if (l > 0.12) { f = -palac.dy / l; d = palac.dx / l; brzina = l <= 0.75 ? korakHoda * l / 0.75 : korakHoda + (l - 0.75) / 0.25 * (BRZO - korakHoda); } }
      const l = Math.hypot(f, d); if (l > 0) { f /= l; d /= l; const sn = Math.sin(H.pravac), cs = Math.cos(H.pravac); zx = -sn * f + cs * d; zz = -cs * f - sn * d; }
    }
    const x0 = H.x, z0 = H.z, y0 = H.y; let pom = pomeri(dt, zx, zz, brzina);
    // zabrana studentske uloge: korak koji bi uveo hodača u zabranjenu zonu se poništava (ko je već unutra, slobodno izlazi)
    if (uloga.zabrana && uloga.zabrana.je(H.x, H.z) && !uloga.zabrana.je(x0, z0)) {
      H.x = x0; H.z = z0; H.y = y0; H.vx = 0; H.vz = 0; pom = 0;
      if (sad - zabranaKad > 1500 && zap) zap.cin('zabrana', H, tHoda, { grupa: uloga.zabrana.grupa, pravilo: uloga.zabrana.sr.split(':')[0] });
      if (zabranaDo < sad) { tezaId = ''; vrhKad = 0; }
      zabranaKad = sad; zabranaDo = sad + 6000;
    }
    if (pom > 1e-4 || Math.abs(H.y - y0) > 1e-4) treba = true;
    const gleda = pogledPre.p !== H.pravac || pogledPre.n !== H.nagib; pogledPre.p = H.pravac; pogledPre.n = H.nagib;
    mirno = pom > 0.002 || gleda ? 0 : mirno + dt;
    // račun vidljivosti prati mesto, najviše osam puta u sekundi
    if (sad - vidKad > 125 && (!vidMesto || Math.hypot(H.x - vidMesto.x, H.z - vidMesto.z, H.y - vidMesto.y) > 0.25)) { vid = udeoHrama(H.x, H.y + oko, H.z); vidMesto = { x: H.x, y: H.y, z: H.z }; vidKad = sad; vrhKad = 0; }
    if (aktivan) { tHoda += dt; if (zap) { frSvez = false; zap.uzorak(H, H.y + oko, uKadru, tHoda); } }
    if (sad - vrhKad > 200) {
      // stajalište uloge: dolazak menja cilj pogleda i ulazi u zapis; u slobodnom hodu cilj zadaje mesto
      const ns = uloga.stanice.find(q => Math.hypot(H.x - q.x, H.z - q.z) < (q.susret ? 3.6 : 1.5)) || null;
      if (ns !== stanica) { stanica = ns; if (ns) { if (ns.cilj && ns.cilj !== ciljId) ciljId = ns.cilj; vid = udeoHrama(H.x, H.y + oko, H.z); vidMesto = { x: H.x, y: H.y, z: H.z };
        if (zap) zap.cin('stajaliste', H, tHoda, { stajaliste: ns.id, cilj: ciljId, udeo: vid.udeo == null ? null : +vid.udeo.toFixed(3), blizanac_2: ns.b2 ? ns.b2.udeo : null }); } }
      if (uloga.id === 'slobodan') { const c = mestoPalate(PA, H.x, H.z) ? 'pragG' : 'hram'; if (c !== ciljId) { ciljId = c; vidMesto = null; } }
      osveziVrh(); vrhKad = sad; osveziTezu(aktivan && mirno > 1.6);
      if (zap) { if (aktivan && mirno > 1.6) zap.zastoj(H, tHoda, { teza: tezaId || null }); else zap.krajZastoja(tHoda); }
      if (sad > opisDo && (pom > 0.002 || tezaId)) opis.classList.add('tiho'); }
    osveziPar2(sad);
    if (upit && sad - kartaKad > 150) { osveziKartu(); kartaKad = sad; }
    if (treba) { treba = false; kamera(); const t0 = performance.now(); P.crtaj(m); zbirMs += performance.now() - t0; kadrova++; }
    requestAnimationFrame(korak);
  }

  // ---------------------------------------------------------------- uvid za probu
  window.__HOD = {
    stanje: () => ({ x: +H.x.toFixed(3), y: +H.y.toFixed(3), z: +H.z.toFixed(3), pravac: +H.pravac.toFixed(4), nagib: +H.nagib.toFixed(4), predjeno: +H.predjeno.toFixed(2), m, stariji, aktivan, zakljucan, upit,
      mesto: mesto(), vrh: vrh.children[2].textContent, udeo: vid.udeo, tacaka: vid.mog, teza: tezaId, teza_tekst: teza.hidden ? '' : teza.innerText, karta: karta.hidden ? '' : karta.innerText, ulaz: !ulaz.hidden, ispred_m: (h => h ? +h.t.toFixed(2) : null)(S.zrak({ x: H.x, y: H.y + 1.0, z: H.z }, { x: -Math.sin(H.pravac), y: 0, z: -Math.cos(H.pravac) }, 80)), kadrova, ms_po_kadru: kadrova ? +(zbirMs / kadrova).toFixed(2) : null, zona, prolaz,
      uloga: uloga.id, cilj: ciljId, oko, korak: korakHoda, stanica: stanica ? stanica.id : null, zapis: zap ? [zap.Z.z1.length, zap.Z.z2.length, zap.Z.z3.length] : null, sacuvano: R.sacuvano || 0 }),
    uloga: id => { postaviUlogu(id); kamera(); },
    parovi: () => ({ ...R.parovi, crtano: parGrupa.children.length, zabrana: zabranaDo > performance.now(), uloga_par: uloga.par || null, par2: par2 ? (osveziPar2(Infinity), par2.stanje) : null, list: listEl.hidden ? null : listEl.innerText, list_slika: listEl.hidden ? null : (i => i ? { ucitana: i.complete && i.naturalWidth > 0, w: i.naturalWidth } : null)(listEl.querySelector('img')) }),
    otvoriList, zatvoriList, uloge: () => ULOGE.map(u => ({ id: u.id, pocetak: u.pocetak, stanice: u.stanice.map(q => ({ id: q.id, x: q.x, z: q.z })) })),
    zapis: () => zap.zavrsi(H, tHoda), sacuvaj: sacuvajZapis, cilj: (id, x, y, z) => CILJ[id].racun(x, y, z),
    postavi: o => { Object.assign(H, o); if (o.y == null) H.y = S.tlo(H.x, H.z, KORAK); vidMesto = null; treba = true; },
    // vreme kadra po stanju prizora na mestu gde stojiš (40 kadrova, medijana i p90, sa čitanjem piksela da se crtanje završi)
    meri: () => { const gl = P.renderer.getContext(), px = new Uint8Array(4), out = {}, m0 = m; kamera();
      for (const x of MAT) { stanje(x.id, stariji); P.crtaj(x.id); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const v = [];
        for (let i = 0; i < 40; i++) { const t0 = performance.now(); P.crtaj(x.id); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); v.push(performance.now() - t0); }
        v.sort((a, b) => a - b); out[x.ime] = { medijana: +v[20].toFixed(2), p90: +v[36].toFixed(2) }; }
      const t0 = performance.now(); for (let i = 0; i < 20; i++) udeoHrama(H.x, H.y + oko, H.z); out.racun_vida_ms = +((performance.now() - t0) / 20).toFixed(2);
      stanje(m0, stariji); return out; }
  };
  R.pocetak = [+POCETAK.x.toFixed(2), +POCETAK.z.toFixed(2)]; R.podnozje = [+PODNOZJE.x.toFixed(2), +PODNOZJE.z.toFixed(2)]; R.zona_kapije = zona; R.prolaz_kapije = prolaz; R.mob = MOB; R.dpr = P.DPR;
  R.sunce = { sat: SAT, visina_deg: +(P.SU.vis * 180 / Math.PI).toFixed(1), azimut_deg: +(P.SU.az * 180 / Math.PI).toFixed(1) };

  if (Q.get('snimak')) { ulaz.hidden = true; document.body.classList.remove('ceka'); }
  if (Q.get('snimak')) { if (Q.get('q')) upit = true; aktivan = !!Q.get('teza'); if (aktivan) mirno = 5; }
  kamera(); vid = udeoHrama(H.x, H.y + oko, H.z); vidMesto = { x: H.x, y: H.y, z: H.z }; osveziVrh(); osveziTraku(); if (upit) osveziKartu();
  requestAnimationFrame(sad => { proslo = sad; const tK = performance.now(); korak(sad); const prviKadar = Math.round(performance.now() - tK);
    U.spremno();
    R.ucitavanje = { list_ms: Math.round(U.t0), ...U.faze, slaganje_ms: Math.round(tSlozen - tPrizor), ...priprema, prvi_kadar_ms: prviKadar, programa: P.renderer.info.programs.length, kreni_pre_spremnog: U.kreni };
    if (U.kreni && !Q.get('snimak')) pocni();
    // snimak za dokaz čeka finu mrežu 3D snimka, inače bi kadar ostao na gruboj
    const finaSkena = P.sken && m === 2 && Q.get('snimak') ? Promise.race([P.sken.trazi(), new Promise(r => setTimeout(r, 40000))]).then(() => new Promise(r => setTimeout(r, 500))) : Promise.resolve();
    finaSkena.then(() => setTimeout(() => { R.kadrova = kadrova; R.ms_po_kadru = kadrova ? +(zbirMs / kadrova).toFixed(2) : null; R.stanje = window.__HOD.stanje(); document.title = 'GOTOVO'; }, Q.get('teza') ? 2600 : 600)); });
}

pokreni().catch(e => { R.greske.push(String(e && e.stack || e)); U.faza('greska'); document.title = 'GRESKA: ' + (e && e.message || e); });
