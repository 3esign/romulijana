// Romulijana · Studio — sloj nad lokalnim atlasom (24.12.2026).
// Isti svet i isti jezik nivoa A/B/C kao atlas: studio ne pravi drugu scenu, nego u atlasovu scenu unosi
//   1) Palatu I iz osnove sa crteža (privatna podloga) i peristil F iz popisa visina (drugi-prolaz/stanja),
//   2) čitanja: neslaganja izvora, otvorene mere i ispravke modela, svako sa dokazom na strani,
//   3) sočiva opažaja (zona praga, pogled sa praga, put oko prepreke) iz istog modela,
//   4) stranu izvora na redu sidra i vođeno izlaganje.
// Jedan model mesta: geometriju i račun daje drugi-prolaz/stanja/stanja-model.mjs, ovde se samo crta.
import * as M from './model/stanja-model.mjs';
import * as HR from './model/hram-racun.mjs';   // Veliki hram: isti račun vidljivosti kao ogled „korak u stranu“
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const A = window.__atlas;
if (!A || !A.THREE || !A.nodeGroups) throw new Error('Studio: atlas nije spreman (nema window.__atlas kuke)');
const THREE = A.THREE, DATA = A.DATA;
const $ = (s, r = document) => r.querySelector(s);
const el = (tag, attrs = {}, html = '') => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); if (html) e.innerHTML = html; return e; };
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const br = (n, d = 2) => Number(n).toLocaleString(JEZIK.en ? 'en-GB' : 'sr-Latn', { minimumFractionDigits: 0, maximumFractionDigits: d });
// Jezik sloja studija: srpski je merodavan, engleski je prevod studija; navodi (sidra) ostaju na jeziku izvora.
const JEZIK = { en: false };
const L = (sr, en) => JEZIK.en ? en : sr;
const json = async u => { const r = await fetch(u, { cache: 'no-store' }); if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); };

const h0 = new URLSearchParams((location.hash || '').replace(/^#/, ''));   // pre prvog await-a: atlas kasnije prepisuje hash
try { JEZIK.en = h0.get('jezik') ? h0.get('jezik') === 'en' : localStorage.getItem('romulijana-studio-jezik') === 'en'; } catch (e) { JEZIK.en = h0.get('jezik') === 'en'; }
// rečnik: nazivi iz modela i podloga (vrste delova, nivoi, pragovi, stajališta, ciljevi)
const RECI = { plinta: 'plinth', baza: 'base', stablo: 'shaft', kapitel: 'capital', greda: 'beam', zid: 'wall', krov: 'roof', sud: 'basin', pluteus: 'screen wall',
  'D/F zapad': 'D/F west', 'D/F istok': 'D/F east', 'F/G prag': 'F/G threshold', tlo: 'ground', podijum: 'podium', 'stepenište': 'stairs', telo: 'body', mensa: 'mensa', jezgro: 'core',
  'car na pronaosu (OB-K037)': 'emperor on the pronaos (OB-K037)',
  'kamenorezac kod bočne ivice trema (OB-K039)': 'stonecutter at the side edge of the portico (OB-K039)',
  'kamenorezac na tlu uz severno krilo (čitanje preseka G06, OB-ST001)': 'stonecutter on the ground by the north wing (section reading G06, OB-ST001)',
  'kamenorezac na tlu uz podijum, dalje na zapadu': 'stonecutter on the ground by the podium, further west',
  'kamenorezac u predvorju ispred stepeništa, van ose': 'stonecutter in the forecourt before the stairs, off axis',
  'levo (gledano ka žrtveniku)': 'to the left (facing the altar)', 'desno (gledano ka žrtveniku)': 'to the right (facing the altar)' };
const R_ = x => JEZIK.en ? (RECI[x] || String(x).replace('analogija sa', 'analogy with').replace('položaj i prečnik', 'position and diameter').replace('mera', 'dimension').replace('položaj', 'position')) : x;
const TEORIJA_EN = {
  T01: ['threshold as a zone', 'Benjamin speaks of modern experience and of a German word. It does not follow what a visitor in 311 experienced at the threshold.'],
  T03: ['trace and aura', 'A pair of concepts, not a classification of evidence. The level of knowledge is still assigned by the evidence matrix.'],
  T05: ['constellation', 'The same fragment says that dialectical images are encountered in language. Montage in the model is an analogy.'],
  T09: ['a hard path is longer', 'De-severance is not a measure. The length of the path around an obstacle is our translation; the height of the steps at the transitions is given nowhere.'],
  T17: ['architecture as the shaping of space', 'Only the portico has a height from the source (3.4–3.6 m). Walls and roof are handles.'],
  T18: ['isovist', 'Geometric visibility is not perception. Occlusion depends on the shaft diameter at eye level, which here is a symbol from the drawing.'] };
const S = await json('./podaci/studio.json');
const JAVNO = !!S.javno;   // javna verzija (GitHub Pages): bez teksta korpusa; podloge samo ako ih paket nosi (S.podloga, baza/prava-podloga.json)
const PODLOGA = JAVNO ? (S.podloga || null) : '../drugi-prolaz/privatno/';
const priv = f => PODLOGA ? json(PODLOGA + f).catch(() => null) : Promise.resolve(null);
const [P, V, TEORIJA] = await Promise.all([
  priv('palata-i.json'),      // privatna podloga: može da nedostaje u paketu
  json('./model/visine.json').catch(() => null),
  json('./model/teorija.json').catch(() => ({}))
]);
const IMA_PALATU = !!(P && V);
const [HP, HF, HPOL] = await Promise.all([   // privatne podloge hrama (osnova, polje 27 varijanti, položaj u svetu)
  priv('hram.json'),
  priv('hram-polje.json'),
  priv('hram-polozaj.json')
]);
const IMA_HRAM = !!(HP && HF && HPOL);

const ST = {
  poglavlje: 'lokalitet', stanje: 'hipoteza', socivo: 'pogled', prag: 'D/F zapad',
  r: { ...M.OSNOVNO, ostatak: 0.5 },   // ručice: gde izvor ćuti
  h: { stanje: 'izvedeno', v: { ...HR.OSNOVNA }, cilj: 'telo', st: 2, poza: null, korak: null },   // Veliki hram
  citanje: null, korak: -1, izlaganje: false
};

/* ───────────── prevod podloge Palate I u metre modela ───────────── */
const F0 = S.palata.fontana_xz, UG = S.palata.ugao_rad;
const EX = [Math.cos(UG), Math.sin(UG)], EY = [Math.sin(UG), -Math.cos(UG)];
const uSvet = (X, Y) => [F0[0] + X * EX[0] + Y * EY[0], F0[1] + X * EX[1] + Y * EY[1]];
const tlo = (x, z) => Math.max(0, A.sampleDemHeight(x, z));
const PODY = 0.32;   // ploča platoa utvrđenja u atlasu je debela 0,30 m; pod palate stoji na njoj

/* ───────────── 1. Palata I u svetu atlasa ───────────── */
const tusMat = new THREE.MeshStandardMaterial({ color: 0x4a443c, roughness: 0.92, metalness: 0, clippingPlanes: [A.clipPlane] });
const moji = [];                 // sve što je studio dodao u grupe čvorova (da se može ponovo izgraditi)
let okvirG = null;               // sloj sočiva u koordinatama podloge
function skloni(o) {
  if (o.parent) o.parent.remove(o);
  const i = A.pickableMeshes.indexOf(o); if (i >= 0) A.pickableMeshes.splice(i, 1);
  if (o.geometry) o.geometry.dispose();
}
function ocistiCvor(id) {        // skida šematske mase atlasa (kutije, 22 stuba) da ne stoje dva modela istog mesta
  const g = A.nodeGroups.get(id); if (!g) return;
  for (const c of [...g.group.children]) if (!(c.isLine && c.userData.level === 'P' && !c.isLineSegments)) skloni(c);
}
function uGrupu(id, o, level, extra = {}) {
  const e = A.nodeGroups.get(id), t = e.node.topo;
  o.position.set(F0[0] - t.x, PODY, F0[1] - t.z); o.rotation.y = -UG;
  o.userData = { nodeId: id, level, ...extra };
  e.group.add(o); moji.push(o);
  if (o.isMesh) A.pickableMeshes.push(o);
  return o;
}
const kutija = (X, Y, dx, dy, z0, h) => { const g = new THREE.BoxGeometry(dx, h, dy); g.translate(X, z0 + h / 2, -Y); return g; };

function gradiPalatu() {
  if (!IMA_PALATU) return;
  for (const o of moji.splice(0)) skloni(o);
  for (const id of ['L.P.PE', 'L.P.AU', 'L.P.1']) ocistiCvor(id);
  const r = ST.r, O = M.okvir(P), E = M.elementi(P, V, r);

  // zidovi: otisak sa crteža (A), ostatak po analogiji sa dvoranom A (B), visina zida kao ručica (C)
  const kome = (cx, cy) => (cy > O.zy1 + 0.9 && Math.abs(cx) < 9.5) ? 'L.P.AU'
    : (cx > O.zx0 - 1.3 && cx < O.zx1 + 1.3 && cy > O.zy0 - 1.3 && cy < O.zy1 + 1.3) ? 'L.P.PE' : 'L.P.1';
  const sl = { 'L.P.1': { A: [], B: [], C: [], K: [] }, 'L.P.PE': { A: [], B: [], C: [], K: [] }, 'L.P.AU': { A: [], B: [], C: [], K: [] } };
  const OTISAK = 0.12, ost = Math.max(OTISAK, r.ostatak || 0);
  for (const f of P.fragmenti) for (const [x, y, w, h] of f.r) {
    const cx = x + w / 2, cy = y + h / 2, s = sl[kome(cx, cy)];
    s.A.push(kutija(cx, cy, w, h, 0, OTISAK));
    if (ost > OTISAK) s.B.push(kutija(cx, cy, w, h, OTISAK, ost - OTISAK));
    if (r.zid > ost) s.C.push(kutija(cx, cy, w, h, ost, r.zid - ost));
    s.K.push(kutija(cx, cy, w, h, 0, 2.2));
  }
  const nevidljiv = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  tusMat.color.setHex(document.body.classList.contains('noc') ? 0xd7dde4 : 0x4a443c);
  for (const [id, s] of Object.entries(sl)) {
    if (!s.A.length) continue;
    const mA = uGrupu(id, new THREE.Mesh(mergeGeometries(s.A), tusMat), 'A', { customMat: true }); mA.receiveShadow = true;
    if (s.B.length) { const m = uGrupu(id, new THREE.Mesh(mergeGeometries(s.B), A.mat.B), 'B'); m.castShadow = true; }
    if (s.C.length) uGrupu(id, new THREE.Mesh(mergeGeometries(s.C), A.mat.C), 'C');
    uGrupu(id, new THREE.Mesh(mergeGeometries(s.K), nevidljiv), 'A', { customMat: true, sudar: true });   // telo u šetnji ne prolazi kroz zid
    for (const k of ['A', 'B', 'C', 'K']) s[k].forEach(g => g.dispose());
  }

  // peristil F: svaki element iz popisa visina; nivo znanja L1 → A, L3 → B, L5 → C
  const nivo = e => e.vrsta === 'plinta' ? 'A' : e.nivo === 'L5' ? 'C' : 'B';
  const pe = A.nodeGroups.get('L.P.PE'), t = pe.node.topo;
  const lok = (X, Y) => { const [wx, wz] = uSvet(X, Y); return [wx - t.x, wz - t.z]; };
  const dodaj = (geo, lvl, y, X, Y, rot = -UG) => { const [lx, lz] = lok(X, Y); const o = A.addMeshWithEdges(pe.group, geo, lvl, 'L.P.PE', y + PODY, lx, lz, rot); moji.push(o.mesh, o.lines); };
  for (const e of E) {
    if (e.vrsta === 'zid') continue;
    const [z0, h] = e.h;
    if (e.oblik === 'kosina') {
      const p = e.t.map(([x, y, z]) => [x, z, -y]), pos = new Float32Array([...p[0], ...p[1], ...p[2], ...p[0], ...p[2], ...p[3], ...p[2], ...p[1], ...p[0], ...p[3], ...p[2], ...p[0]]);
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.computeVertexNormals();
      const o = A.addMeshWithEdges(pe.group, g, 'C', 'L.P.PE', PODY, F0[0] - t.x, F0[1] - t.z, -UG); moji.push(o.mesh, o.lines);
    } else if (e.vrsta === 'sud') {
      dodaj(new THREE.CylinderGeometry(e.rad, e.rad, 0.05, 28), 'A', 0.025, e.x, e.y);
      dodaj(new THREE.CylinderGeometry(e.rad, e.rad * 0.92, 0.55, 28), 'C', 0.05 + 0.275, e.x, e.y);
    } else if (h > 0.001) {
      const geo = e.oblik === 'valjak' ? new THREE.CylinderGeometry(e.rad, e.rad, h, 18) : new THREE.BoxGeometry(e.dx, h, e.dy);
      dodaj(geo, nivo(e), z0 + h / 2, e.x, e.y);
    }
  }
  // sudari u šetnji: stubovi (prečnik simbola sa crteža), kameni sud i zid među stubovima; nevidljivo, samo za telo
  const sud = [];
  for (const [x, y, rs] of Object.values(P.stubovi)) { const g = new THREE.CylinderGeometry(rs, rs, 2.2, 10); g.translate(x, 1.1, -y); sud.push(g); }
  { const [fx, fy, fr] = P.fontana, g = new THREE.CylinderGeometry(fr, fr, 1.4, 16); g.translate(fx, 0.7, -fy); sud.push(g); }
  if (r.pluteus > 0) for (const e of E) if (e.vrsta === 'pluteus') sud.push(kutija(e.x, e.y, e.dx, e.dy, 0, Math.max(1.5, r.pluteus)));
  uGrupu('L.P.PE', new THREE.Mesh(mergeGeometries(sud.map(g => g.index ? g.toNonIndexed() : g)), nevidljiv), 'A', { customMat: true, sudar: true });
  A.applySceneState();
  crtajSocivo();
}

/* ───────────── 2. Sočiva opažaja (iz istog modela; geometrijska vidljivost nije opažanje) ───────────── */
const CRV = 0xb3261e;
function crtajSocivo() {
  if (okvirG) { okvirG.traverse(o => o.geometry && o.geometry.dispose()); A.scene.remove(okvirG); okvirG = null; }
  ST.racun = null;
  if (!IMA_PALATU || ST.poglavlje !== 'palata' || ST.stanje !== 'dozivljaj') { A.requestRender(); return; }
  okvirG = new THREE.Group(); okvirG.position.set(F0[0], tlo(F0[0], F0[1]) + PODY + 0.14, F0[1]); okvirG.rotation.y = -UG; A.scene.add(okvirG);
  const pun = new THREE.MeshBasicMaterial({ color: CRV, transparent: true, opacity: 0.26, depthWrite: false, side: THREE.DoubleSide });
  const jak = new THREE.MeshBasicMaterial({ color: CRV });
  const siv = new THREE.MeshBasicMaterial({ color: 0x6b655c });
  const PR = M.pragovi(P), p = PR[ST.prag], G = PR['F/G prag'];
  const tacka = (X, Y, h, rad, mat) => { const m = new THREE.Mesh(new THREE.SphereGeometry(rad, 16, 12), mat); m.position.set(X, h, -Y); okvirG.add(m); };
  if (ST.socivo === 'pogled') {
    const I = M.izovista(P, ST.prag), I0 = M.izovista(P, ST.prag, false);
    const sh = new THREE.Shape(I.tacke.map(([x, y]) => new THREE.Vector2(x, y)));
    const g = new THREE.ShapeGeometry(sh); g.rotateX(-Math.PI / 2); okvirG.add(new THREE.Mesh(g, pun));
    // prag G: 33 odsečka otvora, crveno = vidi se sa praga, sivo = zaklonjeno
    [...I.pragG_delovi].forEach((c, i) => { const s = (i + 0.5) / 33 - 0.5, X = G.unutra[0] + G.d[0] * s * G.sirina, Y = G.unutra[1] + G.d[1] * s * G.sirina;
      const m = new THREE.Mesh(new THREE.BoxGeometry(G.sirina / 33 * 0.9, 1.9, 0.12), c === '1' ? jak : siv); m.position.set(X, 0.95, -Y); okvirG.add(m); });
    tacka(p.oko[0], p.oko[1], ST.r.oko, 0.16, jak);
    ST.racun = { vrsta: 'pogled', I, bez: I0.pragG_vidljivo };
  } else if (ST.socivo === 'put') {
    const R = M.put(P, ST.prag, true, ST.r.pluteus > 0);
    if (R.dostizno) for (let i = 1; i < R.linija.length; i++) {
      const a = R.linija[i - 1], b = R.linija[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const m = new THREE.Mesh(new THREE.BoxGeometry(L, 0.06, 0.22), jak); m.position.set((a[0] + b[0]) / 2, 0.05, -(a[1] + b[1]) / 2); m.rotation.y = Math.atan2(b[1] - a[1], b[0] - a[0]); okvirG.add(m);
      tacka(a[0], a[1], 0.08, 0.2, jak);
    }
    ST.racun = { vrsta: 'put', R };
  } else {
    const Z = M.zone(P, V);
    for (const z of Z) { const m = new THREE.Mesh(new THREE.BoxGeometry(z.dx, z.visina, z.dy), pun); m.position.set(z.x, z.visina / 2, -z.y); okvirG.add(m);
      const e = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color: CRV })); e.position.copy(m.position); okvirG.add(e); }
    ST.racun = { vrsta: 'zona', Z };
  }
  A.requestRender();
}

