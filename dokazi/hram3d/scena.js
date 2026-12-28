// Atlas 02 · Hram u 3D. Svetlo prostora = gustina zapisa iz istog jezgra kao Atlas 01.
(function () {
const T = THREE, $ = x => document.getElementById(x), N = D.nodes, P = POLJE;
const J = window.JEZIK || { en: false, t: s => s, fmt: (v, n = 2) => v.toFixed(n).replace('.', ','), nodeName: o => o.name, unit: u => u === 'kategorija' ? '' : u, term: s => String(s).replaceAll('_', ' '), voice: s => String(s), apply02: () => () => {} };
const X0 = -34, X1 = 54, Z0 = -2, Z1 = 66, TOP = 18, CX = (X0 + X1) / 2, CZ = (Z0 + Z1) / 2;
// ── raspored hrama iz mera (polje.js · M, Y). Istok = +x, sever = −z, kao na karti. ──
const M = P.M, Y = P.Y, cx = M.cx, cz = M.cz;
const xW = cx - M.ster.L / 2, xE = cx + M.ster.L / 2, zN = cz - M.ster.B / 2, zS = cz + M.ster.B / 2;
const pxW = cx - M.plat.L / 2, pxE = cx + M.plat.L / 2, pzN = cz - M.plat.B / 2, pzS = cz + M.plat.B / 2;
const sB = M.step.B / 2, xS = pxE - M.step.n * M.step.gaz;      // stopa stepeništa na ivici platforme, vrh na xS
const jx1 = xS, jx0 = xS - M.jezgro.L;                          // jezgro se završava pod vrhom stepeništa
const zx1 = jx0, zx0 = jx0 - M.zid.Z;                           // zapadni zid stoji na oblozi (W79 str. 138)
const xA = jx0 + M.trem.raspon, ix1 = xA - M.zid.ante, ix0 = ix1 - M.zid.I; // ravan anti i istočni zid
const cN = cz - M.celaB / 2, cS = cz + M.celaB / 2, unN = cN + M.zid.S, unS = cS - M.zid.J;
const zStub = M.ster.B / 2 - 0.7, xP = (xA + xS) / 2, polS = M.celaB / 2 + 0.6;
const HR = { x: cx, z: cz, w: M.ster.L, d: M.ster.B };
const fmt = J.fmt, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const pal = ['#233f49', '#396970', '#42827d', '#7caf89', '#d0ce69', '#ffce38'], cuts = [0, .15, .4, 1, 2];
const sjaj = r => 1 - Math.exp(-r / 0.35); // poređenja / 100 m² po metru → svetlina 0..1 (stalna skala)

// ── ulaz iz adrese (ista podešavanja kao karta) ──
const Q = new URLSearchParams(location.search);
if (Q.get('mode')) $('mode').value = Q.get('mode');
if (Q.get('shape')) $('shape').value = Q.get('shape');
if (Q.get('size')) $('size').value = Q.get('size');
if (Q.get('w79')) $('omit79').checked = Q.get('w79') === '1';
const SUB = Q.get('sub') !== '0';

// ── renderer, scena, kamere ──
const canvas = $('scena');
const R = new T.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
R.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.15;
const S = new T.Scene(); S.background = new T.Color(0x070d10); S.fog = new T.FogExp2(0x070d10, 0.011);
const cam = new T.PerspectiveCamera(55, 1, 0.1, 700); cam.rotation.order = 'YXZ';
const orto = new T.OrthographicCamera(-1, 1, 1, -1, 1, 400); orto.position.set(CX, 200, CZ); orto.up.set(0, 0, -1); orto.lookAt(CX, 0, CZ);
S.add(new T.HemisphereLight(0x9cbcc6, 0x0a0f11, 0.28));

// ── deljene uniforme polja ──
const U = { uPolje: { value: null }, uOrig: { value: new T.Vector3(X0, 0, Z0) }, uVel: { value: new T.Vector3(X1 - X0, TOP, Z1 - Z0) }, uSjaj: { value: 1 }, uNisko: { value: new T.Color('#2f7470') }, uVisoko: { value: new T.Color('#ffd25a') } };
function poljeMat(p) {
  const m = new T.MeshStandardMaterial(p);
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying vec3 vPw;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvPw=(modelMatrix*vec4(transformed,1.0)).xyz;');
    sh.fragmentShader = 'varying vec3 vPw;\nuniform highp sampler3D uPolje;\nuniform vec3 uOrig;uniform vec3 uVel;uniform vec3 uNisko;uniform vec3 uVisoko;uniform float uSjaj;\n' +
      sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{vec3 q=(vPw-uOrig)/uVel;float b=0.0;if(all(greaterThanEqual(q,vec3(0.0)))&&all(lessThanEqual(q,vec3(1.0))))b=texture(uPolje,q).r;totalEmissiveRadiance+=mix(uNisko,uVisoko,b)*b*b*0.85*uSjaj;}');
  };
  return m;
}

// ── tlo: široka tama + karta polja (isti crtež kao 2D) ──
const tlo = new T.Mesh(new T.PlaneGeometry(700, 700).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0x0b1315, roughness: 1 }));
tlo.position.y = -0.02; S.add(tlo);
const PXM = 24, kc = document.createElement('canvas'); kc.width = (X1 - X0) * PXM; kc.height = (Z1 - Z0) * PXM;
const ktex = new T.CanvasTexture(kc); ktex.colorSpace = T.SRGBColorSpace; ktex.anisotropy = 4;
const karta = new T.Mesh(new T.PlaneGeometry(X1 - X0, Z1 - Z0).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: ktex, emissiveMap: ktex, emissive: 0xffffff, emissiveIntensity: 0.2, roughness: 1 }));
karta.position.set(CX, 0, CZ); S.add(karta);

