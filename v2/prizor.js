// Romulijana · Hod — prizor za šetnju: ista tela, ista građa i istih šest materijalizacija kao na listu (list/list.js),
// složeni kao modul koji se crta svaki kadar. Pravila izgleda su u ART_BIBLE.md; ovde se ništa ne dodaje slici.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { GRADJA, NIVO, hodMaterijal, SRAFURA, DODIR_U } from './gradja.js';
import { uPrizoru, teren } from './hodac.js';
import { poljeDodira, poljeDodiraPostupno } from './dodir.js';

export const DAN = 122;              // 1. maj 305. po julijanskom = 2. maj proleptički gregorijanski
export const SIRINA = 43.899206;     // W66
export const MAT = [
  { id: 1, ime: 'Kamen', en: 'Stone', red: 'Sve stoji, a vidi se šta je šta: slog je nađeno, glatko je dopuna iz mere u izvoru, belo sa šrafurom je pretpostavka, cinober je visina do koje je zid nađen.',
    red_en: 'Everything stands, and you can tell what is what: coursed masonry is what was found, smooth is completion from a measure in a source, white with hatching is conjecture, the vermilion line is the height to which the wall survives.' },
  { id: 2, ime: 'Nađeno', en: 'Found', red: 'Samo ono što je očuvano na terenu, do visine koju daje izvor. Bleda masa je nosač bez nalaza. Što nije nađeno, ne nosi te.',
    red_en: 'Only what survives on site, up to the height a source gives. The pale mass is a carrier without a find. What was not found does not carry you.',
    sken: 'Veliki hram je ovde 3D snimak današnjeg stanja: snimio dr Bojan Popović, Arheološki institut, decembra 2026. Mreža je bez boje, pa je površina račun, ne fotografija.',
    sken_en: 'The Large Temple is shown here as a 3D scan of its present state, recorded by Dr Bojan Popović, Institute of Archaeology, December 2026. The mesh has no colour, so the surface is computed, not photographed.' },
  { id: 3, ime: 'Gips', en: 'Plaster', red: 'Ista tela bez građe: masa i sunce.', red_en: 'The same bodies without material: mass and sun.' },
  { id: 4, ime: 'Crtež', en: 'Drawing', red: 'Tuš na papiru. Šrafura je strana okrenuta od sunca, ukrštena šrafura je senka.', red_en: 'Ink on paper. Hatching is the side turned from the sun, cross-hatching is cast shadow.' },
  { id: 5, ime: 'Znanje', en: 'Knowledge', red: 'Tamno je nađeno, srednje izvedeno, svetlo pretpostavka. Pruge: visina nije izmerena na tom mestu.',
    red_en: 'Dark is found, middle is derived, light is conjecture. Stripes: the height was not measured at that spot.' },
  { id: 6, ime: 'Opažaj', en: 'Perception', red: 'Boja je ono što se sa tvog mesta vidi. Veliki hram i stariji bedem naziru se plavo kroz sve što ih zaklanja.',
    red_en: 'Colour is what can be seen from where you stand. The Large Temple and the older rampart show through in blue wherever something hides them.' }
];
export const STANJA = {
  stoji: { sr: 'stoji', en: 'standing' },
  kule: { sr: 'kurtine porušene, kule stoje', en: 'curtains demolished, towers standing' },
  srusen: { sr: 'srušen', en: 'demolished' }
};
const ZN = { N: '#1f3d4d', I: '#5f93a6', H: '#c5d5d3', P: '#dcd6c6' };
const DUH = ['L.U.1', 'L.H.V'];      // slojevi koji se naziru kroz zaklon, svaki za sebe: hram se nazire i kroz stariju kulu

export function sunce(dan, sat, sirinaDeg) {
  const r = Math.PI / 180, fi = sirinaDeg * r;
  const dek = 23.44 * r * Math.sin(2 * Math.PI * (284 + dan) / 365);
  const H = 15 * r * (sat - 12);
  const vis = Math.asin(Math.sin(fi) * Math.sin(dek) + Math.cos(fi) * Math.cos(dek) * Math.cos(H));
  const az = Math.atan2(-Math.sin(H) * Math.cos(dek), Math.cos(fi) * Math.sin(dek) - Math.sin(fi) * Math.cos(dek) * Math.cos(H));
  return { vis, az, pravac: new THREE.Vector3(Math.sin(az) * Math.cos(vis), Math.sin(vis), -Math.cos(az) * Math.cos(vis)) };
}