/* ───────────── 2b. Veliki hram u svetu atlasa ─────────────
   Osnova sa ključnog plana (privatna podloga), položaj krutim prevođenjem plana preko 20 kula (rms 0,09 m),
   tela i račun vidljivosti iz drugi-prolaz/hram/hram-racun.mjs: isti modul kao ogled, pa su brojevi isti. */
const HO = IMA_HRAM ? HPOL.ishodiste_xz : [0, 0], HU = IMA_HRAM ? HPOL.ugao_rad : 0;
const hSvet = (x, y) => [HO[0] + x * Math.cos(HU) + y * Math.sin(HU), HO[1] + x * Math.sin(HU) - y * Math.cos(HU)];
const H_POLJE = [-33, -23, 28.5, 23];   // tlo hrama: temeljna platforma i polje stajališta (x0, y0, x1, y1)
// pad tla ka istoku je varijanta; tlo hrama se diže toliko da mu najniža tačka leži na ploči platoa atlasa
const hDizanje = v => Math.max(0, -HR.tlo(HP, v, H_POLJE[0]), -HR.tlo(HP, v, H_POLJE[2]));
const hBaza = () => tlo(HO[0], HO[1]) + PODY + hDizanje(ST.h.v);
const hW = (x, y, z) => { const [wx, wz] = hSvet(x, y); return [wx, hBaza() + z, wz]; };
const tloMat = new THREE.MeshStandardMaterial({ color: 0xd8d0c0, roughness: 1, metalness: 0, clippingPlanes: [A.clipPlane] });
const platMat = new THREE.MeshStandardMaterial({ color: 0xb2a998, roughness: 0.95, metalness: 0, clippingPlanes: [A.clipPlane] });
const stereoMat = new THREE.MeshStandardMaterial({ color: 0x857b6e, roughness: 0.95, metalness: 0, clippingPlanes: [A.clipPlane] });
const hMoji = [];
let hOkvir = null;
const hKutija = ([x0, y0, z0, x1, y1, z1]) => { const g = new THREE.BoxGeometry(x1 - x0, z1 - z0, y1 - y0); g.translate((x0 + x1) / 2, (z0 + z1) / 2, -(y0 + y1) / 2); return g; };
function hDodaj(geo, level, ivice = true, extra = {}) {
  const e = A.nodeGroups.get('L.H.V'), t = e.node.topo, y = hBaza() - e.group.position.y;
  if (ivice && !extra.customMat) { const o = A.addMeshWithEdges(e.group, geo, level, 'L.H.V', y, HO[0] - t.x, HO[1] - t.z, -HU); hMoji.push(o.mesh, o.lines); Object.assign(o.mesh.userData, extra); return o.mesh; }
  const m = new THREE.Mesh(geo, extra.mat || tusMat); m.position.set(HO[0] - t.x, y, HO[1] - t.z); m.rotation.y = -HU;
  m.userData = { nodeId: 'L.H.V', level, customMat: true, ...extra }; delete m.userData.mat;
  m.receiveShadow = true; e.group.add(m); hMoji.push(m); if (!extra.bezIzbora) A.pickableMeshes.push(m);
  return m;
}
function gradiHram() {
  if (!IMA_HRAM) return;
  for (const o of hMoji.splice(0)) skloni(o);
  ocistiCvor('L.H.V');
  const v = ST.h.v, H = HP;
  // tlo hrama (varijanta pada): gornja ploha prati HR.tlo, bočne strane silaze do ploče platoa
  { const [x0, y0, x1, y1] = H_POLJE, nx = 40, g = new THREE.BoxGeometry(x1 - x0, 1, y1 - y0, nx, 1, 1), p = g.attributes.position, d = hDizanje(v);
    g.translate((x0 + x1) / 2, 0.5, -(y0 + y1) / 2);
    for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) > 0.5 ? HR.tlo(H, v, p.getX(i)) - 0.005 : -d - 0.02);
    g.computeVertexNormals();
    const noc = document.body.classList.contains('noc'); tloMat.color.setHex(noc ? 0x5d6168 : 0xd8d0c0); platMat.color.setHex(noc ? 0x7a8089 : 0xb2a998); stereoMat.color.setHex(noc ? 0xa7adb5 : 0x857b6e);
    A.WALK.tla = [hDodaj(g, 'A', false, { customMat: true, mat: tloMat, bezIzbora: true })]; }   // tlo hrama nije za izbor, ali se po njemu hoda
  // A: osnova sa ključnog plana (otisak 0,12 m nad tlom hrama): platforma, stereobat, stepenište sa linijama gazišta, cela, žrtvenik
  let ot = [];
  const otisak = ([x0, y0, x1, y1], od, h) => {   // ploča koja prati nagib tla hrama: dno od, vrh od + h nad tlom
    const nx = Math.max(1, Math.ceil((x1 - x0) / 2)), g = new THREE.BoxGeometry(x1 - x0, 1, y1 - y0, nx, 1, 1), p = g.attributes.position;
    g.translate((x0 + x1) / 2, 0.5, -(y0 + y1) / 2);
    for (let i = 0; i < p.count; i++) p.setY(i, HR.tlo(H, v, p.getX(i)) + (p.getY(i) > 0.5 ? od + h : od));
    g.computeVertexNormals(); ot.push(g);
  };
  const sloj = mat => { hDodaj(mergeGeometries(ot), 'A', false, { customMat: true, mat }); ot.forEach(g => g.dispose()); ot = []; };
  otisak(H.platforma_temelja, -0.05, 0.09); sloj(platMat);
  otisak(H.stereobat, -0.05, 0.17); for (const gx of H.gazista_x) otisak([gx - 0.06, H.stepenice[1], gx + 0.06, H.stepenice[3]], 0.16, 0.08); sloj(stereoMat);
  otisak(H.stepenice, -0.05, 0.21);
  { const [cx0, cy0, cx1, cy1] = H.cela, w = 0.9;   // cela: obris zida u osnovi, ne masa
    for (const b of [[cx0, cy0, cx1, cy0 + w], [cx0, cy1 - w, cx1, cy1], [cx0, cy0, cx0 + w, cy1], [cx1 - w, cy0, cx1, cy1]]) otisak(b, 0.12, 0.1); }
  for (const k of ['glavni', 'istok1', 'istok2']) otisak(H.zrtvenik[k], -0.05, 0.19);
  hDodaj(mergeGeometries(ot), 'A', false, { customMat: true, mat: tusMat }); ot.forEach(g => g.dispose());
  // B i C: tela računa (podijum 4,5 m i stepenište iz R04 su B; cela i žrtvenik su C), iste kutije kao u hram-racun.mjs
  const B = [], C = [];
  for (const k of HR.tela(H, v)) (k.ime === 'cela' || k.ime.startsWith('žrtvenik') || k.ime.startsWith('stepen ž') ? C : B).push(hKutija(k.b));
  for (const [t, n] of [[B, 'B'], [C, 'C']]) { const od = hMoji.length; hDodaj(mergeGeometries(t), n); for (const o of hMoji.slice(od)) if (o.isMesh) o.userData.hod = true; }   // na podijum se penje stepeništem, u stanju gde ono stoji
  B.forEach(g => g.dispose()); C.forEach(g => g.dispose());
  A.applySceneState();
  crtajHramSocivo();
}