// ── hram po mernim ravnima: svako telo nosi ključeve mernih ravni čiji pojas svetla zauzima ──
const hram = new T.Group(), ivice = [], tela = [], TELA = [], PREPREKE = [], STUBOVI = [];
const mat = (color, x = {}) => poljeMat(Object.assign({ color, roughness: 0.86, metalness: 0 }, x));
const kamen = mat(0x686b6c), K = {
  plat: mat(0x4d5254), ster: mat(0x6f7171), venac: mat(0x7b7c79), stepen: mat(0x77746c),
  jezgro: mat(0x8f7a5e, { transparent: true, opacity: 0.34, depthWrite: false }), kripta: mat(0x2c2622, { side: T.DoubleSide }),
  zid: mat(0x6e6a66), mermer: mat(0xb4b2aa, { roughness: 0.55 }), zelen: mat(0x4d6b5a, { roughness: 0.6 }), krov: mat(0x5c4a40),
  predvorje: mat(0x26343a, { transparent: true, opacity: 0.45, depthWrite: false })
};
const ivMat = new T.LineBasicMaterial({ color: 0xd6e8df, transparent: true, opacity: 0.38 });
const zlatoIv = new T.LineBasicMaterial({ color: 0xffd25a, transparent: true, opacity: 1, depthTest: false });
function telo(geo, k, m = kamen, o = {}) {
  const me = new T.Mesh(geo, m); if (o.p) me.position.set(...o.p); hram.add(me); tela.push(me);
  const l = new T.LineSegments(new T.EdgesGeometry(geo, 20), ivMat); l.position.copy(me.position); l.renderOrder = 4; hram.add(l); ivice.push(l);
  const t = { m: me, l, k, ime: o.ime || '', obloga: !!o.obloga }; TELA.push(t); return t;
}
const kutija = (x0, x1, y0, y1, z0, z1, k, m, o = {}) => telo(new T.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), k, m, Object.assign({ p: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2] }, o));
// ploča po obrisu u ravni (x, z), od y0 do y1
function ploca(pts, y0, y1, k, m, o) { const sh = new T.Shape(pts.map(([x, z]) => new T.Vector2(x, z))); const g = new T.ExtrudeGeometry(sh, { depth: y1 - y0, bevelEnabled: false }); g.rotateX(Math.PI / 2); g.translate(0, y1, 0); return telo(g, k, m, o); }
// prizma po preseku u ravni (z, y), izvučena po x od x0 do x1
function prizma(pts, x0, x1, k, m, o) { const sh = new T.Shape(pts.map(([z, y]) => new T.Vector2(-z, y))); const g = new T.ExtrudeGeometry(sh, { depth: x1 - x0, bevelEnabled: false }); g.rotateY(Math.PI / 2); g.translate(x0, 0, 0); return telo(g, k, m, o); }
const zasek = (x0, x1, z0, z1, xs) => [[x0, z0], [x1, z0], [x1, cz - sB], [xs, cz - sB], [xs, cz + sB], [x1, cz + sB], [x1, z1], [x0, z1]];
const POD = ['podijum_stereobat'];
// predvorje i platforma
kutija(pxE, pxE + 9, 0, 0.1, pzN, pzS, ['teren_3d_z'], K.predvorje, { ime: 'predvorje' });
ploca(zasek(pxW, pxE, pzN, pzS, xE), 0, Y.plat, ['platforma_temelj', ...POD], K.plat, { ime: 'platforma' });
// stereobat: sokl (1.–2. red), ortostat uvučen za zakošenje (3.–5.), venac (6.); zasečen za stepenište
ploca(zasek(xW, xE, zN, zS, xS), Y.plat, Y.sokl, ['sokl_donja_ivica', ...POD], K.ster, { ime: 'sokl', obloga: true });
{ const i = M.zakos; ploca([[xW + i, zN + i], [xE - i, zN + i], [xE - i, cz - sB], [xS, cz - sB], [xS, cz + sB], [xE - i, cz + sB], [xE - i, zS - i], [xW + i, zS - i]], Y.sokl, Y.ort, ['ortostat_iznad_zakosenja', 'ortostat_mreza', ...POD], K.ster, { ime: 'ortostat', obloga: true }); }
ploca(zasek(xW, xE, zN, zS, xS), Y.ort, Y.pod, POD, K.venac, { ime: 'venac', obloga: true });
// jezgro i kripta (vide se u preseku)
kutija(jx0, jx1, Y.plat, Y.jezgro, cz - M.jezgro.B / 2, cz + M.jezgro.B / 2, ['stereobat_jezgro'], K.jezgro, { ime: 'jezgro' });
{ const [a, b] = M.kripta, m0 = (unS - unN - a.B - M.pregrada - b.B) / 2, xk = ix0 - 1.0;
  kutija(xk - a.L, xk, Y.plat, Y.kripta, unN + m0, unN + m0 + a.B, ['kripta_prostorija_1'], K.kripta, { ime: 'kripta 1' });
  kutija(xk - b.L, xk, Y.plat, Y.kripta, unS - m0 - b.B, unS - m0, ['kripta_prostorija_2'], K.kripta, { ime: 'kripta 2' }); }