// adrese tela (javna kopija ih prepisuje: hod/alati/javno.cjs)
const OPIS_TELA = './podaci/tela.json', GLB_TELA = './podaci/tela.glb';
// 3D snimak današnjeg stanja (tela.json → sken): javna kopija ga nosi samo uz odluku hod_sken (hod/alati/javno.cjs prepisuje adresu); bez ključa sken ništa se ne traži
const KOREN_SKENA = './podaci/';
const GRADJA_SKENA = { sken_kamen: GRADJA.zid_neopisan, tlo: GRADJA.tlo };
// pusti stranu da nacrta stanje i primi taster; poruka umesto tajmera, jer se tajmeri u nizu i u pozadinskom listu usporavaju
const dah = () => new Promise(r => { const k = new MessageChannel(); k.port1.onmessage = () => { k.port1.close(); r(); }; k.port2.postMessage(0); });

// napredak(faza, udeo): 'tela' sa udelom 0–1 dok stižu, 'prizor' dok se slaže; ulazni list to ispisuje pod dugmetom.
// m je stanje prizora sa kojim se polazi: po njemu se bira program senčenja koji se prevodi prvi.
export async function prizor({ sat = 9.5, mob = false, sredina = [40, -10], pola = 138, dodir: DODIR_NA = true, m: M0 = 1, napredak = () => {} } = {}) {
  const SU = sunce(DAN, sat, SIRINA);
  const renderer = new THREE.WebGLRenderer({ antialias: true, stencil: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
  const DPR = Math.min(devicePixelRatio || 1, 1.5);
  const scene = new THREE.Scene();
  const NEBO_H = new THREE.Color(0.80, 0.83, 0.86), NEBO_Z = new THREE.Color(0.30, 0.43, 0.61);
  const MAGLA = 0.0021, GIPS_H = new THREE.Color(0.70, 0.70, 0.68);
  scene.fog = new THREE.FogExp2(NEBO_H.clone(), MAGLA);
  const camera = new THREE.PerspectiveCamera(55, 16 / 9, 0.12, 6000);
  camera.rotation.order = 'YXZ';

  const nebo = new THREE.Mesh(new THREE.SphereGeometry(4000, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uH: { value: NEBO_H }, uZ: { value: NEBO_Z }, uS: { value: SU.pravac }, uPapir: { value: 0 }, uNacin: { value: 0 } },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 uH; uniform vec3 uZ; uniform vec3 uS; uniform float uPapir; uniform int uNacin; varying vec3 vD;
      void main(){ vec3 d = normalize(vD); float t = pow(clamp(d.y, 0.0, 1.0), 0.62);
        vec3 c = mix(uH, uZ, t); float s = max(dot(d, normalize(uS)), 0.0);
        c += vec3(1.0, 0.93, 0.8) * (pow(s, 600.0) * 6.0 + pow(s, 12.0) * 0.18);
        c = mix(c, uH, step(d.y, 0.0));
        if (uNacin == 1) c = mix(vec3(0.70, 0.70, 0.68), vec3(0.44, 0.45, 0.47), t);
        if (uNacin == 2) c = vec3(0.90, 0.87, 0.80);
        gl_FragColor = vec4(mix(c, vec3(40.0), uPapir), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }));
  scene.add(nebo);
  const SUN_I = 4.9, NEB_I = 1.65;
  const sunSvetlo = new THREE.DirectionalLight(new THREE.Color(1.0, 0.95, 0.86), SUN_I);
  const nebSvetlo = new THREE.HemisphereLight(new THREE.Color(0.70, 0.79, 0.94), new THREE.Color(0.68, 0.62, 0.52), NEB_I);
  sunSvetlo.castShadow = true;
  scene.add(sunSvetlo, sunSvetlo.target, nebSvetlo);
  const sr = new THREE.Vector3(sredina[0], 0, sredina[1]);
  sunSvetlo.position.copy(sr).addScaledVector(SU.pravac, 600); sunSvetlo.target.position.copy(sr);
  const sc = sunSvetlo.shadow.camera; sc.left = -pola; sc.right = pola; sc.top = pola; sc.bottom = -pola; sc.near = 100; sc.far = 1200; sc.updateProjectionMatrix();
  sunSvetlo.shadow.mapSize.set(mob ? 2048 : 4096, mob ? 2048 : 4096); sunSvetlo.shadow.bias = -0.0006; sunSvetlo.shadow.normalBias = 0.08; sunSvetlo.shadow.radius = 1;

  const tloMat = hodMaterijal({ gradja: GRADJA.tlo, nivo: 0 });
  const tlo = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000, 200, 200).rotateX(-Math.PI / 2), tloMat);
  tlo.receiveShadow = true; tlo.position.y = -0.01; scene.add(tlo);

  const duhMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.08, 0.16, 0.36), transparent: true, opacity: 0.30, depthFunc: THREE.GreaterDepth, depthWrite: false, fog: false, side: THREE.DoubleSide,
    stencilWrite: true, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc, stencilZPass: THREE.ReplaceStencilOp });
  const maskaMat = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, depthFunc: THREE.LessEqualDepth, fog: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2,
    stencilWrite: true, stencilRef: 1, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp });
  const tusMat = new LineMaterial({ color: 0x000000, linewidth: 1.5, fog: false });

  // merna letva od 2 m, podeljena na 50 cm: jedina mera čoveka u prizoru
  const letve = new THREE.Group(); scene.add(letve);
  function letva(x, z) {
    const g = new THREE.Group();
    for (let i = 0; i < 4; i++) { const d = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.5, 0.07), new THREE.MeshStandardMaterial({ color: i % 2 ? 0xf2efe6 : 0x26262a, roughness: 0.82 })); d.position.y = 0.25 + i * 0.5; d.castShadow = true; g.add(d); }
    g.position.set(x, 0, z); letve.add(g); return g;
  }

  // opis tela i sama tela traže se odjednom; udeo se meri prema veličini iz opisa (odgovor stiže sabijen, pa zaglavlje ne daje pravu dužinu)
  let T = null; napredak('tela', 0);
  const stizu = new GLTFLoader().loadAsync(GLB_TELA, e => { const sve = (T && T.glb && T.glb.bajtova) || 0; if (sve) napredak('tela', Math.min(1, e.loaded / sve)); });
  stizu.catch(() => {});      // greška se javlja na await ispod, ne kao neuhvaćeno obećanje
  T = await (await fetch(OPIS_TELA)).json();
  // snimak: opis i gruba mreža (sudar, račun, prvi prikaz) stižu uporedo sa telima; fina mreža se traži tek kad se uđe u Nađeno
  const skenStize = T.sken ? Promise.all([fetch(KOREN_SKENA + T.sken.opis).then(r => r.json()), new GLTFLoader().loadAsync(KOREN_SKENA + T.sken.sudar)]).catch(e => { console.warn('snimak nije stigao: ' + e.message); return null; }) : null;
  // tlo van bedema prati reljef okoline (DEM 100 m); unutra i 30 m oko bedema ostaje ravan datum
  const visinaTla = teren(T.teren);
  { const p = tlo.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, visinaTla(p.getX(i), p.getZ(i))); p.needsUpdate = true; tlo.geometry.computeVertexNormals(); }
  const gltf = await stizu;
  napredak('prizor'); await dah();
  gltf.scene.updateMatrixWorld(true);
  const linTip = { izmereno_na_mestu: 0, uopsteno: 1, donja_granica: 1, analogija: 1, procena: 1 };
  const tela = [];
  const mreze = []; gltf.scene.traverse(o => { if (o.isMesh) mreze.push(o); });      // ivice se dodaju telima, pa se spisak pravi pre toga
  mreze.forEach(o => {
    const a = o.userData, g = GRADJA[a.gradja] ?? 0, n = NIVO[a.nivo] ?? 2;
    o.material = hodMaterijal({ gradja: g, nivo: n, linY: a.nivo === 'N' && a.linija ? a.do : null, linTip: linTip[a.linija] ?? 0,
      soklDo: a.sokl_do || 0, red: a.red || 0.2315, zn: ZN[a.nivo] || ZN.H, pruge: a.nivo === 'N' && a.linija && a.linija !== 'izmereno_na_mestu',
      od: a.od || 0, do: a.do || 0, bojeTemena: !!o.geometry.attributes.color,
      dodirSloj: (a.od || 0) >= 3, dodirOd: a.od || 0, dodirPod: /stereobat|stepenište|jezgro|temelj|žrtvenik/.test(a.deo || '') ? 2 : /pod dvorišta|prag|plinte|traka glavne ulice/.test(a.deo || '') ? 1 : 0 });
    o.castShadow = true; o.receiveShadow = true;
    const iv = new LineSegments2(new LineSegmentsGeometry().fromEdgesGeometry(new THREE.EdgesGeometry(o.geometry, 30)), tusMat); iv.visible = false; o.add(iv);
    tela.push({ mesh: o, meta: a, ivice: iv });
  });
  scene.add(gltf.scene);

  // trouglovi tela u koordinatama sveta: isti niz čitaju sudar, račun vidljivosti i polje dodira
  const trouglovi = mreze => { let n = 0; for (const o of mreze) n += (o.geometry.index || o.geometry.attributes.position).count;
    const out = new Float32Array(n * 3), v = new THREE.Vector3(); let k = 0;
    for (const o of mreze) { const p = o.geometry.attributes.position, ix = o.geometry.index, m = ix ? ix.count : p.count;
      for (let i = 0; i < m; i++, k += 3) { v.fromBufferAttribute(p, ix ? ix.getX(i) : i).applyMatrix4(o.matrixWorld); out[k] = v.x; out[k + 1] = v.y; out[k + 2] = v.z; } }
    return out; };
  const soup = tela.map(({ mesh }) => ({ pos: trouglovi([mesh]), od: mesh.userData.od || 0, do: mesh.userData.do }));

  // 3D snimak današnjeg stanja: svako telo snimka je grupa mreža sa jednom građom. Gruba mreža ulazi u isti niz trouglova
  // kao tela modela (sudar, račun vidljivosti, polje dodira), a fina je zameni samo na slici.
  const api = { izmena: null }; let sken = null;
  const SO = skenStize && await skenStize;
  if (SO) {
    const [opis, gruba] = SO; gruba.scene.updateMatrixWorld(true);
    const delovi = opis.tela.map((a, i) => {
      const mat = hodMaterijal({ gradja: GRADJA_SKENA[a.gradja] ?? GRADJA.zid_neopisan, nivo: NIVO.N, zn: ZN.N, dodirPod: 3, bojeTemena: true });
      const grupa = new THREE.Group(); grupa.material = mat; grupa.visible = false; scene.add(grupa);
      const primi = cvor => { const ms = []; cvor.traverse(o => { if (o.isMesh) ms.push(o); }); for (const o of ms) { o.material = mat; o.castShadow = true; o.receiveShadow = true; } grupa.add(cvor); return ms; };
      const ms = primi(gruba.scene.children[0]);      // add() vadi čvor iz scene snimka, pa je sledeći opet prvi
      tela.push({ mesh: grupa, meta: a, ivice: null }); soup.push({ pos: trouglovi(ms), od: 0, do: 0 });      // od = do: snimak ne ulazi u polje dodira (nije prizma nad osnovom)
      return { grupa, primi };
    });
    // šta snimak zamenjuje u Nađenom: sva tela hrama iz modela osim otiska žrtvenika (žrtvenik je van snimka)
    for (const t of tela) if (!t.meta.sken && t.meta.cvor === opis.cvor && t.meta.deo !== 'žrtvenik otisak') t.meta.sken_menja = true;
    let fina = null;
    sken = { opis, stigla: false, ms: null,
      trazi() {
        if (!fina) { const t0 = performance.now();
          fina = new GLTFLoader().loadAsync(KOREN_SKENA + T.sken.fina).then(g => {
            g.scene.updateMatrixWorld(true);
            delovi.forEach(d => { const stari = d.grupa.children.slice(); d.primi(g.scene.children[0]); for (const s of stari) { d.grupa.remove(s); s.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); } });
            sken.stigla = true; sken.ms = Math.round(performance.now() - t0); renderer.shadowMap.needsUpdate = true; if (api.izmena) api.izmena();
          }).catch(e => { console.warn('fina mreža snimka nije stigla: ' + e.message); }); }
        return fina; } };
  }
  // polje dodira: jedno po skupu tela u prizoru (najviše četiri: Nađeno i tri stanja starijeg bedema), računa se kad zatreba
  const polja = new Map(); let okvirPolja = null; const dodirMs = {};
  const N_POLJA = mob ? 1024 : 2048;
  function cuvajPolje(kljuc, r, t0) {
    if (!okvirPolja) okvirPolja = [r.x0, r.z0, r.strana];
    const tx = new THREE.DataTexture(r.podaci, r.n, r.n, THREE.RGBAFormat, THREE.UnsignedByteType);
    tx.magFilter = tx.minFilter = THREE.LinearFilter; tx.wrapS = tx.wrapT = THREE.ClampToEdgeWrapping; tx.colorSpace = THREE.NoColorSpace; tx.needsUpdate = true;
    const p = { tx, r }; polja.set(kljuc, p); dodirMs[kljuc] = +(performance.now() - t0).toFixed(0); return p;
  }
  const kljucZa = (m, stariji) => m === 2 ? 'N' : 'S' + stariji;
  // polje za polazno stanje, u koracima: strana ne staje dok se računa (pri promeni stanja polje se računa odjednom, kao i pre)
  async function dodirUnapred(m, stariji) {
    const kljuc = kljucZa(m, stariji); if (polja.has(kljuc)) return;
    const t0 = performance.now(), akt = Uint8Array.from(tela, t => uPrizoru(t.meta, m, stariji) ? 1 : 0);
    const r = await poljeDodiraPostupno(soup, akt, { n: N_POLJA, okvir: okvirPolja }, dah);
    if (!polja.has(kljuc)) cuvajPolje(kljuc, r, t0);
  }
  function dodir(kljuc) {
    let p = polja.get(kljuc);
    if (!p) {
      const t0 = performance.now(), akt = Uint8Array.from(tela, t => t.mesh.visible ? 1 : 0);
      p = cuvajPolje(kljuc, poljeDodira(soup, akt, { n: N_POLJA, okvir: okvirPolja }), t0);
    }
    DODIR_U.uDodir.value = p.tx; DODIR_U.uDodirOkvir.value.set(p.r.x0, p.r.z0, 1 / p.r.strana, 0);
    return p.r;
  }

  let composer, izlazPass, srafPass;
  function velicina(w, h) {
    renderer.setPixelRatio(DPR); renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.fov = w / h < 1 ? 70 : 55; camera.updateProjectionMatrix();
    tusMat.resolution.set(w, h);
    if (!composer) {
      composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(w * DPR, h * DPR, { type: THREE.HalfFloatType, samples: mob ? 0 : 4 }));
      srafPass = new ShaderPass(SRAFURA); srafPass.uniforms.uPx.value = DPR;
      srafPass.uniforms.uRef.value = 0.90 / Math.PI * (SUN_I * 0.95 * Math.sin(SU.vis) + NEB_I * 0.73);
      izlazPass = new OutputPass();
      composer.addPass(new RenderPass(scene, camera)); composer.addPass(srafPass); composer.addPass(izlazPass);
    }
    composer.setPixelRatio(DPR); composer.setSize(w, h);
  }

  // šta je od tela u prizoru za dato stanje; vraća true ako se skup tela promenio (tada sudar i senka prate)
  let kljucTela = '';
  function vidljivost(m, stariji) {
    for (const t of tela) {
      const v = uPrizoru(t.meta, m, stariji);
      t.mesh.visible = v; t.mesh.castShadow = v;
      if (t.ivice) t.ivice.visible = v && m === 4;
    }
    const k = kljucZa(m, stariji); const novo = k !== kljucTela; kljucTela = k; return novo;
  }
  function primeni(m, stariji) {
    const novo = vidljivost(m, stariji);
    for (const t of tela) t.mesh.material.userData.u.uM.value = m;
    tloMat.userData.u.uM.value = m;
    const crtez = m === 4;
    nebo.material.uniforms.uPapir.value = crtez ? 1 : 0;
    scene.fog.density = crtez || m === 5 ? 0 : MAGLA;
    scene.fog.color.copy(m === 3 ? GIPS_H : NEBO_H);
    nebo.material.uniforms.uNacin.value = m === 3 ? 1 : m === 5 ? 2 : 0;
    renderer.toneMappingExposure = m === 3 ? 0.80 : 1.0;
    srafPass.enabled = crtez; izlazPass.enabled = !crtez;
    if (novo) renderer.shadowMap.needsUpdate = true;
    if (m === 2 && sken) sken.trazi();
    if (DODIR_NA) { dodir(kljucTela); DODIR_U.uDodirJ.value = m === 5 ? 0.5 : 1; } else DODIR_U.uDodirJ.value = 0;
    return novo;
  }
  // Prevođenje senčenja van glavne niti (KHR_parallel_shader_compile; bez njega isto što i pre: čeka se u prvom kadru).
  // Program zavisi od mete crtanja: kroz composer se crta u metu bez tonskog preslikavanja, a Opažaj pravo na ekran.
  // Prevođenje programa za polazno stanje kreće čim je prizor složen (dno ove funkcije), pa teče uporedo sa sudarom i poljem dodira.
  // pripremi(m, stariji) dočeka polje i taj program; drugi program se posle toga prevodi u pozadini, da prvi prelaz ne zakoči kadar.
  const prevedi = naEkran => { renderer.setRenderTarget(naEkran ? null : composer.renderTarget1); const o = renderer.compileAsync(scene, camera); renderer.setRenderTarget(null); return o; };
  let prvoPrevodjenje = null, tPrevodjenja = 0, prevedenoZa = 0;
  async function pripremi(m, stariji) {
    const t0 = performance.now();
    if (DODIR_NA) await dodirUnapred(m, stariji);
    const tD = performance.now();
    await ((m === 6) === (M0 === 6) ? prvoPrevodjenje : prevedi(m === 6));
    prevedenoZa = Math.round(performance.now() - tPrevodjenja);
    setTimeout(() => { prevedi(m !== 6).catch(() => {}); }, 2500);
    return { dodir_ms: Math.round(tD - t0), cekanje_sencenja_ms: Math.round(performance.now() - tD), sencenje_od_slaganja_ms: prevedenoZa };
  }
  function crtaj(m) {
    if (m !== 6) { composer.render(); return; }
    // Opažaj: prvo prizor, pa ista tela još jednom samo tamo gde su iza nečega (dubina veća od već upisane)
    renderer.setRenderTarget(null); renderer.render(scene, camera);
    const pv = [nebo.visible, tlo.visible, renderer.autoClear, scene.fog];
    nebo.visible = false; tlo.visible = false; letve.visible = false; renderer.autoClear = false; scene.fog = null;
    const bio = tela.map(t => t.mesh.visible);
    for (const sloj of DUH) {
      tela.forEach((t, i) => { t.mesh.visible = bio[i] && t.meta.cvor === sloj; });
      if (!tela.some(t => t.mesh.visible)) continue;
      renderer.clearStencil();
      // gde je sloj sam vidljiv, ne boji se: šablon beleži njegove vidljive piksele; zaklonjeno boji piksel jednom
      scene.overrideMaterial = maskaMat; renderer.render(scene, camera);
      scene.overrideMaterial = duhMat; renderer.render(scene, camera);
    }
    tela.forEach((t, i) => { t.mesh.visible = bio[i]; }); letve.visible = true;
    scene.overrideMaterial = null; nebo.visible = pv[0]; tlo.visible = pv[1]; renderer.autoClear = pv[2]; scene.fog = pv[3];
  }
  // lokalni okvir hrama (x istok, y sever; ishodište istočna ivica stereobata u osi stepeništa) → svet
  const u = T.hram.ugao_rad, o = T.hram.ishodiste_xz;
  const hl = (lx, ly, y = 0) => new THREE.Vector3(o[0] + lx * Math.cos(u) + ly * Math.sin(u), y, o[1] + lx * Math.sin(u) - ly * Math.cos(u));
  velicina(innerWidth, innerHeight); tPrevodjenja = performance.now(); prvoPrevodjenje = prevedi(M0 === 6);
  return Object.assign(api, { renderer, scene, camera, tela, soup, T, SU, DPR, velicina, primeni, pripremi, crtaj, letva, letve, hl, dodirMs, visinaTla, sken });
}