/* Sočivo hrama (stanje Doživljaj): pojas iz polja 27 varijanti, stajališta i pravac pogleda iz istog računa */
const H_STANJA = {
  gradja:   { ime: 'Građa', ime_en: 'Evidence', lvl: { A: true, B: false, C: false }, opis: 'Samo ono što je na ključnom planu: temeljna platforma, stereobat, stepenište sa 15 linija gazišta, obris cele i blokovi žrtvenika.', opis_en: 'Only what is on the key plan: the foundation platform, the stereobate, the stairs with 15 tread lines, the outline of the cella and the blocks of the altar.' },
  izvedeno: { ime: 'Izvor', ime_en: 'Source', lvl: { A: true, B: true, C: false }, opis: 'Dodato je ono što daje tekst iskopavača: stereobat visok 4,5 m i stepenište do njega u 15 visina. Žrtvenik stoji 9 m ispred ulaza, ali mu visina nije data.', opis_en: 'Added is what the excavators’ text gives: a stereobate 4.5 m high and the stairs up to it in 15 risers. The altar stands 9 m in front of the entrance, but its height is not given.' },
  hipoteza: { ime: 'Hipoteza', ime_en: 'Hypothesis', lvl: { A: true, B: true, C: true }, opis: 'Dodato je ono o čemu izvor ćuti: cela do 10 m, visina žrtvenika i pad tla ka istoku. To su varijante; stubovi peripterosa nisu modelovani.', opis_en: 'Added is what the source is silent about: the cella up to 10 m, the height of the altar and the fall of the ground to the east. These are variants; the columns of the peripteros are not modelled.' },
  dozivljaj: { ime: 'Korak u stranu', ime_en: 'Step aside', lvl: { A: true, B: true, C: true }, opis: 'Da li se žrtvenik vidi sa mesta posmatrača i koliki bočni korak ga otkriva. Šrafura je pojas: tačke tla i podijuma gde ishod zavisi od pretpostavki.', opis_en: 'Whether the altar is visible from the observer’s position and how large a sideways step reveals it. The hatching is the band: points on the ground and podium where the outcome depends on the assumptions.' }
};
function hCiljCentar(v = ST.h.v) { const C = HR.ciljevi(HP, v)[ST.h.cilj]; return C.reduce((a, p) => [a[0] + p[0] / C.length, a[1] + p[1] / C.length, a[2] + p[2] / C.length], [0, 0, 0]); }
function crtajHramSocivo() {
  if (hOkvir) { hOkvir.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material.map) o.material.map.dispose(); }); A.scene.remove(hOkvir); hOkvir = null; }
  ST.h.racun = null;
  if (!IMA_HRAM || ST.poglavlje !== 'hram' || ST.h.stanje !== 'dozivljaj') { A.requestRender(); return; }
  const v = ST.h.v, cilj = ST.h.cilj, F = HF;
  hOkvir = new THREE.Group(); hOkvir.position.set(HO[0], hBaza(), HO[1]); hOkvir.rotation.y = -HU; A.scene.add(hOkvir);
  // pojas: ista klasifikacija kao ogled (sve 27 varijanti): × nikad vidljiv, / zavisi od pretpostavki, prazno uvek vidljiv
  const kor = F.korak, xs = F.tacke.map(t => t.x), ys = F.tacke.map(t => t.y);
  const X0 = Math.min(...xs) - kor / 2, X1 = Math.max(...xs) + kor / 2, Y0 = Math.min(...ys) - kor / 2, Y1 = Math.max(...ys) + kor / 2, px = 8;
  const pojas = {};
  for (const nivo of ['tlo', 'podijum']) {
    const c = document.createElement('canvas'); c.width = Math.round((X1 - X0) / kor) * px; c.height = Math.round((Y1 - Y0) / kor) * px;
    const gx = c.getContext('2d'); gx.lineWidth = 1.3;
    for (const t of F.tacke) {
      if (t.nivo !== nivo) continue;
      const i = Math.round((t.x - X0) / kor - 0.5) * px, j = Math.round((Y1 - t.y) / kor - 0.5) * px, n = t[cilj];
      if (n === 0) { gx.fillStyle = 'rgba(42,41,38,.18)'; gx.fillRect(i, j, px, px); gx.strokeStyle = 'rgba(42,41,38,.75)'; gx.beginPath(); gx.moveTo(i, j + px); gx.lineTo(i + px, j); gx.moveTo(i, j); gx.lineTo(i + px, j + px); gx.stroke(); }
      else if (n < F.varijanti) { gx.strokeStyle = 'rgba(179,38,30,.9)'; gx.beginPath(); gx.moveTo(i, j + px); gx.lineTo(i + px, j); gx.stroke(); }
    }
    pojas[nivo] = { nikad: F.tacke.filter(t => t.nivo === nivo && t[cilj] === 0).length, zavisi: F.tacke.filter(t => t.nivo === nivo && t[cilj] > 0 && t[cilj] < F.varijanti).length };
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.magFilter = THREE.NearestFilter;
    const geo = new THREE.PlaneGeometry(X1 - X0, Y1 - Y0, nivo === 'tlo' ? 50 : 1, 1); geo.rotateX(-Math.PI / 2); geo.translate((X0 + X1) / 2, 0, -(Y0 + Y1) / 2);
    const pp = geo.attributes.position; for (let i = 0; i < pp.count; i++) pp.setY(i, nivo === 'tlo' ? HR.tlo(HP, v, pp.getX(i)) + 0.04 : HR.PODIJUM + 0.04);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); m.renderOrder = 3; hOkvir.add(m);
  }
  const jak = new THREE.MeshBasicMaterial({ color: CRV }), siv = new THREE.MeshBasicMaterial({ color: 0x3a3631 });
  // stajališta iz matrice: stub do visine oka; izabrano crveno
  Object.values(F.stajalista).forEach((s, i) => {
    const p = HR.pod(HP, v, s.tacka[0], s.tacka[1]); if (!p || i === ST.h.st) return;
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, v.oko, 12), siv); m.position.set(s.tacka[0], p.z + v.oko / 2, -s.tacka[1]); hOkvir.add(m);
  });
  // posmatrač i pravac ka središtu cilja: puna crvena linija ako se deo cilja vidi, isprekidana ako je zaklonjen
  const poza = ST.h.poza || F.stajalista[Object.keys(F.stajalista)[ST.h.st]].tacka, p0 = HR.pod(HP, v, poza[0], poza[1]);
  if (p0) {
    const r = HR.procena(HP, v, poza[0], poza[1]), sve = HR.sveVarijante().map(w => HR.procena(HP, w, poza[0], poza[1])).filter(Boolean), c = hCiljCentar();
    const vid = r && r[cilj] > 0, oko = [poza[0], p0.z + v.oko, -poza[1]];
    const sf = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), jak); sf.position.set(...oko); hOkvir.add(sf);
    const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...oko), new THREE.Vector3(c[0], c[2], -c[1])]);
    const lin = new THREE.Line(geo, vid ? new THREE.LineBasicMaterial({ color: CRV }) : new THREE.LineDashedMaterial({ color: 0x1b1916, dashSize: 0.35, gapSize: 0.25 }));
    if (!vid) lin.computeLineDistances(); hOkvir.add(lin);
    ST.h.racun = { poza, nivo: p0.nivo, r, varijanti: sve.length, vidljivo_u: sve.filter(q => q[cilj] > 0).length, pojas };
  }
  A.requestRender();
}
function nadHramom() { vratiKadar(); const [x, z] = hSvet(-6, 0), [kx, kz] = hSvet(34, -46), y = tlo(x, z); A.flyTo([kx, y + 42, kz], [x, y + 3, z]); }
function hOci(poza) {   // kamera u visini oka na stajalištu, pogled ka središtu cilja
  const p = HR.pod(HP, ST.h.v, poza[0], poza[1]); if (!p) return;
  const c = hCiljCentar(); A.kadarOci(hW(poza[0], poza[1], p.z + ST.h.v.oko), hW(c[0], c[1], c[2]), 62);
}
function hRame(poza) {   // preko ramena: 14 m iza posmatrača i 9 m iznad, pogled ka žrtveniku; vide se posmatrač, zaklon i pravac
  vratiKadar(); const p = HR.pod(HP, ST.h.v, poza[0], poza[1]); if (!p) return;
  const c = hCiljCentar(), dx = c[0] - poza[0], dy = c[1] - poza[1], L = Math.hypot(dx, dy) || 1;
  A.flyTo(hW(poza[0] - dx / L * 14 + dy / L * 4, poza[1] - dy / L * 14 - dx / L * 4, p.z + 9), hW((poza[0] + c[0]) / 2, (poza[1] + c[1]) / 2, 1.2));
}
function naStajaliste(i, kako = 'oci') {
  ST.h.st = i; ST.h.poza = null; ST.h.korak = null; ST.h.kako = kako; crtajHramSocivo(); crtajPanel();
  const t = HF.stajalista[Object.keys(HF.stajalista)[i]].tacka;
  if (kako === 'oci') hOci(t); else if (kako === 'rame') hRame(t);
}
function korakUStranu() {
  const poza = ST.h.poza || HF.stajalista[Object.keys(HF.stajalista)[ST.h.st]].tacka;
  const r = HR.bocniPomak(HP, ST.h.v, poza[0], poza[1], ST.h.cilj);
  ST.h.korak = r;
  if (r.pomak > 0) { ST.h.poza = r.tacka; crtajHramSocivo(); if (ST.h.kako === 'rame') hRame(r.tacka); else hOci(r.tacka); }
  crtajPanel();
}

/* ───────────── 3. Oznake u prostoru za čitanja ───────────── */
const oznakeG = new THREE.Group(); A.scene.add(oznakeG);
function ocistiOznake() { for (const o of [...oznakeG.children]) { oznakeG.remove(o); if (o.material && o.material.map) o.material.map.dispose(); if (o.geometry) o.geometry.dispose(); } A.requestRender(); }
function natpis(tekst, x, y, z, boja = '#1b1916', pozadina = 'rgba(251,249,244,.94)', vel = 13) {
  const c = document.createElement('canvas'), k = c.getContext('2d'); k.font = '600 44px Segoe UI, system-ui, sans-serif';
  const w = Math.ceil(k.measureText(tekst).width) + 36; c.width = w; c.height = 64;
  k.font = '600 44px Segoe UI, system-ui, sans-serif'; k.fillStyle = pozadina; k.fillRect(0, 0, w, 64); k.strokeStyle = boja; k.lineWidth = 3; k.strokeRect(1.5, 1.5, w - 3, 61);
  k.fillStyle = boja; k.textBaseline = 'middle'; k.fillText(tekst, 18, 34);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, transparent: true, fog: false }));
  sp.scale.set(vel * w / 64, vel, 1); sp.position.set(x, y, z); sp.renderOrder = 50; oznakeG.add(sp); return sp;
}
function prikaziKule(samo12) {
  ocistiOznake();
  const k = A.cvorById.get('L.U.K'), hB = (k.topo.hB || 12) + (k.topo.hC || 0);
  for (const [ime, q] of Object.entries(k.geometrija.delovi)) {
    if (!q || !q.centar_xz) continue;
    const [x, z] = q.centar_xz, y = tlo(x, z), d12 = q.strana === 12, n = ime.replace(/\D+/g, '');
    if (samo12 && d12) {
      const prsten = new THREE.Mesh(new THREE.TorusGeometry(q.promer_m / 2 + 1.6, 1.1, 8, 12), new THREE.MeshBasicMaterial({ color: CRV, fog: false, depthTest: false }));
      prsten.renderOrder = 40; prsten.rotation.x = Math.PI / 2; prsten.position.set(x, y + hB + 0.6, z); oznakeG.add(prsten);
    }
    natpis(samo12 ? `${n} · ${q.strana}` : n, x, y + hB + 11, z, samo12 && d12 ? '#ffffff' : '#1b1916', samo12 && d12 ? '#8f2d26' : 'rgba(251,249,244,.96)', samo12 && d12 ? 15 : 12);
  }
  A.requestRender();
}
function prikaziF(sta) {
  ocistiOznake();
  const c = S.citanja.find(x => x.id === 'gradjevina-f').f, a = THREE.MathUtils.degToRad(c.ugao_x_deg), d = [Math.cos(a), Math.sin(a)], n = [-d[1], d[0]];
  const obris = (dim, boja, ime, pomak) => {
    const [W, L] = dim, pts = [[-W / 2, -L / 2], [W / 2, -L / 2], [W / 2, L / 2], [-W / 2, L / 2], [-W / 2, -L / 2]].map(([u, v]) => {
      const x = c.centar_xz[0] + u * d[0] + v * n[0], z = c.centar_xz[1] + u * d[1] + v * n[1]; return new THREE.Vector3(x, tlo(x, z) + 7.2, z); });
    for (let i = 0; i < 4; i++) { const p = pts[i], q = pts[i + 1], L2 = p.distanceTo(q), m = new THREE.Mesh(new THREE.BoxGeometry(L2, 0.5, 0.5), new THREE.MeshBasicMaterial({ color: boja }));
      m.position.copy(p).add(q).multiplyScalar(0.5); m.rotation.y = -Math.atan2(q.z - p.z, q.x - p.x); oznakeG.add(m); }
    natpis(ime, c.centar_xz[0], tlo(...c.centar_xz) + 12 + pomak, c.centar_xz[1], '#' + boja.toString(16).padStart(6, '0'), undefined, 7);
  };
  // širina je kraća strana (istok–zapad), dužina sever–jug
  obris([c.crtez_m[0], c.crtez_m[1]], 0x1b1916, `${L('crtež', 'drawing')} ${br(c.crtez_m[0], 1)} m`, sta === 'f-crtez' ? 6 : 0);
  obris([c.tekst_m[0], c.tekst_m[1]], CRV, `R04 ${br(c.tekst_m[0], 2)} m`, sta === 'f-tekst' ? 6 : 0);
  A.requestRender();
}