// stepenište: 18 gazišta od ivice platforme do vrha na xS; 19. visina je čelo venca (izlaz na podijum)
for (let i = 1; i <= M.step.n; i++) kutija(pxE - i * M.step.gaz, pxE - (i - 1) * M.step.gaz, 0, i * M.step.vis, cz - sB, cz + sB, ['stepeniste_istocno', 'stepeniste_18_gazista'], K.stepen, { ime: 'gazište ' + i });
// zidovi cele (severni i južni produženi u ante)
const zidY = [Y.pod, Y.zid], vrata = 3.0, vz = (unN + unS) / 2;
const zidovi = [
  kutija(zx0, xA, ...zidY, cN, unN, ['zid_severni'], K.zid, { ime: 'severni zid i anta' }),
  kutija(zx0, xA, ...zidY, unS, cS, ['zid_juzni'], K.zid, { ime: 'južni zid i anta' }),
  kutija(zx0, zx1, ...zidY, unN, unS, [], K.zid, { ime: 'zapadni zid (bez traga)' }),
  kutija(ix0, ix1, ...zidY, unN, vz - vrata / 2, ['zid_istocni'], K.zid, { ime: 'istočni zid' }),
  kutija(ix0, ix1, ...zidY, vz + vrata / 2, unS, ['zid_istocni'], K.zid, { ime: 'istočni zid' })];
kutija(ix0, ix1, Y.pod + 6, Y.zid, vz - vrata / 2, vz + vrata / 2, ['zid_istocni'], K.zid, { ime: 'nadvratnik' });
zidovi.forEach(t => { const b = new T.Box3().setFromObject(t.m); PREPREKE.push([b.min.x, b.max.x, b.min.z, b.max.z]); });
// bočni tremovi: devet mermernih stubova po strani, greda, kosi krov do zida; zapadni zid zatvara trem
const korakT = M.trem.raspon / M.trem.delova, TR = ['trem_bocni'];
[-1, 1].forEach(sg => {
  const zc = cz + sg * zStub, zo = cz + sg * (zStub + 0.45), zw = sg < 0 ? cN : cS;
  for (let j = 1; j < M.trem.delova; j++) { const x = jx0 + j * korakT; telo(new T.CylinderGeometry(M.stub.d / 2 * 0.86, M.stub.d / 2, M.stub.h, 16), ['mermerni_stub', ...TR], K.mermer, { p: [x, Y.pod + M.stub.h / 2, zc], ime: 'mermerni stub' }); STUBOVI.push([x, zc, M.stub.d / 2]); }
  kutija(jx0, xA, Y.stub, Y.stub + M.trem2, Math.min(zc - 0.3, zc + 0.3), Math.max(zc - 0.3, zc + 0.3), TR, K.zid, { ime: 'greda trema' });
  prizma([[zo, Y.stub + M.trem2], [zw, Y.trem - 0.28], [zw, Y.trem], [zo, Y.stub + M.trem2 + 0.25]], zx0, xA, TR, K.krov, { ime: 'krov trema' });
  const t = kutija(zx0, zx1, Y.pod, Y.trem, Math.min(zo, zw), Math.max(zo, zw), TR, K.zid, { ime: 'zapadni zid trema' });
  const b = new T.Box3().setFromObject(t.m); PREPREKE.push([b.min.x, b.max.x, b.min.z, b.max.z]);
});
// pročelje: šest zelenih stubova (prvo rešenje W79, sl. 5), greda i zabat nad celom i pronaosom
const PR = ['glavno_procelje'], osP = M.stubP.d + M.stubP.razmak;
for (let j = 0; j < M.stubP.n; j++) { const z = cz + (j - (M.stubP.n - 1) / 2) * osP; telo(new T.CylinderGeometry(M.stubP.d / 2 * 0.86, M.stubP.d / 2, M.stubP.h, 18), PR, K.zelen, { p: [xP, Y.pod + M.stubP.h / 2, z], ime: 'stub pročelja' }); STUBOVI.push([xP, z, M.stubP.d / 2]); }
kutija(xP - 0.45, xP + 0.45, Y.stubP, Y.zid, cz - polS, cz + polS, PR, K.zid, { ime: 'greda pročelja' });
prizma([[cz - polS, Y.zid], [cz + polS, Y.zid], [cz, Y.vrh]], zx0, xP + 0.45, PR, K.krov, { ime: 'krov i zabat' });
S.add(hram);

// ── igrač: blago osvetljen, nosi svoju svetiljku ──
const igrac = new T.Group();
const figura = new T.Mesh(new T.CapsuleGeometry(0.27, 1.15, 6, 12), new T.MeshStandardMaterial({ color: 0xf2e6cc, emissive: 0xffe0a8, emissiveIntensity: 0.35, roughness: 0.6 }));
figura.position.y = 0.85; igrac.add(figura);
const prsten = new T.Mesh(new T.RingGeometry(0.5, 0.62, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xffe0a8, transparent: true, opacity: 0.55 }));
prsten.position.y = 0.03; igrac.add(prsten);
const svetiljka = new T.PointLight(0xffe2b4, 30, 22, 1.7); svetiljka.position.y = 2.2; igrac.add(svetiljka);
S.add(igrac);
const hod = { x: 44, z: 50, y: 0, yaw: Math.atan2(34, 18), pitch: 0.1 };

// ── isticanje: polje mreže i visinski pojas ──
const istakni = new T.Group(); S.add(istakni);
const zlato = new T.LineBasicMaterial({ color: 0xffd25a, transparent: true, opacity: 0.9 });
function ocisti() { while (istakni.children.length) { const c = istakni.children.pop(); c.geometry.dispose(); } TELA.forEach(t => { t.l.material = ivMat; t.ist = false; }); if (window.__hram) window.__hram.istaknuto = null; }

// ── magla: meke čestice u vokselima ──
const quad = new T.PlaneGeometry(1, 1);
const maglaMat = new T.ShaderMaterial({
  uniforms: { uGain: { value: 1 }, uFogD: { value: 0.011 }, uNisko: U.uNisko, uVisoko: U.uVisoko },
  vertexShader: 'attribute vec3 aPos;attribute float aVel;attribute float aB;varying vec2 vU;varying float vB;varying float vD;\nvoid main(){vec4 mv=modelViewMatrix*vec4(aPos,1.0);mv.xy+=position.xy*aVel;vU=position.xy*2.0;vB=aB;vD=-mv.z;gl_Position=projectionMatrix*mv;}',
  fragmentShader: 'uniform float uGain;uniform float uFogD;uniform vec3 uNisko;uniform vec3 uVisoko;varying vec2 vU;varying float vB;varying float vD;\nvoid main(){float r=dot(vU,vU);if(r>1.0)discard;float a=(1.0-r);a=a*a*vB*uGain*exp(-vD*uFogD);gl_FragColor=vec4(mix(uNisko,uVisoko,vB),a);}',
  transparent: true, depthWrite: false, blending: T.AdditiveBlending
});
let magla = null, kroz = null;
const krozMat = maglaMat.clone(); krozMat.uniforms = { uGain: { value: 0 }, uFogD: maglaMat.uniforms.uFogD, uNisko: U.uNisko, uVisoko: U.uVisoko }; krozMat.depthTest = false;

// ── stanje polja ──
let F = null, uCropu = [], NX = X1 - X0, NZ = Z1 - Z0, brojCestica = 0;
function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function bbox(p) { let a = [1e9, 1e9, -1e9, -1e9]; p.forEach(([x, y]) => { a[0] = Math.min(a[0], x); a[1] = Math.min(a[1], y); a[2] = Math.max(a[2], x); a[3] = Math.max(a[3], y); }); return a; }
function celijaZa(x, z) { for (const k of uCropu) { const b = F.cells[k].bb; if (x >= b[0] && x <= b[2] && z >= b[1] && z <= b[3] && P.unutra(F.cells[k].p, x, z)) return k; } return -1; }
function opcije() { return { nodes: N, h: +$('size').value, hex: $('shape').value === 'hex', mode: $('mode').value, sub: SUB, omit79: $('omit79').checked, razvrstaj: $('razvrstaj').checked, dz: +$('dz').value, top: TOP }; }