/* ───────────── 4. Stanja znanja: isti prekidači nivoa A/B/C kao u atlasu ───────────── */
const STANJA = {
  gradja:   { ime: 'Građa', ime_en: 'Evidence', lvl: { A: true, B: false, C: false }, opis: 'Samo ono što je nađeno na mestu i izmereno: otisak zidova sa crteža, plinte na stilobatu, položaj kamenog suda.', opis_en: 'Only what was found in place and measured: the wall footprint from the drawing, the plinths on the stylobate, the position of the stone basin.', t: 'T03' },
  izvedeno: { ime: 'Proračun', ime_en: 'Calculation', lvl: { A: true, B: true, C: false }, opis: 'Dodato je ono što su autori izračunali iz ulomaka: stabla, baze, kapiteli i greda do 3,58 m. Zidovi stoje do visine sačuvane u dvorani A.', opis_en: 'Added is what the authors calculated from fragments: shafts, bases, capitals and the beam up to 3.58 m. Walls stand to the height preserved in hall A.', t: 'T17' },
  hipoteza: { ime: 'Hipoteza', ime_en: 'Hypothesis', lvl: { A: true, B: true, C: true }, opis: 'Dodato je ono o čemu izvor ćuti: visina zidova, krov trema, kapitel višeg para. To su ručice, ne nalazi.', opis_en: 'Added is what the source is silent about: wall height, portico roof, the capital of the taller pair. These are handles, not finds.', t: 'T05' },
  dozivljaj: { ime: 'Doživljaj', ime_en: 'Experience', lvl: { A: true, B: true, C: false }, opis: 'Račun iz modela: šta se sa praga vidi, kuda telo može i koliki je prag kao zona. To je geometrija iz ugla posmatrača, ne tuđe iskustvo.', opis_en: 'Computed from the model: what is visible from the threshold, where the body can go and how large the threshold is as a zone. It is geometry from the observer’s position, not someone else’s experience.', t: 'T18' }
};
function postaviNivoe(lvl) {
  Object.assign(A.STATE.levels, lvl);
  document.querySelectorAll('[data-lvl]').forEach(b => b.classList.toggle('active', !!A.STATE.levels[b.dataset.lvl]));
  A.applySceneState(); skVidljiv();
}
function postaviStanje(s) { ST.stanje = s; postaviNivoe(STANJA[s].lvl); crtajSocivo(); crtajPanel(); }
function postaviHStanje(s) { ST.h.stanje = s; postaviNivoe(H_STANJA[s].lvl); crtajHramSocivo(); crtajPanel(); }
function postaviFazu(f) { if (A.STATE.phase === f) return; const b = document.querySelector(`[data-phase="${f}"]`); if (b) b.click(); }
const SLOJ = { planovi: ['btn-planovi', 'showPlans'], geofiz: ['btn-geofiz', 'showGeofiz'], foto: ['btn-foto', 'showPhotos'] };
function sloj(ime, on) { const [id, k] = SLOJ[ime]; if (!!A.STATE[k] !== on) { const b = document.getElementById(id); if (b) b.click(); } }

/* ───────────── 5. Kamera ───────────── */
// pogled u visini oka (kapija, prag) menja ugao objektiva i granicu nagiba; svaki sledeći kadar ih vraća
function vratiKadar() { if (A.WALK.on) return; const c = A.perspCamera; A.controls.maxPolarAngle = Math.PI * 0.485; if (c.fov !== 42) { c.fov = 42; c.updateProjectionMatrix(); } }
function nadPalatom() { vratiKadar(); const [x, z] = uSvet(1, -2), [kx, kz] = uSvet(-21, -62), y = tlo(x, z); A.flyTo([kx, y + 50, kz], [x, y + 1.2, z]); }
function saPraga() {
  if (!IMA_PALATU) return;
  const PR = M.pragovi(P), p = PR[ST.prag], G = PR['F/G prag'];
  const [x, z] = uSvet(p.oko[0] - p.n[0] * 0.2, p.oko[1] - p.n[1] * 0.2), [tx, tz] = uSvet(G.c[0], G.c[1]), y = tlo(x, z);
  A.kadarOci([x, y + PODY + ST.r.oko, z], [tx, y + PODY + 1.5, tz], 68);
}
function hodaj() {
  if (!IMA_PALATU) return A.toggleWalk(true);
  const PR = M.pragovi(P), p = PR[ST.prag], G = PR['F/G prag'];
  const [x, z] = uSvet(p.oko[0], p.oko[1]), [tx, tz] = uSvet(G.c[0], G.c[1]);
  A.selectNode('L.P.PE', false);
  if (!A.WALK.on) A.toggleWalk(true);
  pomeriKadar();
  A.WALK.feet.set(x, tlo(x, z) + PODY, z); A.WALK.yaw = Math.atan2(-(tx - x), -(tz - z)); A.WALK.pitch = 0.02; A.WALK.eyeHeight = ST.r.oko; A.WALK.speed = 2.2; A.WALK.start = { feet: A.WALK.feet.clone(), yaw: A.WALK.yaw };
  A.requestRender();
}