function pojacaj() { const o = opcije(), sz = Math.min(9, Math.max(2.6, o.h * 0.75)), g = +$('magla').value * 3.4 * o.dz / sz * Math.max(1, sz / o.h); maglaMat.uniforms.uGain.value = g; krozMat.uniforms.uGain.value = pogled === 'odozgo' ? 0 : g * 0.5; }
function gradi() {
  const o = opcije(); $('sizeout').textContent = o.h + ' m';
  F = P.polje(o);
  F.cells.forEach(c => c.bb = bbox(c.p));
  uCropu = F.cells.map((c, k) => k).filter(k => { const b = F.cells[k].bb; return b[2] > X0 && b[0] < X1 && b[3] > Z0 && b[1] < Z1; });
  // 3D tekstura svetline (1 m × sloj × 1 m)
  const NY = F.S, data = new Uint8Array(NX * NY * NZ);
  for (let iz = 0; iz < NZ; iz++) for (let ix = 0; ix < NX; ix++) {
    const k = celijaZa(X0 + ix + 0.5, Z0 + iz + 0.5); if (k < 0) continue;
    for (let iy = 0; iy < NY; iy++) data[ix + iy * NX + iz * NX * NY] = Math.round(255 * sjaj(F.vox[k][iy]));
  }
  if (U.uPolje.value) U.uPolje.value.dispose();
  const t = new T.Data3DTexture(data, NX, NY, NZ); t.format = T.RedFormat; t.type = T.UnsignedByteType; t.minFilter = t.magFilter = T.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true;
  U.uPolje.value = t;
  // karta na tlu: isti crtež i iste boje kao Atlas 01
  const g = kc.getContext('2d'), m = (x, z) => [(x - X0) * PXM, (z - Z0) * PXM];
  g.fillStyle = '#0b1517'; g.fillRect(0, 0, kc.width, kc.height);
  const put = p => { g.beginPath(); p.forEach((q, i) => { const [a, b] = m(q[0], q[1]); i ? g.lineTo(a, b) : g.moveTo(a, b); }); g.closePath(); };
  uCropu.forEach(k => { put(F.cells[k].p); g.fillStyle = pal[cuts.filter(t => F.dens[k] > t).length]; g.fill(); g.strokeStyle = '#122931'; g.lineWidth = 2; g.stroke(); });
  g.strokeStyle = '#88a59d'; g.lineWidth = 1.2; g.setLineDash([10, 6]); N.slice(1).forEach(n => { put(n.p); g.stroke(); }); g.setLineDash([]);
  g.strokeStyle = '#faf4d6'; g.lineWidth = 3; put(N[0].p); g.stroke();
  ktex.needsUpdate = true;
  // čestice magle
  if (magla) { S.remove(magla); S.remove(kroz); magla.geometry.dispose(); }
  const r = rng(1979 + o.h * 7 + (o.hex ? 1 : 0)), poz = [], vel = [], sv = [];
  const sz = Math.min(9, Math.max(2.6, o.h * 0.75)), dz = F.dz;
  const n = Math.max(1, Math.round(o.h * o.h * dz * 2.2 / (sz * sz * sz)));
  uCropu.forEach(k => {
    const c = F.cells[k], b = c.bb;
    for (let s = 0; s < F.S; s++) {
      const v = F.vox[k][s]; if (v <= 0) continue; const br = sjaj(v);
      for (let j = 0; j < n; j++) {
        let x, z, t = 0; do { x = b[0] + r() * (b[2] - b[0]); z = b[1] + r() * (b[3] - b[1]); } while (!P.unutra(c.p, x, z) && ++t < 30);
        poz.push(x, (s + r()) * dz, z); vel.push(sz * (0.75 + 0.5 * r())); sv.push(br);
      }
    }
  });
  const ig = new T.InstancedBufferGeometry(); ig.index = quad.index; ig.attributes.position = quad.attributes.position;
  ig.setAttribute('aPos', new T.InstancedBufferAttribute(new Float32Array(poz), 3));
  ig.setAttribute('aVel', new T.InstancedBufferAttribute(new Float32Array(vel), 1));
  ig.setAttribute('aB', new T.InstancedBufferAttribute(new Float32Array(sv), 1));
  ig.instanceCount = brojCestica = vel.length;
  magla = new T.Mesh(ig, maglaMat); magla.frustumCulled = false; magla.renderOrder = 2; S.add(magla);
  kroz = new T.Mesh(ig, krozMat); kroz.frustumCulled = false; kroz.renderOrder = 3; S.add(kroz);
  pojacaj();
  // ploča: pojasevi
  const ukupno = F.counts[0];
  $('ukupno').textContent = '· ' + ukupno + J.t(' poređenja', ' comparisons') + (o.omit79 ? J.t(' bez W79', ' without W79') : '');
  $('ravni').innerHTML = F.ravni.length ? F.ravni.map((x, i) => '<button data-r="' + i + '"><span>' + esc(J.en ? x.ime_en : x.ime) + ' · ' + fmt(x.od) + '–' + fmt(x.do) + ' m</span><b>' + x.n + '</b></button>').join('') : '<p class="muted">' + J.t('U ovom sloju hram nema poređenja. Prostor ostaje taman.', 'The temple has no comparisons in this layer. Space stays dark.') + '</p>';
  const par = new URLSearchParams({ mode: o.mode, shape: o.hex ? 'hex' : 'sq', size: o.h, sub: SUB ? 1 : 0, w79: o.omit79 ? 1 : 0 });
  if (J.en) par.set('j', 'en');
  $('u2d').href = '../index.html?' + par;
  const urlPar = new URLSearchParams(par); if (pogled !== 'obilazak') urlPar.set('v', pogled);
  history.replaceState(null, '', '?' + urlPar);
  refreshLang();
  ocisti(); $('polje').innerHTML = J.t('Klikni na tlo ili hram da vidiš polje mreže i raspored njegovog svetla po visini.', 'Click the ground or temple to inspect a grid cell and its vertical light profile.');
  window.__hram = { F, uCropu, brojCestica, celijaZa, sjaj, gotovo: true };
}

// ── izbor polja: stub svetla po visini ──
function izaberi(x, z, y) {
  const k = celijaZa(x, z); ocisti(); if (k < 0) { $('polje').textContent = J.t('Van mreže: ovde nema objekta iz izbora.', 'Outside grid: no selected building here.'); return; }
  const c = F.cells[k], v = F.vox[k], zbir = v.reduce((a, b) => a + b, 0) * F.dz;
  const pts = []; c.p.forEach((q, i) => { const w = c.p[(i + 1) % c.p.length]; pts.push(q[0], 0.06, q[1], w[0], 0.06, w[1], q[0], 0.06, q[1], q[0], TOP, q[1], q[0], TOP, q[1], w[0], TOP, w[1]); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pts, 3)); istakni.add(new T.LineSegments(g, zlato));
  const W = 290, Hs = 120, mx = Math.max(...v, 0.01);
  let svg = '<svg width="' + W + '" height="' + Hs + '" viewBox="0 0 ' + W + ' ' + Hs + '"><rect width="100%" height="100%" fill="#0d1d22"/>';
  for (let s = 0; s < F.S; s++) { const yy = Hs - 14 - (s + 1) * (Hs - 22) / F.S, hh = (Hs - 22) / F.S - 0.6, ww = (W - 70) * v[s] / mx; svg += '<rect x="44" y="' + yy.toFixed(1) + '" width="' + ww.toFixed(1) + '" height="' + hh.toFixed(1) + '" fill="' + (v[s] > 0 ? '#ffce38' : '#233f49') + '" opacity="' + (0.25 + 0.75 * sjaj(v[s])).toFixed(2) + '"/>'; }
  [0, 6, 12, 18].forEach(m => { const yy = Hs - 14 - m * (Hs - 22) / TOP; svg += '<text x="38" y="' + (yy + 4).toFixed(1) + '" fill="#9fb4ae" font-size="10" text-anchor="end">' + m + ' m</text>'; });
  if (y != null) { const yy = Hs - 14 - Math.min(TOP, y) * (Hs - 22) / TOP; svg += '<path d="M44 ' + yy.toFixed(1) + 'h' + (W - 50) + '" stroke="#fff" stroke-dasharray="3 3"/>'; }
  svg += '<text x="44" y="' + (Hs - 2) + '" fill="#9fb4ae" font-size="10">' + J.t('poređenja / 100 m² po metru visine', 'comparisons / 100 m² per metre of height') + '</text></svg>';
  $('polje').innerHTML = '<b>' + fmt(F.dens[k], 3) + ' / 100 m²</b> ' + J.t('na karti · zbir po visini ', 'on map · vertical sum ') + fmt(zbir, 3) + '<br>' + J.t('Udeo obrisa: ', 'Footprint share: ') + c.parts.map(([i, w]) => esc(J.nodeName(N[i])) + ' ' + (w < .0005 ? J.t('&lt;0,05', '&lt;0.05') : fmt(w * 100, 1)) + ' %').join(', ') + svg;
  window.__hram.izbor = { k, dens: F.dens[k], zbir };
}
// tela koja pripadaju pojasu: ključ merne ravni sa istim nazivom pojasa; cela visina = ceo hram
function telaPojasa(ime) { if (ime === P.CELA[2]) return TELA.slice(); const kk = Object.keys(P.POJAS).filter(k => P.POJAS[k][2] === ime); return TELA.filter(t => t.k.some(k => kk.includes(k))); }
function pojas(i) {
  ocisti(); const x = F.ravni[i]; if (!x) return;
  const g = new T.EdgesGeometry(new T.BoxGeometry(HR.w + 0.4, Math.max(0.15, x.do - x.od), HR.d + 0.4)), l = new T.LineSegments(g, zlato);
  l.position.set(HR.x, (x.od + x.do) / 2, HR.z); istakni.add(l);
  const tt = telaPojasa(x.ime); tt.forEach(t => { t.l.material = zlatoIv; t.ist = true; });
  window.__hram.istaknuto = { ime: x.ime, tela: tt.length };
  $('polje').innerHTML = '<b>' + esc(J.en ? x.ime_en : x.ime) + '</b> · ' + fmt(x.od, 2) + '–' + fmt(x.do, 2) + ' m · ' + x.n + J.t(' poređenja', ' comparisons') + '<div>' + J.t('Telo: ', 'Body: ') + esc((J.en ? x.telo_en : x.telo) || '') + ' <span class="muted">(' + tt.length + J.t(' delova istaknuto', ' parts highlighted') + ')</span></div>' + x.redovi.map(r => '<div class="muted">' + esc(J.term(r[1])) + ' · ' + esc(J.term(r[2])) + ' = ' + esc(J.term(r[5])) + ' ' + esc(J.unit(r[6])) + ' · ' + esc(J.voice(r[4]).split(' [')[0]) + '</div>').join('');
}