/* ───────────── 6. Strana izvora na redu sidra ───────────── */
const modal = el('div', { id: 'st-strana', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Strana izvora / Source page' });
document.body.appendChild(modal);
function zatvoriStranu() { modal.classList.remove('otvoreno'); modal.innerHTML = ''; }
function razbijDugRed(x, sidro) {
  if (x.length < 420) return null;
  const sIdx = sidro ? x.indexOf(sidro) : -1;
  const sEnd = sIdx >= 0 ? sIdx + sidro.length : -1;
  const unutar = pos => sIdx >= 0 && pos > sIdx && pos < sEnd;
  // 1) pokušaj po numerisanim odeljcima (npr. "... 24 Galerium..." ili "[28] ...")
  const rezovi = [0];
  const secRe = /(?:^|(?<=[.!?;:]\s))(?:\[\d{1,3}\]|\d{1,2})\s+(?=[A-Z\u0370-\u03FF<])/g;
  let m, prevSec = 0;
  while ((m = secRe.exec(x))) {
    const pos = m.index;
    const num = Number((m[0].match(/\d+/) || [0])[0]);
    if (pos > 0 && !unutar(pos) && (num === prevSec + 1 || (prevSec === 0 && num <= 45) || pos - rezovi[rezovi.length - 1] >= 140)) {
      rezovi.push(pos);
      if (num > prevSec && num < prevSec + 5) prevSec = num;
    }
  }
  // 2) ako nema bar 3 odeljka, ili je neki pasus predug (>620 zn), preseci na granicama rečenica
  const sirovi = [];
  for (let i = 0; i < rezovi.length; i++) {
    const a = rezovi[i], b = i + 1 < rezovi.length ? rezovi[i + 1] : x.length;
    sirovi.push([a, b]);
  }
  const pasusi = [];
  for (const [a, b] of sirovi) {
    if (b - a <= 620) { pasusi.push([a, b]); continue; }
    let cur = a;
    while (b - cur > 520) {
      const slice = x.slice(cur, Math.min(b, cur + 580));
      let cut = -1;
      for (const sm of slice.matchAll(/[.!?]\s+(?=[A-Z\u0370-\u03FF\[]|\d)/g)) {
        const p = cur + sm.index + 2;
        if (p - cur >= 220 && !unutar(p)) cut = p;
      }
      if (cut < 0) break;
      pasusi.push([cur, cut]);
      cur = cut;
    }
    pasusi.push([cur, b]);
  }
  if (pasusi.length < 2) return null;
  return pasusi.map(([a, b]) => x.slice(a, b).trim()).filter(Boolean);
}
async function otvoriStranu(d) {
  const iz = A.izvorById.get(d.izvor) || {}, sidro = d.sidro || '';
  modal.innerHTML = `<div class="st-list"><header><div><div class="st-mono">${esc(d.izvor)} · ${L('str.', 'p.')} ${esc(d.strana)}${d.stampana ? ' / ' + L('št.', 'printed') + ' ' + esc(d.stampana) : ''} · ${L('red', 'line')} ${esc(d.red)}</div>
    <h2>${esc(iz.naslov || d.izvor)}</h2><div class="st-ko">${esc(iz.autori || '')}${iz.godina ? ' · ' + iz.godina : ''}</div></div>
    <button class="btn" id="st-strana-x">${L('Zatvori (Esc)', 'Close (Esc)')}</button></header>
    <div class="st-sidro">${L('Sidro', 'Anchor')}: „${esc(sidro)}“</div><div class="st-tekst" id="st-tekst">${L('Čitam stranu…', 'Reading the page…')}</div>
    <footer class="st-mono">${esc(d.fajl)} · ${L('izvedeni tekst strane, lokalna kopija korpusa. Pre citiranja proveriti štampanu stranu.', 'text extracted from the page, local copy of the corpus; the quotation stays in the source language. Check the printed page before citing.')}</footer></div>`;
  modal.classList.add('otvoreno');
  $('#st-strana-x').onclick = zatvoriStranu;
  const tk = $('#st-tekst');
  try {
    if (JAVNO) throw new Error(JEZIK.en ? 'public version' : 'javna verzija');
    const r = await fetch('../' + d.fajl, { cache: 'no-store' }); if (!r.ok) throw new Error(String(r.status));
    const redovi = (await r.text()).split(/\r?\n/), n = Number(d.red) || 0;
    tk.innerHTML = redovi.map((x, i) => {
      const pogodak = i + 1 === n;
      const pasusi = razbijDugRed(x, pogodak ? sidro : '');
      if (pasusi) {
        const inner = pasusi.map(p => {
          const ima = pogodak && sidro && p.includes(sidro);
          const ph = ima ? esc(p).replace(esc(sidro), `<mark id="st-mark">${esc(sidro)}</mark>`) : esc(p);
          return `<div class="st-pasus${ima ? ' pogodak' : ''}"${ima ? ' id="st-pogodak"' : ''}>${ph}</div>`;
        }).join('');
        return `<div class="st-red st-dug${pogodak ? ' pogodak' : ''}"${pogodak && !inner.includes('id="st-pogodak"') ? ' id="st-pogodak"' : ''}><span class="st-br">${i + 1}</span><div class="st-pasusi">${inner}</div></div>`;
      }
      let h = esc(x);
      if (pogodak && sidro && x.includes(sidro)) h = esc(x).replace(esc(sidro), `<mark id="st-mark">${esc(sidro)}</mark>`);
      return `<div class="st-red${pogodak ? ' pogodak' : ''}" ${pogodak ? 'id="st-pogodak"' : ''}><span class="st-br">${i + 1}</span><span>${h || '&nbsp;'}</span></div>`;
    }).join('');
    const pg = $('#st-mark') || $('#st-pogodak'); if (pg) pg.scrollIntoView({ block: 'center' });
    modal.dataset.nadjeno = pg && sidro && redovi[n - 1] && redovi[n - 1].includes(sidro) ? 'da' : 'red';
  } catch (e) {
    tk.innerHTML = `<p>${L('Tekst ove strane nije u ovom paketu', 'The text of this page is not in this package')} (${esc(e.message)}). ${L('Korpus je privatan i ne ide u javni paket; sidro i SHA-256 ostaju u dosijeu.', 'The corpus is private and is not part of the public package; the anchor and SHA-256 stay in the record.')}</p>`;
    modal.dataset.nadjeno = 'ne';
  }
}
document.addEventListener('click', e => {
  const b = e.target.closest('.ev-open'); if (!b) return;
  e.preventDefault(); otvoriStranu({ ...b.dataset, sidro: decodeURIComponent(b.dataset.sidro || '') });
});
modal.addEventListener('click', e => { if (e.target === modal) zatvoriStranu(); });

/* ───────────── 7. Interfejs ───────────── */
const bar = el('div', { id: 'st-bar', role: 'toolbar', 'aria-label': 'Studio' });
const B = S.brojevi;
function crtajBar() {
  const sazeto = document.body.classList.contains('st-sazeto');
  bar.innerHTML = `<span class="st-brand">ROMVLIANA <i>·</i> STUDIO</span>
  <button class="btn" data-pogl="lokalitet">${L('Lokalitet', 'Site')}</button>
  <button class="btn" data-pogl="palata">${L('Palata I', 'Palace I')}</button>
  <button class="btn" data-pogl="hram">${L('Veliki hram', 'Large temple')}</button>
  <button class="btn" data-pogl="citanja">${L('Čitanja', 'Readings')} (${S.citanja.length})</button>
  <button class="btn" data-pogl="otvoreno">${L('Otvoreno', 'Open')} (${B.otvorenih})</button>
  <button class="btn st-izl-btn" id="st-izl-start">${L('Izlaganje ▸', 'Presentation ▸')}</button>
  <span class="st-broj">${B.tvrdnji} ${L('tvrdnji', 'claims')} · ${B.dokaza} ${L('dokaza', 'pieces of evidence')} · ${B.izvora} ${L('izvora', 'sources')}</span>
  <a class="btn st-v2" href="../v2/${JEZIK.en ? '?j=en' : ''}" title="${L('Nova verzija: hod u visini oka od istočne kapije do Velikog hrama i Palate I', 'New version: a walk at eye level from the east gate to the large temple and Palace I')}">${L('Hod · v2 ↗', 'Walk · v2 ↗')}</a>
  <a class="btn st-v2" href="../literatura/" title="${L('Sva literatura i izvori na jednom mestu: dela, stanje obrade i prava', 'All literature and sources in one place: works, processing state and rights')}">${L('Literatura ↗', 'Literature ↗')}</a>
  <a class="btn st-v2" href="../dokazi/${JEZIK.en ? '?j=en' : ''}" title="${L('Atlas dokaza: gde su zapisi o Velikom hramu i Palati I, karta odozgo i hram u 3D', 'Evidence atlas: where the records on the large temple and Palace I are, top view and temple in 3D')}">${L('Atlas dokaza ↗', 'Evidence atlas ↗')}</a>
  <button class="btn st-jezik" id="st-jezik" lang="${JEZIK.en ? 'sr' : 'en'}" title="${L('English: naslovi, koraci izlaganja i čitanja; navodi ostaju na jeziku izvora', 'Srpski: merodavan tekst studija')}">${JEZIK.en ? 'SR' : 'EN'}</button>
  <button class="btn" id="st-alati" aria-pressed="${!sazeto}" title="${L('Razmera, faze, nivoi, planovi, geofizika, šetnja i ostali alati atlasa', 'Scale, phases, levels, plans, geophysics, walk and the other atlas tools (in Serbian)')}">${L('Alati atlasa', 'Atlas tools')} ${sazeto ? '▾' : '▴'}</button>`;
  bar.querySelectorAll('[data-pogl]').forEach(b => { b.onclick = () => poglavlje(b.dataset.pogl); b.classList.toggle('active', b.dataset.pogl === ST.poglavlje); });
  $('#st-izl-start', bar).onclick = () => korak(0);
  $('#st-jezik', bar).onclick = () => postaviJezik(!JEZIK.en);
  $('#st-alati', bar).onclick = () => { document.body.classList.toggle('st-sazeto'); crtajBar(); mestoPanela(); };
}
function postaviJezik(en) {
  JEZIK.en = !!en; try { localStorage.setItem('romulijana-studio-jezik', en ? 'en' : 'sr'); } catch (e) { /* bez trajnog izbora */ }
  document.documentElement.lang = en ? 'en' : 'sr';
  crtajBar(); crtajPanel(); if (ST.izlaganje) crtajIzl(); if (modal.classList.contains('otvoreno')) zatvoriStranu(); oAtlasu();
}
document.body.classList.add('studio', 'st-sazeto');
crtajBar();
const hud = $('#hud-top'); hud.insertBefore(bar, hud.firstChild);
const panel = el('aside', { id: 'st-panel', 'aria-label': 'Studio panel' }); $('#stage').appendChild(panel);
const izl = el('div', { id: 'st-izl', 'aria-live': 'polite' }); $('#stage').appendChild(izl);
const mestoPanela = () => { const r = hud.getBoundingClientRect(), s = $('#stage').getBoundingClientRect(); panel.style.top = Math.round(r.bottom - s.top + 8) + 'px'; };
new ResizeObserver(mestoPanela).observe(hud); window.addEventListener('resize', () => { mestoPanela(); pomeriKadar(); });

{ const bt = $('#btn-theme'); if (bt) bt.addEventListener('click', () => setTimeout(() => { tusMat.color.setHex(document.body.classList.contains('noc') ? 0xd7dde4 : 0x4a443c); gradiHram(); A.requestRender(); }, 0)); }

const dokazHtml = d => `<div class="st-dokaz"><span class="st-mono">${esc(d.izvor)} · ${L('str.', 'p.')} ${esc(d.strana)}${d.stampana ? ' / ' + L('št.', 'printed') + ' ' + esc(d.stampana) : ''}</span>
  <span class="st-nav">„${esc(d.sidro)}“</span>
  <button type="button" class="ev-open" data-izvor="${esc(d.izvor)}" data-strana="${esc(d.strana)}" data-stampana="${esc(d.stampana || '')}" data-fajl="${esc(d.fajl)}" data-red="${esc(d.red)}" data-sidro="${encodeURIComponent(d.sidro)}">${L('strana ↗', 'page ↗')}</button></div>`;
const teorijaHtml = k => { const t = TEORIJA[k]; if (!t) return ''; const e = TEORIJA_EN[k] || [t.pojam, t.granica];
  return `<div class="st-h">${L('Teorija', 'Theory')} · ${esc(L(t.pojam, e[0]))}</div><blockquote>„${esc(t.navod)}“</blockquote><div class="st-ko">${esc(t.ko)}</div><p class="st-granica"><b>${L('Granica.', 'Limit.')}</b> ${esc(L(t.granica, e[1]))}</p>`; };
const izbor = (ime, k, vred, jed, opis) => `<label class="st-rucica"><span>${ime}<small>${opis}</small></span><select data-rucica="${k}">${vred.map(v => `<option value="${v}"${ST.r[k] === v ? ' selected' : ''}>${v === 0 && k !== 'krov' ? L('nema', 'none') : br(v) + ' ' + jed}</option>`).join('')}</select></label>`;
const prevodNapomena = () => JEZIK.en ? `<p class="st-granica st-prevod">English is a translation by the studio; the Serbian text of the database is authoritative. Quotations stay in the language of the source.</p>` : '';

function panelPalata() {
  if (!IMA_PALATU && JAVNO) return `<h2>${L('Palata I', 'Palace I')}</h2><p>${L('Javna verzija prikazuje Palatu I masama atlasa, po objavljenim planovima (R04 Plan XXXIV), sa nesigurnošću ±5 m.', 'The public version shows Palace I as the masses of the atlas, after the published plans (R04 Plan XXXIV), with an uncertainty of ±5 m.')}</p><p class="st-granica">${L('Zidovi iz premera crteža, peristil sa četiri stanja (Građa, Proračun, Hipoteza, Doživljaj) i pogled sa praga stoje u lokalnoj verziji studija. Javno izlaze kad nosilac crteža da pisanu saglasnost.', 'The walls surveyed from the drawing, the peristyle in four states (Evidence, Calculation, Hypothesis, Experience) and the view from the threshold are in the local version of the studio. They will be published once the holder of the drawing gives written consent.')}</p>`;
  if (!IMA_PALATU) return `<h2>${L('Palata I', 'Palace I')}</h2><p>${L('Privatna podloga Palate I (osnova sa crteža Zavoda) nije u ovom paketu, pa studio ovde prikazuje šematske mase atlasa.', 'The private base plan of Palace I (from the Institute drawing) is not in this package, so the studio shows the schematic masses of the atlas here.')}</p>`;
  const s = STANJA[ST.stanje], E = M.elementi(P, V, ST.r), po = M.posledice(P, V, ST.r), sz = M.sazetak(E, ST.stanje === 'gradja' ? 'gradja' : 'hipoteza');
  let h = `<h2>${L('Palata I · peristil F', 'Palace I · peristyle F')}</h2>
    <div class="st-seg" role="tablist">${Object.entries(STANJA).map(([k, v]) => `<button class="btn${k === ST.stanje ? ' active' : ''}" data-stanje="${k}">${L(v.ime, v.ime_en)}</button>`).join('')}</div>
    <p>${L(s.opis, s.opis_en)}</p>`;
  if (ST.stanje === 'dozivljaj') {
    h += `<div class="st-seg">${[['zona', L('Zona praga', 'Threshold zone')], ['pogled', L('Pogled', 'View')], ['put', L('Put', 'Path')]].map(([k, n]) => `<button class="btn${k === ST.socivo ? ' active' : ''}" data-socivo="${k}">${n}</button>`).join('')}</div>
      <div class="st-seg">${M.PRAGOVI.map(k => `<button class="btn${k === ST.prag ? ' active' : ''}" data-prag="${k}">${esc(R_(k))}</button>`).join('')}</div>`;
    const R = ST.racun, pr = esc(R_(ST.prag));
    if (R && R.vrsta === 'pogled') h += JEZIK.en
      ? `<ul class="st-nalaz"><li>From threshold <b>${pr}</b> the opening to hall G is <b>${Math.round(R.I.pragG_vidljivo * 100)} %</b> visible; without the columns ${Math.round(R.bez * 100)} %.</li>
      <li>Isovist ${br(R.I.povrsina, 1)} m², free depth in front of the body ${br(R.I.dubina)} m.</li><li>${R.I.stubova_u_pogledu.length} of 12 columns are in view.</li></ul>`
      : `<ul class="st-nalaz"><li>Sa praga <b>${pr}</b> otvor ka dvorani G vidi se <b>${Math.round(R.I.pragG_vidljivo * 100)} %</b>; bez stubova ${Math.round(R.bez * 100)} %.</li>
      <li>Izovista ${br(R.I.povrsina, 1)} m², slobodna dubina pred telom ${br(R.I.dubina)} m.</li><li>U pogledu je ${R.I.stubova_u_pogledu.length} od 12 stubova.</li></ul>`;
    if (R && R.vrsta === 'put') h += R.R.dostizno ? (JEZIK.en
      ? `<ul class="st-nalaz"><li>From threshold <b>${pr}</b> to threshold G the body walks <b>${br(R.R.put_m)} m</b>; the straight line is ${br(R.R.prava_m)} m (ratio ${br(R.R.odnos, 3)}).</li>
      <li>Turns: ${R.R.skretanja}. ${ST.r.pluteus > 0 ? 'The wall between the columns closes the courtyard; the path runs through the portico.' : 'The stone basin is an obstacle in the courtyard.'}</li></ul>`
      : `<ul class="st-nalaz"><li>Od praga <b>${pr}</b> do praga G telo ide <b>${br(R.R.put_m)} m</b>; prava linija je ${br(R.R.prava_m)} m (odnos ${br(R.R.odnos, 3)}).</li>
      <li>Skretanja: ${R.R.skretanja}. ${ST.r.pluteus > 0 ? 'Zid među stubovima zatvara dvorište, put ide kroz trem.' : 'Kameni sud je prepreka u dvorištu.'}</li></ul>`) : `<p>${L('Put nije nađen.', 'No path found.')}</p>`;
    if (R && R.vrsta === 'zona') h += `<table class="st-tab"><tr><th>${L('prag', 'threshold')}</th><th>${L('dubina', 'depth')}</th><th>${L('širina', 'width')}</th><th>${L('odnos', 'ratio')}</th></tr>${R.Z.map(z => `<tr><td>${esc(R_(z.ime))}</td><td>${br(z.dubina)} m</td><td>${br(z.sirina)} m</td><td>${br(z.odnos)}</td></tr>`).join('')}</table>
      <p class="st-granica">${L('Zona je od spoljnog lica zida do linije kolonade; visina joj je greda trema, 3,58 m.', 'The zone runs from the outer face of the wall to the colonnade line; its height is the portico beam, 3.58 m.')}</p>`;
    h += `<div class="st-akcije"><button class="btn" id="st-prag">${L('Stani na prag', 'Stand on the threshold')}</button><button class="btn" id="st-hod">${L('Hodaj odavde', 'Walk from here')}</button></div>`;
    h += teorijaHtml(ST.socivo === 'zona' ? 'T01' : ST.socivo === 'put' ? 'T09' : 'T18');
  } else {
    h += `<div class="st-h">${L('Šta stoji · po nivou znanja', 'What stands · by level of knowledge')}</div><table class="st-tab"><tr><th>${L('nivo', 'level')}</th><th>${L('delova', 'parts')}</th><th>${L('do visine', 'up to')}</th></tr>${Object.entries(sz.poNivou).map(([n, v]) => `<tr><td>${esc(R_(n))}<small>${Object.entries(v.vrste).map(([a, b2]) => b2 + ' ' + esc(R_(a))).join(', ')}</small></td><td>${v.delova}</td><td>${br(v.max)} m</td></tr>`).join('')}</table>`;
    h += JEZIK.en
      ? `<ul class="st-nalaz"><li>12 columns; lower column ${br(po.nizi_stub_raspon[0])}–${br(po.nizi_stub_raspon[1])} m, beam up to <b>${br(po.greda_vrh)} m</b>.</li>
      <li>Taller pair in front of hall G: ${br(po.visi_stub_vrh)} m, ${br(po.visi_iznad_grede)} m above the beam.</li>
      <li>Courtyard between the colonnade axes ${br(po.dvoriste[0])} × ${br(po.dvoriste[1])} m; porticoes ${br(po.trem_dubina.jug)} / ${br(po.trem_dubina.sever)} / ${br(po.trem_dubina.zapad)} / ${br(po.trem_dubina.istok)} m (S/N/W/E).</li></ul>`
      : `<ul class="st-nalaz"><li>12 stubova; niži stub ${br(po.nizi_stub_raspon[0])}–${br(po.nizi_stub_raspon[1])} m, greda do <b>${br(po.greda_vrh)} m</b>.</li>
      <li>Viši par pred dvoranom G: ${br(po.visi_stub_vrh)} m, ${br(po.visi_iznad_grede)} m iznad grede.</li>
      <li>Dvorište među osama kolonada ${br(po.dvoriste[0])} × ${br(po.dvoriste[1])} m; tremovi ${br(po.trem_dubina.jug)} / ${br(po.trem_dubina.sever)} / ${br(po.trem_dubina.zapad)} / ${br(po.trem_dubina.istok)} m (J/S/Z/I).</li></ul>`;
    h += `<div class="st-akcije"><button class="btn" id="st-odozgo">${L('Pogled odozgo', 'View from above')}</button><button class="btn" id="st-prag">${L('Stani na prag', 'Stand on the threshold')}</button><button class="btn" id="st-hod">${L('Hodaj', 'Walk')}</button></div>`;
    h += teorijaHtml(s.t);
  }
  h += `<div class="st-h">${L('Ručice · izvor ćuti', 'Handles · the source is silent')}</div>
    ${izbor(L('zidovi', 'walls'), 'zid', M.RUCICE.zid, 'm', L('visina nije objavljena', 'height not published'))}
    ${izbor(L('ostatak zida', 'remaining wall'), 'ostatak', M.RUCICE.ostatak, 'm', L('R06 za dvoranu A: 0,5–1,5 m', 'R06 for hall A: 0.5–1.5 m'))}
    ${izbor(L('nagib krova trema', 'portico roof pitch'), 'krov', M.RUCICE.krov, '°', L('bez izvora', 'no source'))}
    ${izbor(L('zid među stubovima', 'wall between the columns'), 'pluteus', M.RUCICE.pluteus, 'm', L('scenario; za F nema dokaza', 'scenario; no evidence for F'))}
    ${izbor(L('visina oka', 'eye height'), 'oko', M.RUCICE.oko, 'm', L('posmatrač', 'observer'))}
    <p class="st-granica">${L(`Osnova je sa crteža Zavoda (${JAVNO ? 'isti plan objavljen kao R04 Plan XXXIV; prava na crtež ostaju kod nosioca' : 'privatna podloga'}, položaj prema modelu ±5 m). Visine su iz R04 i R06, svaka sa stranom; gde ih nema, stoji ručica.`, `The plan comes from the Institute drawing (${JAVNO ? 'the same plan published as R04 Plan XXXIV; rights in the drawing remain with its holder' : 'private base'}, position relative to the model ±5 m). Heights come from R04 and R06, each with its page; where there are none, a handle stands in.`)}</p>
    ${prevodNapomena()}
    ${JAVNO ? '' : `<div class="st-akcije"><a class="btn" href="../drugi-prolaz/stanja.html" target="_blank" rel="noopener">${L('Ogled peristila ↗', 'Peristyle study ↗')}</a></div>`}`;
  return h;
}
function panelHram() {
  if (!IMA_HRAM && JAVNO) return `<h2>${L('Veliki hram', 'Large temple')}</h2><p>${L('Javna verzija prikazuje Veliki hram masom atlasa, po objavljenom planu (R04 Plan V) i merama iz teksta.', 'The public version shows the large temple as the mass of the atlas, after the published plan (R04 Plan V) and the dimensions given in the text.')}</p><p class="st-granica">${L('Osnova sa ključnog plana, četiri stanja i ogled „korak u stranu“ (27 varijanti vidljivosti žrtvenika) stoje u lokalnoj verziji studija. Javno izlaze kad nosilac crteža da pisanu saglasnost.', 'The plan from the key drawing, the four states and the “step aside” experiment (27 variants of the visibility of the altar) are in the local version of the studio. They will be published once the holder of the drawing gives written consent.')}</p>`;
  if (!IMA_HRAM) return `<h2>${L('Veliki hram', 'Large temple')}</h2><p>${L('Privatna podloga hrama (osnova sa ključnog plana Zavoda) nije u ovom paketu, pa studio ovde prikazuje šematsku masu atlasa.', 'The private base plan of the temple (from the Institute key plan) is not in this package, so the studio shows the schematic mass of the atlas here.')}</p>`;
  const s = H_STANJA[ST.h.stanje], H = HP, v = ST.h.v, dim = b => `${br(b[2] - b[0])} × ${br(b[3] - b[1])} m`, cilj = esc(R_(ST.h.cilj));
  let h = `<h2>${L('Veliki hram · korak u stranu', 'Large temple · a step aside')}</h2>
    <div class="st-seg" role="tablist">${Object.entries(H_STANJA).map(([k, x]) => `<button class="btn${k === ST.h.stanje ? ' active' : ''}" data-hstanje="${k}">${L(x.ime, x.ime_en)}</button>`).join('')}</div>
    <p>${L(s.opis, s.opis_en)}</p>`;
  if (ST.h.stanje !== 'dozivljaj') {
    h += `<table class="st-tab"><tr><th>${L('deo', 'part')}</th><th>${L('mera', 'dimension')}</th><th>${L('nivo', 'level')}</th></tr>
      <tr><td>${L('stereobat', 'stereobate')}<small>${L('ključni plan', 'key plan')}</small></td><td>${dim(H.stereobat)}</td><td>A</td></tr>
      <tr><td>${L('stepenište', 'stairs')}<small>${H.gazista_x.length} ${L('linija gazišta', 'tread lines')}</small></td><td>${dim(H.stepenice)}</td><td>A</td></tr>
      <tr><td>${L('žrtvenik, glavni blok', 'altar, main block')}<small>${br(H.zrtvenik.glavni[0] - H.stepenice[2])} ${L('m od podnožja stepeništa', 'm from the foot of the stairs')}</small></td><td>${dim(H.zrtvenik.glavni)}</td><td>A</td></tr>
      <tr><td>${L('visina stereobata', 'stereobate height')}<small>R04 ${L('str.', 'p.')} 82</small></td><td>${br(HR.PODIJUM, 1)} m</td><td>B</td></tr>
      <tr><td>${L('cela', 'cella')}<small>${L('visina bez izvora', 'height without source')}</small></td><td>${br(HR.CELA_H, 0)} m</td><td>C</td></tr>
      <tr><td>${L('žrtvenik, visina', 'altar, height')}<small>${L('varijanta', 'variant')}</small></td><td>${br(v.hz)} m</td><td>C</td></tr>
      <tr><td>${L('pad tla do žrtvenika', 'fall of the ground to the altar')}<small>${L('varijanta', 'variant')}</small></td><td>${br(v.dg)} m</td><td>C</td></tr></table>`;
    h += `<div class="st-akcije"><button class="btn" id="st-h-odozgo">${L('Pogled odozgo', 'View from above')}</button><button class="btn" data-hstanje="dozivljaj">${L('Korak u stranu ▸', 'Step aside ▸')}</button></div>`;
  } else {
    const R = ST.h.racun, F = HF, imena = Object.keys(F.stajalista), sz = F.sazetak[ST.h.cilj];
    h += `<div class="st-h">${L('Spor u matrici', 'Dispute in the matrix')}</div><p>${L('Kamenorezac u predvorju: „bočno delom otvoren“ (OB-K039) ili „potpuno nevidljiv“ (OB-ST001, čitanje preseka G06). Oba opažanja su bez kota; račun pokazuje kada važi jedno, a kada drugo.', 'The stonecutter in the forecourt: “partly open to the side” (OB-K039) or “completely invisible” (OB-ST001, section reading G06). Neither observation has levels; the calculation shows when one holds and when the other.')}</p>
      <div class="st-h">${L('Stajališta', 'Standpoints')}</div><div class="st-stajalista">${imena.map((ime, i) => { const x = F.stajalista[ime];
        return `<button class="st-staj${i === ST.h.st ? ' active' : ''}" data-hst="${i}"><b>${esc(R_(ime))}</b><small>${esc(R_(x.nivo))} · ${R_('telo')} ${x.telo_vidljivo_u_varijanti}/27 · mensa ${x.mensa_vidljiva_u_varijanti}/27</small></button>`; }).join('')}</div>`;
    if (R) {
      const k = ST.h.korak, ud = R.r && R.r[ST.h.cilj] > 0 ? Math.round(R.r[ST.h.cilj] * 100) : 0;
      h += JEZIK.en
        ? `<ul class="st-nalaz"><li>${esc(R_(R.nivo))} · ${cilj}: <b>${ud ? ud + ' % of points visible' : 'not visible'}</b> in the selected variant.</li>
        <li>Visible in ${R.vidljivo_u} of ${R.varijanti} variants.</li>
        ${k ? `<li>${k.pomak == null ? 'No sideways step of up to 12 m on the same level reveals the target.' : k.pomak === 0 ? 'The target is already visible from here.' : `A step of <b>${br(k.pomak)} m</b> ${esc(R_(k.smer))} reveals ${Math.round(k.udeo * 100)} % of the target points.`}</li>` : ''}</ul>`
        : `<ul class="st-nalaz"><li>${esc(R.nivo)} · ${cilj}: <b>${ud ? 'vidi se ' + ud + ' % tačaka' : 'ne vidi se'}</b> u izabranoj varijanti.</li>
        <li>Vidljiv u ${R.vidljivo_u} od ${R.varijanti} varijanti.</li>
        ${k ? `<li>${k.pomak == null ? 'Nijedan bočni korak do 12 m na istom nivou ne otkriva cilj.' : k.pomak === 0 ? 'Cilj je već vidljiv sa ovog mesta.' : `Korak <b>${br(k.pomak)} m</b> ${esc(k.smer)} otkriva ${Math.round(k.udeo * 100)} % tačaka cilja.`}</li>` : ''}</ul>`;
    }
    h += `<div class="st-akcije"><button class="btn" id="st-h-oci">${L('Stani na stajalište', 'Stand at the standpoint')}</button><button class="btn" id="st-h-korak">${L('Korak u stranu', 'Step aside')}</button><button class="btn" id="st-h-odozgo">${L('Pogled odozgo', 'View from above')}</button></div>
      <p class="st-granica">${JEZIK.en
        ? `On a ${br(F.korak, 1)} m grid (${sz.uvek + sz.nikad + sz.zavisi} standpoints): the ${cilj} is visible in all variants at ${sz.uvek}, in none at ${sz.nikad} (cross), and depends on the assumptions at ${sz.zavisi} (red diagonal).`
        : `Na mreži od ${br(F.korak, 1)} m (${sz.uvek + sz.nikad + sz.zavisi} stajališta): ${cilj} se vidi u svim varijantama na ${sz.uvek}, ni u jednoj na ${sz.nikad} (krstić), a zavisi od pretpostavki na ${sz.zavisi} (crvena kosa crta).`}</p>`;
    const opc = (k, vred, jed) => `<select data-hvar="${k}">${vred.map(x => `<option value="${x}"${v[k] === x ? ' selected' : ''}>${br(x)} ${jed}</option>`).join('')}</select>`;
    h += `<div class="st-h">${L('Cilj i varijante · izvor ćuti', 'Target and variants · the source is silent')}</div>
      <label class="st-rucica"><span>${L('šta je cilj', 'target')}<small>${L('deo žrtvenika', 'part of the altar')}</small></span><select data-hcilj="1">${[['telo', L('telo: ceo blok', 'body: the whole block')], ['mensa', L('mensa: gornja ploča', 'mensa: the top slab')], ['jezgro', L('jezgro 2 × 2 m', 'core 2 × 2 m')]].map(([k, n]) => `<option value="${k}"${ST.h.cilj === k ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
      <label class="st-rucica"><span>${L('visina žrtvenika', 'altar height')}<small>${L('nema mere u izvoru', 'no dimension in the source')}</small></span>${opc('hz', HR.VARIJANTE.hz.vrednosti, 'm')}</label>
      <label class="st-rucica"><span>${L('pad tla do žrtvenika', 'fall of the ground to the altar')}<small>${L('R04: „u blagom nagibu prema istoku“', 'R04: „u blagom nagibu prema istoku“ (gently sloping to the east)')}</small></span>${opc('dg', HR.VARIJANTE.dg.vrednosti, 'm')}</label>
      <label class="st-rucica"><span>${L('visina oka', 'eye height')}<small>${L('posmatrač', 'observer')}</small></span>${opc('oko', HR.VARIJANTE.oko.vrednosti, 'm')}</label>`;
  }
  h += `<div class="st-h">${L('Izvor', 'Source')}</div>${(S.hram && S.hram.dokazi || []).map(dokazHtml).join('')}
    <p class="st-granica">${JEZIK.en
      ? `The plan comes from the Institute key plan (${JAVNO ? 'published as R04 Plan V; rights in the drawing remain with its holder' : 'private base'}); its position in the world comes from fitting the plan to 18 towers of the wall (deviation ${br(HPOL.prevod.rms_m)} m), within the atlas uncertainty of ±5 m. The temple stands on its own ground, because the fall to the east is a variant. The atlas walk does not climb the podium; “Stand at the standpoint” gives the view from it.`
      : `Osnova je sa ključnog plana Zavoda (${JAVNO ? 'objavljen kao R04 Plan V; prava na crtež ostaju kod nosioca' : 'privatna podloga'}); položaj u svetu je prevođenjem plana preko 18 kula bedema (odstupanje ${br(HPOL.prevod.rms_m)} m), u neizvesnosti atlasa ±5 m. Hram stoji na sopstvenom tlu, jer je pad ka istoku varijanta. Šetnja atlasa ne penje se na podijum; pogled sa podijuma daje „Stani na stajalište“.`}</p>
    ${prevodNapomena()}
    ${JAVNO ? '' : `<div class="st-akcije"><a class="btn" href="../drugi-prolaz/hram.html" target="_blank" rel="noopener">${L('Ceo ogled hrama ↗', 'Full temple study ↗')}</a></div>`}`;
  return h;
}
function panelCitanja() {
  const T = (c, k) => JEZIK.en && c.en && c.en[k] ? c.en[k] : c[k], TR = (r, k) => JEZIK.en && r.en && r.en[k] ? r.en[k] : r[k];
  return `<h2>${L('Čitanja', 'Readings')}</h2><p>${L('Mesta na kojima se izvori ne slažu, mera je otvorena ili je model ispravljen. Svako čitanje nosi svoj dokaz; studio ne bira pobednika.', 'Places where the sources disagree, a dimension is open or the model was corrected. Each reading carries its own evidence; the studio does not pick a winner.')}</p>` +
    S.citanja.map(c => `<article class="st-kartica${ST.citanje === c.id ? ' otv' : ''}" data-cit="${c.id}">
      <button class="st-kart-h" data-otv="${c.id}"><span class="st-vrsta v-${c.vrsta.replace(/\s+/g, '-')}">${esc(T(c, 'vrsta'))}</span><b>${esc(T(c, 'naslov'))}</b><span class="st-mono">${esc(c.cvor)}${c.tvrdnja ? ' · ' + c.tvrdnja : ''}</span></button>
      ${ST.citanje === c.id ? `<div class="st-kart-t"><p>${esc(T(c, 'uvod'))}</p>
        ${c.citanja.map((r, i) => `<div class="st-cit"><div class="st-cit-h"><b>${esc(TR(r, 'oznaka'))}</b><button class="btn" data-prikaz="${c.id}|${i}">${L('Pokaži', 'Show')}</button></div><div class="st-ko">${esc(TR(r, 'ko'))}</div>${r.dokazi.map(dokazHtml).join('')}</div>`).join('')}
        ${c.model ? `<p><b>${L('U modelu.', 'In the model.')}</b> ${esc(T(c, 'model'))}</p>` : ''}${c.van_korpusa ? `<p><b>${L('Van korpusa.', 'Outside the corpus.')}</b> ${esc(T(c, 'van_korpusa'))}</p>` : ''}
        ${c.granica ? `<p class="st-granica"><b>${L('Granica.', 'Limit.')}</b> ${esc(T(c, 'granica'))}</p>` : ''}${prevodNapomena()}</div>` : ''}</article>`).join('');
}
function panelOtvoreno() {
  return `<h2>${L('Otvoreno', 'Open questions')}</h2><p>${L('Pitanja koja baza vodi kao nerešena. Studio ih ne zatvara; pokazuje gde znanje prestaje.', 'Questions the database keeps as unresolved. The studio does not close them; it shows where knowledge stops.')}</p>
    <ol class="st-otv">${S.otvoreno.map(q => `<li><span class="st-mono">${esc(q.id)}</span> ${esc(JEZIK.en && q.en ? q.en : q.pitanje)}</li>`).join('')}</ol>
    <div class="st-h">${L('Nije u korpusu', 'Not in the corpus')}</div><ul class="st-nalaz"><li>${L('Hinzen i Bülow 2026, arheoseizmologija Gamzigrada: server izdavača nedostupan 24.12.2026.', 'Hinzen and Bülow 2026, archaeoseismology of Gamzigrad: the publisher’s server was unavailable on 24 Dec 2026.')}</li><li>${L('Duval 1986–1991 (pet članaka): traže ručno preuzimanje.', 'Duval 1986–1991 (five articles): need a manual download.')}</li></ul>
    <div class="st-h">${L('Baza', 'Database')}</div><p>${JEZIK.en
      ? `${B.tvrdnji} claims, ${B.dokaza} pieces of evidence anchored on a page, ${B.veza} links, ${B.izvora} sources, ${B.cvorova} nodes.`
      : `${B.tvrdnji} tvrdnji, ${B.dokaza} dokaza sa sidrom na strani, ${B.veza} veza, ${B.izvora} izvora, ${B.cvorova} čvorova.`}</p>${prevodNapomena()}`;
}
function pomeriKadar() {
  const c = A.perspCamera, w = $('#stage').clientWidth, h = $('#stage').clientHeight, siri = w > 960 && document.body.classList.contains('st-panel-otv') && !A.WALK.on;
  const uzak = w <= 960 && document.body.classList.contains('st-panel-otv') && !A.WALK.on;
  if (siri) c.setViewOffset(w, h, -Math.round(Math.min(380, w * 0.36) / 2), 0, w, h);
  else if (uzak) c.setViewOffset(w, h, 0, -Math.round(h * 0.2), w, h);
  else c.clearViewOffset();
  A.requestRender();
}
// vitrina skulptura atlasa (N.SK) stoji između stepeništa i žrtvenika; u poglavlju hrama se sklanja da se ne čita kao zaklon iz računa
const SK = A.nodeGroups.get('N.SK');
if (SK) for (const c of SK.group.children) if (['A', 'B', 'C'].includes(c.userData.level)) { c.userData.lvlSK = c.userData.level; c.userData.level = 'SK'; }
function skVidljiv() { if (SK) for (const c of SK.group.children) if (c.userData.lvlSK) c.visible = ST.poglavlje !== 'hram' && !!A.STATE.levels[c.userData.lvlSK]; }
function crtajPanel() {
  skVidljiv();
  const otvoren = ST.poglavlje !== 'lokalitet' && !ST.bezPanela;
  document.body.classList.toggle('st-panel-otv', otvoren);
  bar.querySelectorAll('[data-pogl]').forEach(b => b.classList.toggle('active', b.dataset.pogl === ST.poglavlje));
  panel.innerHTML = !otvoren ? '' : `<button class="st-x" id="st-zatvori" aria-label="${L('Zatvori panel', 'Close panel')}">×</button>` + (ST.poglavlje === 'palata' ? panelPalata() : ST.poglavlje === 'hram' ? panelHram() : ST.poglavlje === 'citanja' ? panelCitanja() : panelOtvoreno());
  mestoPanela(); pomeriKadar();
}
panel.addEventListener('click', e => {
  const t = e.target.closest('button, a'); if (!t) return;
  if (t.id === 'st-zatvori') return poglavlje('lokalitet');
  if (t.dataset.stanje) return postaviStanje(t.dataset.stanje);
  if (t.dataset.socivo) { ST.socivo = t.dataset.socivo; crtajSocivo(); return crtajPanel(); }
  if (t.dataset.prag) { ST.prag = t.dataset.prag; crtajSocivo(); return crtajPanel(); }
  if (t.id === 'st-prag') return saPraga();
  if (t.id === 'st-hod') return hodaj();
  if (t.id === 'st-odozgo') return nadPalatom();
  if (t.dataset.hstanje) { postaviHStanje(t.dataset.hstanje); if (t.dataset.hstanje === 'dozivljaj' && !t.closest('.st-seg')) naStajaliste(ST.h.st); return; }
  if (t.dataset.hst) return naStajaliste(Number(t.dataset.hst));
  if (t.id === 'st-h-oci') { ST.h.kako = 'oci'; return hOci(ST.h.poza || HF.stajalista[Object.keys(HF.stajalista)[ST.h.st]].tacka); }
  if (t.id === 'st-h-korak') return korakUStranu();
  if (t.id === 'st-h-odozgo') return nadHramom();
  if (t.dataset.otv) { ST.citanje = ST.citanje === t.dataset.otv ? null : t.dataset.otv; ocistiOznake(); crtajPanel(); if (ST.citanje) { const c = S.citanja.find(x => x.id === ST.citanje); vratiKadar(); A.selectNode(c.cvor); const k = panel.querySelector(`[data-cit="${c.id}"]`); if (k) k.scrollIntoView({ block: 'nearest' }); } return; }
  if (t.dataset.prikaz) { const [id, i] = t.dataset.prikaz.split('|'); return prikazi(id, Number(i)); }
});
panel.addEventListener('change', e => {
  const hv = e.target.closest('[data-hvar]'); if (hv) { ST.h.v[hv.dataset.hvar] = Number(hv.value); ST.h.korak = null; gradiHram(); return crtajPanel(); }
  const hc = e.target.closest('[data-hcilj]'); if (hc) { ST.h.cilj = hc.value; ST.h.korak = null; ST.h.poza = null; crtajHramSocivo(); return crtajPanel(); }
  const s = e.target.closest('[data-rucica]'); if (!s) return;
  ST.r[s.dataset.rucica] = Number(s.value); gradiPalatu(); crtajPanel();
});

function prikazi(id, i) {
  const c = S.citanja.find(x => x.id === id), r = c.citanja[i], p = r.prikaz || 'cvor';
  ocistiOznake(); vratiKadar();
  if (p === 'kule-20' || p === 'kule-12') { postaviNivoe({ A: true, B: true, C: false }); sloj('geofiz', false); sloj('foto', false); A.selectNode('L.U.2', false); A.flyTo([0, 590, 225], [0, 0, -8]); prikaziKule(p === 'kule-12'); }
  else if (p.startsWith('faza:')) { A.selectNode(c.cvor); postaviFazu(p.slice(5)); }
  else if (p.startsWith('stanje:')) { stanjeUPalati(p.slice(7)); nadPalatom(); }
  else if (p === 'f-crtez' || p === 'f-tekst') { A.selectNode('L.JB', false); const f = c.f.centar_xz; A.flyTo([f[0] - 20, 120, f[1] + 95], [f[0], 2, f[1]]); prikaziF(p); }
  else A.selectNode(p.startsWith('cvor:') ? p.slice(5) : c.cvor);
}
function poglavlje(p) {
  ST.poglavlje = p; ST.bezPanela = false; ocistiOznake(); vratiKadar();
  sloj('geofiz', p !== 'palata'); sloj('foto', p !== 'palata');
  if (p === 'palata') { postaviFazu('F.T'); A.selectNode('L.P.PE', false); postaviStanje(ST.stanje); crtajHramSocivo(); nadPalatom(); return; }
  if (p === 'hram') { postaviFazu('F.T'); A.selectNode('L.H.V', false); crtajSocivo(); postaviHStanje(ST.h.stanje); if (ST.h.stanje === 'dozivljaj') hOci(ST.h.poza || HF.stajalista[Object.keys(HF.stajalista)[ST.h.st]].tacka); else nadHramom(); return; }
  postaviFazu('SVE');
  if (p === 'lokalitet') postaviNivoe({ A: true, B: true, C: true });
  crtajSocivo(); crtajHramSocivo(); crtajPanel();
}

/* ───────────── 8. Izlaganje: vođeni prolaz za prezentaciju (PageDown / PageUp, N / B) ───────────── */
const otvoriCitanje = (id, i) => { ST.poglavlje = 'citanja'; ST.citanje = id; sloj('geofiz', true); postaviFazu('SVE'); crtajSocivo(); crtajHramSocivo(); crtajPanel(); if (i != null) prikazi(id, i); else { ocistiOznake(); A.selectNode(S.citanja.find(c => c.id === id).cvor); } };
const stanjeUPalati = (s, soc, prag) => { ST.poglavlje = 'palata'; if (soc) ST.socivo = soc; if (prag) ST.prag = prag; ocistiOznake(); sloj('geofiz', false); sloj('foto', false); postaviFazu('F.T'); A.selectNode('L.P.PE', false); postaviStanje(s); crtajHramSocivo(); };
const stanjeUHramu = s => { ST.poglavlje = 'hram'; ocistiOznake(); sloj('geofiz', false); sloj('foto', false); postaviFazu('F.T'); A.selectNode('L.H.V', false); crtajSocivo(); postaviHStanje(s); };
const H_STAJ = IMA_HRAM ? Object.keys(HF.stajalista).findIndex(k => /OB-ST001/.test(k)) : -1, H_S = H_STAJ >= 0 ? HF.stajalista[Object.keys(HF.stajalista)[H_STAJ]] : null;
const SVI_KORACI = [
  { n: 'Jedan prostor, jedno znanje', n_en: 'One space, one body of knowledge',
    t: `Studio je atlas Romulijane u kome svaka masa nosi nivo znanja: A je nađeno i izmereno, B su autori izračunali, C je hipoteza. Iza prostora stoji ${B.tvrdnji} tvrdnji sa ${B.dokaza} dokaza iz ${B.izvora} izvora.`,
    t_en: `The studio is the Romuliana atlas in which every mass carries a level of knowledge: A was found and measured, B was calculated by the authors, C is hypothesis. Behind the space stand ${B.tvrdnji} claims with ${B.dokaza} pieces of evidence from ${B.izvora} sources.`,
    a: () => { poglavlje('lokalitet'); A.setScale('S2', false); A.selectNode('L.U.2', false); A.flyTo([-215, 150, 250], [20, 4, -20]); } },
  { n: 'Osa: kapija, tetrapilon, Magura', n_en: 'Axis: gate, tetrapylon, Magura',
    t: 'Sa istočne kapije, u visini oka, pogled ide ka grebenu Magure gde stoje mauzoleji i tumuli. Reljef je iz otvorenog modela terena u razmeri 1:1.',
    t_en: 'From the east gate, at eye level, the view runs to the Magura ridge where the mausolea and tumuli stand. The terrain comes from an open elevation model at a scale of 1:1.',
    a: () => { poglavlje('lokalitet'); A.pogledKapijaMagura(); } },
  { n: 'Dvadeset kula na izmerenim mestima', n_en: 'Twenty towers at measured positions',
    t: 'Mlađe utvrđenje ima dvadeset kula. Svaka stoji na mestu iz premera crteža, sa brojem strana iz istog premera.',
    t_en: 'The later fortification has twenty towers. Each stands at its position from the survey of the drawing, with the number of sides from the same survey.',
    a: () => otvoriCitanje('kule', 0) },
  { n: 'Čitanje: 12 ili 20', n_en: 'Reading: 12 or 20',
    t: 'Jedan noviji pregled piše „dvanaest kula“. Studio to ne ispravlja: čuva oba čitanja, svako sa svojom stranom. U premeru je tačno osam dvanaestougaonih kula, koliko navodi i dosije UNESCO-a.',
    t_en: 'A recent overview writes “twelve towers”. The studio does not correct it: it keeps both readings, each with its own page. The survey has exactly eight twelve-sided towers, as the UNESCO dossier also states.',
    a: () => otvoriCitanje('kule', 1) },
  { n: 'Potres: tri čitanja istog mesta', n_en: 'Earthquake: three readings of one place',
    t: 'Tektonski poremećaj kao povod napuštanja prvog utvrđenja, dosije koji kaže da područje nije seizmičko, i zemljotres koji ruši ranu vilu. Rad koji bi mogao da presudi još nije u korpusu, i to piše na ekranu.',
    t_en: 'A tectonic disturbance as the reason the first fortification was abandoned, a dossier stating that the area is not seismic, and an earthquake that destroys the early villa. The paper that might decide it is not yet in the corpus, and the screen says so.',
    a: () => otvoriCitanje('potres') },
  { treba: 'palata', n: 'Palata I · građa', n_en: 'Palace I · evidence',
    t: 'Ovo je sve što u peristilu stoji na mestu: otisak zidova sa crteža, dvanaest plinti i položaj kamenog suda. Najviša nađena stvar ima 33,5 centimetara.',
    t_en: 'This is everything that stands in place in the peristyle: the wall footprint from the drawing, twelve plinths and the position of the stone basin. The tallest find is 33.5 centimetres high.',
    a: () => { stanjeUPalati('gradja'); nadPalatom(); } },
  { treba: 'palata', n: 'Palata I · proračun autora', n_en: 'Palace I · the authors’ calculation',
    t: 'Iz ulomaka baza, stabala i kapitela autori su izračunali niži stub: sa plintom, kapitelom i gredom 3,58 metara. Viši par stoji samo pred dvoranom G.',
    t_en: 'From fragments of bases, shafts and capitals the authors calculated the lower column: with plinth, capital and beam, 3.58 metres. The taller pair stands only in front of hall G.',
    a: () => { stanjeUPalati('izvedeno'); nadPalatom(); } },
  { treba: 'palata', n: 'Palata I · hipoteza', n_en: 'Palace I · hypothesis',
    t: 'Visina zidova, krov trema i kapitel višeg para nemaju broj u izvoru. Zato su ručice: promenom ručice menja se model, a ne tvrdnja.',
    t_en: 'The height of the walls, the portico roof and the capital of the taller pair have no number in the source. So they are handles: changing a handle changes the model, not the claim.',
    a: () => { stanjeUPalati('hipoteza'); nadPalatom(); } },
  { treba: 'palata', n: 'Pogled sa praga', n_en: 'The view from the threshold',
    t: 'Sa zapadnih vrata dvorane D otvor ka dvorani G vidi se jednom trećinom; bez stubova bi se video ceo. To je geometrija iz ugla posmatrača, izračunata iz istog modela.',
    t_en: 'From the west door of hall D one third of the opening to hall G is visible; without the columns all of it would be. This is geometry from the observer’s position, computed from the same model.',
    a: () => { stanjeUPalati('dozivljaj', 'pogled', 'D/F zapad'); nadPalatom(); } },
  { treba: 'palata', n: 'U visini oka', n_en: 'At eye level',
    t: 'Isti prag, oko na 1,65 metara. Ekran može da poredi dva uslova istog mesta; ne može da tvrdi šta je posetilac iz 311. godine osetio.',
    t_en: 'The same threshold, the eye at 1.65 metres. The screen can compare two conditions of the same place; it cannot claim what a visitor in the year 311 felt.',
    bezPanela: true, a: () => { stanjeUPalati('hipoteza'); setTimeout(saPraga, 60); } },
  ...(H_S ? [{ n: 'Veliki hram · korak u stranu', n_en: 'Large temple · a step aside',
    t: `Ista scena, drugi spor iz matrice: kamenorezac uz podijum je jednom „bočno delom otvoren“, drugi put „potpuno nevidljiv“. Sa tla uz severno krilo žrtvenik se ne vidi ni u jednoj od 27 varijanti; korak od ${br(H_S.bocni_pomak_telo_m[0] * 100, 0)} cm u stranu ga otkriva u svim.`,
    t_en: `The same scene, another dispute from the matrix: the stonecutter by the podium is once “partly open to the side”, once “completely invisible”. From the ground by the north wing the altar is not visible in any of the 27 variants; a step of ${Math.round(H_S.bocni_pomak_telo_m[0] * 100)} cm to the side reveals it in all of them.`,
    a: () => { stanjeUHramu('dozivljaj'); naStajaliste(H_STAJ, 'rame'); clearTimeout(ST.h.tajmer); ST.h.tajmer = setTimeout(() => { if (ST.poglavlje === 'hram') korakUStranu(); }, 1800); } }] : []),
  { treba: 'strana', n: 'Izvor na strani', n_en: 'The source on the page',
    t: 'Svaki dokaz otvara stranu izvora na redu sidra. Ovde je to opis peristila u monografiji iz 2010.',
    t_en: 'Every piece of evidence opens the source page at the anchor line. Here it is the description of the peristyle in the 2010 monograph; the page stays in its original language.', strana: true,
    a: () => { stanjeUPalati('izvedeno'); const d = S.citanja.find(c => c.id === 'peristil').citanja[0].dokazi.slice(-1)[0]; otvoriStranu(d); } },
  { treba: 'javno', n: 'Bazilika: VI ili XI vek', n_en: 'Basilica: 6th or 11th century',
    t: 'Dva autora iste monografije datuju isti zid različito. U modelu isti zidovi stoje u dve faze; dugme čitanja menja fazu, a geometrija ostaje ista.',
    t_en: 'Two authors of the same monograph date the same wall differently. In the model the same walls stand in two phases; the reading button changes the phase and the geometry stays the same.',
    a: () => otvoriCitanje('bazilika', 0) },
  { treba: 'javno', n: 'Mali hram: mera i tumačenje', n_en: 'Small temple: dimension and interpretation',
    t: 'Mere podnožja i cele su iz izvora. Kult je tumačenje po analogiji i zato ne menja geometriju.',
    t_en: 'The dimensions of the base and the cella come from the source. The cult is an interpretation by analogy and so does not change the geometry.',
    a: () => otvoriCitanje('mali-hram') },
  { n: 'Šta ne znamo', n_en: 'What we do not know',
    t: 'Petnaest otvorenih pitanja, sporna širina građevine F, visine mauzoleja bez nalaza. Studio pokazuje gde znanje prestaje, da bi se znalo gde vredi meriti, čitati i kopati.',
    t_en: 'Fifteen open questions, the disputed width of building F, heights of the mausolea without finds. The studio shows where knowledge stops, so that it is clear where it is worth measuring, reading and digging.',
    a: () => { zatvoriStranu(); otvoriCitanje('gradjevina-f', 1); } }
];
const KORACI = SVI_KORACI.filter(k => !k.treba || (k.treba === 'palata' ? IMA_PALATU : k.treba === 'strana' ? !JAVNO : k.treba === 'javno' ? JAVNO : true));
function crtajIzl() {
  const k = KORACI[ST.korak]; if (!k) return;
  izl.innerHTML = `<div class="st-izl-g"><span class="st-mono">${ST.korak + 1} / ${KORACI.length}</span><b>${esc(L(k.n, k.n_en))}</b><span class="st-izl-d"><button class="btn" id="st-nazad" ${ST.korak === 0 ? 'disabled' : ''} aria-label="${L('Nazad', 'Back')}">←</button><button class="btn" id="st-dalje" ${ST.korak === KORACI.length - 1 ? 'disabled' : ''} aria-label="${L('Dalje', 'Next')}">→</button><button class="btn" id="st-kraj">${L('Kraj', 'End')}</button></span></div><p>${esc(L(k.t, k.t_en))}</p>`;
  $('#st-nazad').onclick = () => korak(ST.korak - 1); $('#st-dalje').onclick = () => korak(ST.korak + 1); $('#st-kraj').onclick = krajIzlaganja;
}
function korak(i) {
  ST.korak = Math.max(0, Math.min(KORACI.length - 1, i)); ST.izlaganje = true;
  document.body.classList.add('st-izlaganje');
  const k = KORACI[ST.korak];
  if (!k.strana) zatvoriStranu();
  if (A.WALK.on) A.toggleWalk(false);
  clearTimeout(ST.h.tajmer);
  vratiKadar(); ST.bezPanela = !!k.bezPanela;
  k.a();
  crtajIzl();
}
function stanjeUSetnji(i) {
  const skup = ST.poglavlje === 'palata' && IMA_PALATU ? [STANJA, postaviStanje] : ST.poglavlje === 'hram' && IMA_HRAM ? [H_STANJA, postaviHStanje] : null;
  if (skup) { const k = Object.keys(skup[0])[i]; if (k) skup[1](k); return k; }
  postaviNivoe({ A: true, B: i >= 1, C: i >= 2 }); return ['A', 'A+B', 'A+B+C', 'A+B+C'][i];
}
// uputstvo šetnje stoji iznad teksta izlaganja, ne preko njega
window.__walkDodatak = ' · 1–4 stanje modela';
// za ove čvorove studio gradi svoju geometriju, pa visine kutija iz atlasa ne važe
for (const id of [...(IMA_PALATU ? ['L.P.PE', 'L.P.AU', 'L.P.1'] : []), ...(IMA_HRAM ? ['L.H.V'] : [])]) A.WALK.bezVisina.add(id);
new ResizeObserver(() => document.documentElement.style.setProperty('--walk-dno', (ST.izlaganje && izl.offsetHeight ? izl.offsetHeight + 10 : 0) + 'px')).observe(izl);
function krajIzlaganja() { ST.izlaganje = false; ST.korak = -1; ST.bezPanela = false; crtajPanel(); document.body.classList.remove('st-izlaganje'); izl.innerHTML = ''; zatvoriStranu(); }
window.addEventListener('keydown', e => {
  if (e.key === 'Escape' && modal.classList.contains('otvoreno')) { zatvoriStranu(); e.stopPropagation(); return; }
  if (/^(INPUT|SELECT|TEXTAREA)$/.test((e.target && e.target.tagName) || '')) return;
  // u šetnji 1–4 menja stanje modela oko tebe: u palati i hramu četiri stanja, drugde nivoi znanja A, A+B, A+B+C
  if (A.WALK.on && /^Digit[1-4]$/.test(e.code) && !e.ctrlKey && !e.altKey && !e.metaKey) {
    e.preventDefault(); e.stopPropagation(); stanjeUSetnji(Number(e.code.slice(5)) - 1); return;
  }
  if (!ST.izlaganje) return;
  if (e.key === 'PageDown' || e.key === 'n' || e.key === 'N') { e.preventDefault(); e.stopPropagation(); korak(ST.korak + 1); }
  if (e.key === 'PageUp' || e.key === 'b' || e.key === 'B') { e.preventDefault(); e.stopPropagation(); korak(ST.korak - 1); }
}, true);

/* ───────────── 9. Početak ───────────── */
sloj('planovi', false);
gradiPalatu();
gradiHram();
crtajPanel();
// O atlasu: brojevi iz baze ostaju atlasovi; studio dodaje jedan red porekla
function oAtlasu() { const about = $('#about-modal .about-title'); if (!about) return; let p = $('#about-modal .st-about'); if (!p) { p = el('p', { class: 'st-about' }); about.insertAdjacentElement('afterend', p); }
  p.textContent = L('Studio (24.12.2026) je sloj nad ovim atlasom: Palata I iz osnove sa crteža, peristil iz popisa visina, Veliki hram iz ključnog plana, čitanja i strana izvora.' + (JAVNO ? (IMA_PALATU ? ' Javna verzija ne nosi tekst strana korpusa; prava na crtež sa koga su osnove ostaju kod nosioca (LICENSE, tačka 5a).' : ' Javna verzija nosi čitanja, otvorena pitanja i izlaganje; privatna podloga i tekst korpusa ostaju lokalno.') : ' Lokalno, bez objave.'), 'The studio (24 Dec 2026) is a layer over this atlas: Palace I from the plan on the drawing, the peristyle from the inventory of heights, the large temple from the key plan, readings and source pages.' + (JAVNO ? (IMA_PALATU ? ' The public version does not carry the text of corpus pages; rights in the drawing the plans were taken from remain with its holder (LICENSE, item 5a).' : ' The public version carries the readings, open questions and the guided tour; the private base plans and the corpus text stay local.') : ' Local, unpublished.') + ' The atlas itself is in Serbian.'); }
oAtlasu(); if (JEZIK.en) { document.documentElement.lang = 'en'; crtajPanel(); }
if (h0.get('studio')) { const p = h0.get('studio'); if (p === 'izlaganje') korak(Number(h0.get('korak') || 1) - 1); else if (['palata', 'hram', 'citanja', 'otvoreno'].includes(p)) { if (p === 'hram' && H_STANJA[h0.get('stanje')]) ST.h.stanje = h0.get('stanje'); else if (h0.get('stanje') && STANJA[h0.get('stanje')]) ST.stanje = h0.get('stanje'); poglavlje(p); } }
window.__studio = { S, ST, M, P, JEZIK, postaviJezik, korak, poglavlje, postaviStanje, prikazi, otvoriStranu, saPraga, hodaj, stanjeUSetnji, IMA_PALATU, KORACI, moji,
  HR, IMA_HRAM, hMoji, gradiHram, postaviHStanje, naStajaliste, korakUStranu, hSvet,
  stanje: () => ({ poglavlje: ST.poglavlje, stanje: ST.stanje, socivo: ST.socivo, prag: ST.prag, korak: ST.korak, dodato: moji.length, racun: ST.racun && ST.racun.vrsta,
    nivoi: { ...A.STATE.levels }, izabran: A.STATE.selectedId, strana: modal.dataset.nadjeno || null, jezik: JEZIK.en ? 'en' : 'sr',
    hram: IMA_HRAM ? { stanje: ST.h.stanje, delova: hMoji.length, stajaliste: ST.h.st, poza: ST.h.poza, korak: ST.h.korak, racun: ST.h.racun && { nivo: ST.h.racun.nivo, udeo: ST.h.racun.r && ST.h.racun.r[ST.h.cilj], vidljivo_u: ST.h.racun.vidljivo_u, pojas: ST.h.racun.pojas } } : null }) };
window.dispatchEvent(new Event('studio-spreman'));