// ── kretanje i pogledi ──
let pogled = 'obilazak'; const orb = { az: 0.95, pol: 1.08, r: 62, t: new T.Vector3(HR.x, 5, HR.z) };
const tasteri = {}; let zum = 1;
// tlo pod nogama: gazište, podijum, platforma ili teren
function visinaTla(x, z) {
  if (x > xS && x <= pxE && Math.abs(z - cz) <= sB) return M.step.vis * Math.min(M.step.n, Math.max(1, Math.ceil((pxE - x) / M.step.gaz - 1e-9)));
  if (x >= xW && x <= xE && z >= zN && z <= zS) return Y.pod;
  if (x >= pxW && x <= pxE && z >= pzN && z <= pzS) return Y.plat;
  return 0;
}
// korak je slobodan ako je pomak visine do 0,6 m naviše ili 0,95 m naniže i nema zida ni stuba
function slobodno(x, z, y) {
  const e = 0.3; if (x < X0 + 1 || x > X1 - 1 || z < Z0 + 1 || z > Z1 - 1) return false;
  const h = visinaTla(x, z), d = h - y; if (d > 0.6 || d < -0.95) return false;
  if (h < Y.pod - 0.01) return true;
  if (PREPREKE.some(([a, b, c, d]) => x > a - e && x < b + e && z > c - e && z < d + e)) return false;
  return !STUBOVI.some(([a, b, r]) => (x - a) ** 2 + (z - b) ** 2 < (r + e) ** 2);
}
function postavi(v) {
  if (v !== pogled) ocisti(); pogled = v; ['obilazak', 'hod', 'odozgo'].forEach(n => $('v-' + n).classList.toggle('on', n === v));
  canvas.classList.toggle('hod', v === 'hod'); figura.visible = prsten.visible = v !== 'hod';
  $('tasteri').classList.toggle('on', v === 'hod' && matchMedia('(pointer:coarse), (max-width:760px)').matches);
  $('pomoc').textContent = v === 'hod'
    ? J.t('W A S D ili strelice · Shift brže · prevuci za pogled · klik na tlo bira polje', 'W A S D or arrows · Shift faster · drag to look · click ground to pick a cell')
    : v === 'odozgo'
      ? J.t('Isti prizor kao karta u Atlasu 01 · sever gore · točkić za blizinu', 'Same view as the Atlas 01 map · north up · scroll to zoom')
      : J.t('Prevuci za okret · točkić za blizinu · klik na tlo bira polje', 'Drag to orbit · scroll to zoom · click ground to pick a cell');
  maglaMat.uniforms.uFogD.value = v === 'odozgo' ? 0 : 0.011; S.fog.density = v === 'odozgo' ? 0 : 0.011; krozMat.uniforms.uGain.value = v === 'odozgo' ? 0 : maglaMat.uniforms.uGain.value * 0.5;
  const o = opcije(), par = new URLSearchParams({ mode: o.mode, shape: o.hex ? 'hex' : 'sq', size: o.h, sub: SUB ? 1 : 0, w79: o.omit79 ? 1 : 0 });
  if (J.en) par.set('j', 'en');
  if (v !== 'obilazak') par.set('v', v);
  history.replaceState(null, '', '?' + par);
  refreshLang();
}
['obilazak', 'hod', 'odozgo'].forEach(n => $('v-' + n).onclick = () => postavi(n));
addEventListener('keydown', e => { if (e.target.tagName === 'SELECT' || e.target.tagName === 'INPUT') return; tasteri[e.key.toLowerCase()] = true; if (pogled === 'hod' && e.key.startsWith('Arrow')) e.preventDefault(); });
addEventListener('keyup', e => { tasteri[e.key.toLowerCase()] = false; });
document.querySelectorAll('#tasteri button').forEach(b => { const k = b.dataset.k; b.onpointerdown = e => { e.preventDefault(); tasteri[k] = true; }; b.onpointerup = b.onpointerleave = b.onpointercancel = () => tasteri[k] = false; });

const pokazivaci = new Map(); let pocetak = null, razmak = 0;
canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); pokazivaci.set(e.pointerId, [e.clientX, e.clientY]); pocetak = [e.clientX, e.clientY, performance.now()]; if (pokazivaci.size === 2) { const [a, b] = [...pokazivaci.values()]; razmak = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
canvas.addEventListener('pointermove', e => {
  const p = pokazivaci.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; pokazivaci.set(e.pointerId, [e.clientX, e.clientY]);
  if (pokazivaci.size === 2) { const [a, b] = [...pokazivaci.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (razmak) priblizi(razmak / d); razmak = d; return; }
  if (pogled === 'obilazak') { orb.az -= dx * 0.006; orb.pol = Math.min(1.5, Math.max(0.12, orb.pol - dy * 0.005)); }
  else if (pogled === 'hod') { hod.yaw -= dx * 0.004; hod.pitch = Math.min(1.2, Math.max(-1.2, hod.pitch - dy * 0.004)); }
});
const pusti = e => { pokazivaci.delete(e.pointerId); razmak = 0; if (pocetak && Math.hypot(e.clientX - pocetak[0], e.clientY - pocetak[1]) < 6 && performance.now() - pocetak[2] < 450) klik(e); pocetak = null; };
canvas.addEventListener('pointerup', pusti); canvas.addEventListener('pointercancel', e => { pokazivaci.delete(e.pointerId); razmak = 0; pocetak = null; });
canvas.addEventListener('wheel', e => { e.preventDefault(); priblizi(Math.exp(e.deltaY * 0.001)); }, { passive: false });
function priblizi(f) { if (pogled === 'obilazak') orb.r = Math.min(170, Math.max(10, orb.r * f)); else if (pogled === 'odozgo') zum = Math.min(4, Math.max(0.5, zum / f)); }
const ray = new T.Raycaster();
function klik(e) {
  const r = canvas.getBoundingClientRect(), v = new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
  ray.setFromCamera(v, pogled === 'odozgo' ? orto : cam);
  const h = ray.intersectObjects([...tela, karta, tlo], false)[0]; if (h) izaberi(h.point.x, h.point.z, h.point.y);
}

function korak(dt) {
  if (pogled !== 'hod') return;
  const sp = (tasteri.shift ? 9 : 4.2) * dt, f = (tasteri.w || tasteri.arrowup ? 1 : 0) - (tasteri.s || tasteri.arrowdown ? 1 : 0), s = (tasteri.d || tasteri.arrowright ? 1 : 0) - (tasteri.a || tasteri.arrowleft ? 1 : 0);
  if (!f && !s) return;
  const sy = Math.sin(hod.yaw), cy = Math.cos(hod.yaw), dx = (-sy * f + cy * s) * sp, dz = (-cy * f - sy * s) * sp;
  const y = visinaTla(hod.x, hod.z); if (slobodno(hod.x + dx, hod.z, y)) hod.x += dx; if (slobodno(hod.x, hod.z + dz, visinaTla(hod.x, hod.z))) hod.z += dz;
}
function okvir() {
  const w = canvas.clientWidth, h = canvas.clientHeight; if (canvas.width !== Math.round(w * R.getPixelRatio()) || canvas.height !== Math.round(h * R.getPixelRatio())) R.setSize(w, h, false);
  cam.aspect = w / h; cam.updateProjectionMatrix();
  const a = w / h, mw = (X1 - X0) / 2 + 4, mh = (Z1 - Z0) / 2 + 4, s = Math.max(mw / a, mh) / zum;
  orto.left = -s * a; orto.right = s * a; orto.top = s; orto.bottom = -s; orto.updateProjectionMatrix();
}
let pre = performance.now();
function petlja(t) {
  const dt = Math.min(0.05, (t - pre) / 1000); pre = t; korak(dt);
  hod.y += (visinaTla(hod.x, hod.z) - hod.y) * Math.min(1, dt * 8);
  igrac.position.set(hod.x, hod.y, hod.z);
  if (pogled === 'hod') { cam.position.set(hod.x, hod.y + 1.65, hod.z); cam.rotation.set(hod.pitch, hod.yaw, 0); svetiljka.intensity = 26; }
  else { cam.position.set(orb.t.x + orb.r * Math.sin(orb.pol) * Math.sin(orb.az), orb.t.y + orb.r * Math.cos(orb.pol), orb.t.z + orb.r * Math.sin(orb.pol) * Math.cos(orb.az)); cam.lookAt(orb.t); svetiljka.intensity = 30; }
  const presek = $('presek').checked, kon = $('konture').checked;
  TELA.forEach(t => { t.m.visible = pogled !== 'odozgo' && !(presek && t.obloga); t.l.visible = t.ist || (t.m.visible && kon); });
  U.uSjaj.value = +$('magla').value > 0 ? 1 : 0.5; magla.visible = kroz.visible = +$('magla').value > 0;
  okvir(); R.render(S, pogled === 'odozgo' ? orto : cam);
  requestAnimationFrame(petlja);
}

// ── ploča ──
const refreshLang = J.apply02(() => { const o = opcije(), p = { mode: o.mode, shape: o.hex ? 'hex' : 'sq', size: o.h, sub: SUB ? 1 : 0, w79: o.omit79 ? 1 : 0 }; if (pogled !== 'obilazak') p.v = pogled; return p; });
let ceka = 0; const obnovi = () => { cancelAnimationFrame(ceka); ceka = requestAnimationFrame(gradi); };
['mode', 'shape', 'size', 'omit79', 'razvrstaj', 'dz'].forEach(id => $(id).addEventListener('input', obnovi));
$('magla').addEventListener('input', pojacaj);
$('ravni').addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (b) pojas(+b.dataset.r); });
$('png').onclick = () => { R.render(S, pogled === 'odozgo' ? orto : cam); const a = document.createElement('a'); a.href = canvas.toDataURL('image/png'); a.download = 'Hram-3D.png'; a.click(); };
const uzak = () => matchMedia('(max-width:760px)').matches;
function zatvori(z) { $('ploca').classList.toggle('zatvoren', z); $('otvori').style.display = z || uzak() ? 'block' : 'none'; $('otvori').textContent = z ? J.t('☰ Podešavanja', '☰ Settings') : J.t('✕ Zatvori', '✕ Close'); }
$('v-zatvori').onclick = () => zatvori(true);
$('otvori').onclick = () => zatvori(!$('ploca').classList.contains('zatvoren'));
zatvori(uzak());
window.__hramApi = { postavi, izaberi, pojas, hod, orb, gradi, visinaTla, slobodno, telaPojasa, korak,
  tela: () => TELA.map(t => { const b = new T.Box3().setFromObject(t.m); return { ime: t.ime, k: t.k, obloga: t.obloga, min: b.min.toArray(), max: b.max.toArray() }; }) };
gradi(); postavi(Q.get('v') && ['obilazak', 'hod', 'odozgo'].includes(Q.get('v')) ? Q.get('v') : 'obilazak'); requestAnimationFrame(petlja);
})();
