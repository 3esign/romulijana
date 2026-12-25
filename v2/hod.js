// Romulijana · Hod — šetnja u visini oka od istočne kapije do Velikog hrama.
// Ista tela i istih šest materijalizacija kao na listu; poluga starijeg bedema menja i sliku i sudar i račun.
// Adresa: m=1..6 · stariji=stoji|kule|srusen · sat=9.5 · j=en · poz=x,z,pravac°,nagib°[,y] · snimak=1 (jedan kadar bez ulaza)
import * as THREE from 'three';
import { prizor, MAT, STANJA } from './prizor.js';
import { gradi, uzorci } from './sudar.js';
import { OKO, KORAK, HOD, BRZO, okviri, hodac, racunVida, zonaKapije, bocno } from './hodac.js';
import { palata, mestoPalate, MESTA_PALATE, CILJEVI, uloge, OCI, KORACI } from './uloge.js';
import { merilo, zapisnik } from './zapis.js';

const Q = new URLSearchParams(location.search);
const EN = Q.get('j') === 'en';
const MOB = matchMedia('(pointer: coarse)').matches || innerWidth < 700;
const SAT = +(Q.get('sat') || 9.5);
const R = { greske: [] };
window.__MERA = R;
addEventListener('error', e => { R.greske.push(String(e.message)); document.title = 'GRESKA: ' + e.message; });
addEventListener('unhandledrejection', e => { R.greske.push(String(e.reason && e.reason.stack || e.reason)); document.title = 'GRESKA: ' + e.reason; });

const t = (sr, en) => EN ? en : sr;
const br = (x, d = 0) => x.toFixed(d).replace('.', EN ? '.' : ',');
const $ = id => document.getElementById(id);
document.documentElement.lang = EN ? 'en' : 'sr-Latn';

const CVOR = { 'L.U.2': ['Mlađi bedem', 'Younger rampart'], 'L.U.K': ['Kule mlađeg bedema', 'Towers of the younger rampart'], 'L.U.IK': ['Istočna kapija', 'East gate'],
  'L.U.ZK': ['Zapadna kapija', 'West gate'], 'L.U.1': ['Stariji bedem', 'Older rampart'], 'L.H.V': ['Veliki hram', 'Large Temple'],
  'L.P.1': ['Palata I', 'Palace I'], 'L.P.PE': ['Peristil F Palate I', 'Peristyle F of Palace I'], 'L.P.AU': ['Dvorana G Palate I', 'Hall G of Palace I'] };
const NIVO_IME = { N: ['nađeno', 'found'], I: ['izvedeno iz mere u izvoru', 'derived from a measure in a source'], H: ['pretpostavka', 'conjecture'], P: ['otisak u osnovi', 'footprint only'] };
const GRADJA_IME = { gips: ['bez građe', 'no material'], opus_mixtum: ['opus mixtum', 'opus mixtum'], opus_listatum: ['opus listatum nad soklom od tufopeščara', 'opus listatum over a tuff-sandstone plinth'],
  pescar_kvaderi: ['kvaderi peščara', 'sandstone ashlar'], opus_mixtum_hram: ['tri reda kamena, tri reda opeke', 'three courses of stone, three of brick'], beli_krecnjak: ['beli krečnjak', 'white limestone'],
  beli_mermer: ['beli mermer', 'white marble'], zelena_breca: ['zelena breča', 'green breccia'], mermerne_tegule: ['mermerne tegule', 'marble tegulae'], lomljeni_kamen: ['lomljeni kamen u malteru', 'rubble in mortar'],
  trpanac: ['trpanac', 'rubble core'], otisak: ['otisak', 'footprint'], zid_neopisan: ['slog i vrsta kamena nisu u bazi', 'bond and stone not in the database'] };
const LINIJA_IME = { izmereno_na_mestu: ['očuvana visina izmerena na tom mestu', 'surviving height measured at that spot'], uopsteno: ['očuvana visina uopštena za ceo zid', 'surviving height generalised for the whole wall'],
  donja_granica: ['očuvana visina je donja granica', 'surviving height is a lower bound'], analogija: ['očuvana visina po analogiji sa zapadnom kapijom', 'surviving height by analogy with the west gate'],
  procena: ['očuvana visina je procena modela', 'surviving height is a model estimate'] };

async function pokreni() {
  const P = await prizor({ sat: SAT, mob: MOB, dodir: Q.get('dodir') !== '0' });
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

  // ---------------------------------------------------------------- stanje
  let m = Math.min(6, Math.max(1, +(Q.get('m') || 1))), stariji = STANJA[Q.get('stariji')] ? Q.get('stariji') : 'kule';
  let treba = true;
  const { H, pomeri } = hodac(S, POCETAK, O.PRAVAC0, P.visinaTla);
  // ciljevi pogleda: tačke po površini tela cilja; aktivan cilj zadaje uloga (ili mesto, u slobodnom hodu)
  const CILJ = {};
  for (const [id, c] of Object.entries(CILJEVI)) {
    const koja = tela.map((x, i) => c.je(x.meta) ? i : -1).filter(i => i >= 0), sv = new Uint8Array(tela.length); for (const i of koja) sv[i] = 1;
    const UZc = koja.length ? uzorci(soup, koja, 900) : []; let sx = 0, sz = 0; for (const u of UZc) { sx += u.x; sz += u.z; }
    CILJ[id] = { ...c, id, racun: racunVida(S, UZc, sv), tacaka: UZc.length, sred: UZc.length ? { x: sx / UZc.length, z: sz / UZc.length } : null };
  }
  let ciljId = 'hram', oko = OKO, korakHoda = HOD, uloga = ULOGE[0], stanica = null;
  const udeoHrama = (x, y, z) => CILJ[ciljId].racun(x, y, z);
  const meriCvorove = merilo(S, soup, tela.map(x => x.meta), uzorci);
  R.uzoraka = CILJ.hram.tacaka; R.trouglova_sudara = S.trouglova; R.celija = S.celija; R.dodir_ms = P.dodirMs;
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
    zap = zapisnik({ meri: meriCvorove, zaglavlje: { verzija_scene_sha256: T.glb.sha256, ugovor_tela_sha256: T.ulazi_sha256['hod/tela/tela-ugovor.json'], rezim: uloga.rezim, uloga: uloga.id === 'slobodan' ? null : uloga.id, staza: null,
      poluge: { stariji, oko_m: oko, korak_m_s: korakHoda }, sunce: { dan_u_godini: 122, datum: '1. maj 305 (julijanski)', sat: SAT }, materijalizacija: 'M' + m, kompozicija: null,
      vreme_na_koje_se_odnosi: 'mlađe utvrđenje u punoj visini; godina nije zadata', vreme_zapisa: new Date().toISOString(), okvir: 'savremen', ko: 'čovek', platno: [innerWidth, innerHeight], dodir: MOB, jezik: EN ? 'en' : 'sr' } });
  }
  function postaviUlogu(id) {
    uloga = ULOGE.find(u => u.id === id) || ULOGE[0]; ciljId = uloga.cilj; stanica = null;
    const p = uloga.pocetak;
    Object.assign(H, { x: p.x, z: p.z, y: S.tlo(p.x, p.z, uloga.y_max), vx: 0, vz: 0, vy: 0, pravac: uloga.pravac, nagib: 0.06, predjeno: 0 });
    vidMesto = null; treba = true; noviZapis(); osveziUlaz();
  }
  function sacuvajZapis() {
    const Z = zap.zavrsi(H, tHoda), a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(Z)], { type: 'application/json' })); a.download = 'hod-zapis-' + Z.zaglavlje.vreme_zapisa.replace(/[:.]/g, '-') + '.json';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); R.sacuvano = (R.sacuvano || 0) + 1; osveziUlaz();
  }

  // ---------------------------------------------------------------- natpisi
  const vrh = $('vrh'), opis = $('opis'), traka = $('traka'), karta = $('karta'), teza = $('teza'), ulaz = $('ulaz');
  const ulogeEl = ulaz.querySelector('.uloge'), polugeEl = ulaz.querySelector('.poluge'), zapisEl = ulaz.querySelector('.zapis');
  function osveziUlaz() {
    ulogeEl.innerHTML = `<h2>${t('Uloga', 'Role')}</h2>` + ULOGE.map(u => `<button type="button" data-u="${u.id}" class="${u === uloga ? 'on' : ''}"><b>${t(u.sr, u.en)}</b><span>${t(u.zastupa_sr, u.zastupa_en)}</span></button>`).join('');
    polugeEl.innerHTML = `<h2>${t('Telo: poluge studija, bez izvora', 'Body: studio levers, no source')}</h2>` +
      `<div><span>${t('oko', 'eye')}</span>${OCI.map(v => `<button type="button" data-oko="${v}" class="${v === oko ? 'on' : ''}">${br(v, 2)} m</button>`).join('')}</div>` +
      `<div><span>${t('korak', 'pace')}</span>${KORACI.map(v => `<button type="button" data-korak="${v}" class="${v === korakHoda ? 'on' : ''}">${br(v, 1)} m/s</button>`).join('')}</div>`;
    const z = zap ? zap.Z : null;
    zapisEl.innerHTML = `<h2>${t('Zapis prolaska', 'Walk record')}</h2><p>${z ? t(`${z.z1.length} uzoraka, ${br(H.predjeno)} m, ${z.z3.length} činova. Šta se sa puta moglo videti, šta je ušlo u kadar i šta si izdvojio. Ostaje na ovom uređaju dok ga sam ne sačuvaš.`, `${z.z1.length} samples, ${br(H.predjeno)} m, ${z.z3.length} acts. What could be seen from the path, what entered the frame and what you singled out. Stays on this device until you save it.`) : ''}</p>` +
      `<button type="button" data-zapis="1">${t('Sačuvaj zapis kao fajl', 'Save the record as a file')}</button>` + (R.sacuvano ? `<i>${t('sačuvano', 'saved')}: ${R.sacuvano}</i>` : '');
  }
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
    opis.innerHTML = `<b>${t(x.ime, x.en)}</b><span>${t(x.red, x.red_en)}</span>` + (m === 2 ? '' : `<i>${t('stariji bedem', 'older rampart')}: ${t(STANJA[stariji].sr, STANJA[stariji].en)}</i>`);
    opis.classList.remove('tiho'); opisDo = performance.now() + 7000;
  }
  function mesto() {
    if (stanica) return t(stanica.sr, stanica.en);
    const mp = mestoPalate(PA, H.x, H.z); if (mp) return t(MESTA_PALATE[mp][0], MESTA_PALATE[mp][1]);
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
    else v = t(`nezaklonjeno ${br(vid.udeo * 100)} % ${C.sr}`, `${br(vid.udeo * 100)} % ${C.en} unobstructed`);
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
      karta.innerHTML = tT < 800 ? `<small>${t('Tlo', 'Ground')}</small><b>${t('ravan datum', 'flat datum')}</b><p>${t('Tlo unutar bedema nije podatak: mikroreljef, putevi i popločanje nisu telo, i sve visine u prizoru mere se od ove ravni. Van bedema tlo prati reljef okoline iz mreže od 100 m.', 'The ground inside the rampart is not data: micro-relief, roads and paving are not bodies, and every height in the scene is measured from this plane. Outside the rampart the ground follows the surrounding terrain from a 100 m grid.')}</p><i>${t('daljina', 'distance')} ${br(tT, 1)} m</i>`
        : `<small>${t('Nebo', 'Sky')}</small><b>${t('nema tela pod nišanom', 'nothing under the crosshair')}</b>`;
      return;
    }
    if (zap && h.telo !== upitTelo) { upitTelo = h.telo; const q = tela[h.telo].meta; zap.cin('upit', H, tHoda, { cilj: { cvor: q.cvor, deo: q.deo, nivo: q.nivo }, daljina_m: +h.t.toFixed(1) }); }
    const a = tela[h.telo].meta, cn = CVOR[a.cvor] || [a.cvor, a.cvor], nv = NIVO_IME[a.nivo] || ['', ''], gr = GRADJA_IME[a.gradja] || [a.gradja, a.gradja], ln = a.linija && LINIJA_IME[a.linija];
    karta.innerHTML = `<small>${t(cn[0], cn[1])} · ${t(nv[0], nv[1])}</small><b>${a.deo}</b>` +
      `<span>${t('od', 'from')} ${br(a.od, 2)} ${t('do', 'to')} ${br(a.do, 2)} m · ${t(gr[0], gr[1])}</span>` + (ln ? `<span>${t(ln[0], ln[1])}</span>` : '') +
      `<p>${a.izvor || t('bez izvora', 'no source')}</p><i>${t('daljina', 'distance')} ${br(h.t, 1)} m${EN ? ' · source text is in Serbian' : ''}</i>`;
  }

  // teza na mestu zastoja: navod, i broj koji se na tom mestu može izračunati
  let TEZE = null;
  fetch('./podaci/rezimi.json').then(r => r.json()).then(j => { TEZE = Object.fromEntries(j.teze.map(x => [x.id, x])); }).catch(() => {});
  let tezaId = '';
  function osveziTezu(stoji) {
    let id = '';
    if (stoji && stanica) id = 'S:' + stanica.id;
    else if (stoji && TEZE) {
      const s = (H.x - cv.x) * un.x + (H.z - cv.z) * un.z, b = (H.x - cv.x) * jug.x + (H.z - cv.z) * jug.z;
      if (zona && s >= zona[0] && s <= zona[1] && Math.abs(b) < 10) id = 'T01';
      else if (ciljId === 'hram' && vid.udeo != null && vid.vid > 0 && s > 0 && !mestoPalate(PA, H.x, H.z)) id = 'T14';
    }
    if (id === tezaId) return;      // tekst se piše jednom po zastoju
    tezaId = id; teza.hidden = !id; document.body.classList.toggle('ima-tezu', !!id); if (!id) return;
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
  $('ulaz').querySelector('h1').textContent = t('Od istočne kapije do Velikog hrama i Palate I', 'From the east gate to the Large Temple and Palace I');
  $('ulaz').querySelector('.uvod').textContent = t('Hodaš u visini oka kroz ono što znamo. Slog zida je nađeno, glatko je dopuna iz mere u izvoru, belo sa šrafurom je pretpostavka, a cinober linija je visina do koje je zid nađen.',
    'You walk at eye level through what we know. Coursed masonry is what was found, smooth is completion from a measure in a source, white with hatching is conjecture, and the vermilion line is the height to which the wall survives.');
  const tast = MOB ? [[t('levi palac', 'left thumb'), t('hod; do ivice kruga je brže', 'walk; push to the rim to go faster')], [t('desni palac', 'right thumb'), t('pogled', 'look')],
      ['1–6', t('stanje prizora', 'state of the scene')], ['B', t('stariji bedem: stoji, samo kule, srušen', 'older rampart: standing, towers only, demolished')], ['Q', t('šta gledam i odakle je mera', 'what I am looking at and where the measure comes from')]]
    : [['W A S D', t('hod (strelice takođe); Shift je brže', 'walk (arrows too); Shift is faster')], [t('miš', 'mouse'), t('pogled', 'look')], ['1–6', t('stanje prizora', 'state of the scene')],
      ['B', t('stariji bedem: stoji, samo kule, srušen', 'older rampart: standing, towers only, demolished')], ['Q', t('šta gledam i odakle je mera', 'what I am looking at and where the measure comes from')],
      ['R', t('nazad pred kapiju', 'back before the gate')], ['Esc', t('pauza', 'pause')]];
  $('ulaz').querySelector('.tasteri').innerHTML = tast.map(([a, b]) => `<li><kbd>${a}</kbd><span>${b}</span></li>`).join('');
  $('ulaz').querySelector('.granica').textContent = t('Ko zastane, dobija navod vezan za to mesto i broj izračunat sa njega. Tlo je ravan datum, tela su mase bez unutrašnjosti, a vidljivost je račun nad modelom.',
    'Stop walking and you get a quotation tied to that place with a number computed from it. The ground is a flat datum, bodies are masses without interiors, and visibility is a computation on the model.');
  const kreni = $('kreni'); kreni.textContent = t('Kreni', 'Start');
  let aktivan = false, zakljucan = false;
  function zakljucaj() { if (MOB || !c.requestPointerLock) return; try { const p = c.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (e) {} }
  function pocni() { aktivan = true; ulaz.hidden = true; document.body.classList.remove('ceka'); kreni.textContent = t('Nastavi', 'Continue'); zakljucaj(); pokaziOpis(); treba = true; }
  function pauza() { aktivan = false; osveziUlaz(); ulaz.hidden = false; document.body.classList.add('ceka'); tasteri.clear(); palac = null; pogled = null; $('palac').style.display = 'none'; if (document.pointerLockElement) document.exitPointerLock(); kreni.focus(); }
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
  stanje(m, stariji);
  postaviUlogu(ULOGE.some(u => u.id === Q.get('uloga')) ? Q.get('uloga') : 'slobodan');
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
    const y0 = H.y, pom = pomeri(dt, zx, zz, brzina);
    if (pom > 1e-4 || Math.abs(H.y - y0) > 1e-4) treba = true;
    const gleda = pogledPre.p !== H.pravac || pogledPre.n !== H.nagib; pogledPre.p = H.pravac; pogledPre.n = H.nagib;
    mirno = pom > 0.002 || gleda ? 0 : mirno + dt;
    // račun vidljivosti prati mesto, najviše osam puta u sekundi
    if (sad - vidKad > 125 && (!vidMesto || Math.hypot(H.x - vidMesto.x, H.z - vidMesto.z, H.y - vidMesto.y) > 0.25)) { vid = udeoHrama(H.x, H.y + oko, H.z); vidMesto = { x: H.x, y: H.y, z: H.z }; vidKad = sad; vrhKad = 0; }
    if (aktivan) { tHoda += dt; if (zap) { frSvez = false; zap.uzorak(H, H.y + oko, uKadru, tHoda); } }
    if (sad - vrhKad > 200) {
      // stajalište uloge: dolazak menja cilj pogleda i ulazi u zapis; u slobodnom hodu cilj zadaje mesto
      const ns = uloga.stanice.find(q => Math.hypot(H.x - q.x, H.z - q.z) < 1.5) || null;
      if (ns !== stanica) { stanica = ns; if (ns) { if (ns.cilj && ns.cilj !== ciljId) ciljId = ns.cilj; vid = udeoHrama(H.x, H.y + oko, H.z); vidMesto = { x: H.x, y: H.y, z: H.z };
        if (zap) zap.cin('stajaliste', H, tHoda, { stajaliste: ns.id, cilj: ciljId, udeo: vid.udeo == null ? null : +vid.udeo.toFixed(3), blizanac_2: ns.b2 ? ns.b2.udeo : null }); } }
      if (uloga.id === 'slobodan') { const c = mestoPalate(PA, H.x, H.z) ? 'pragG' : 'hram'; if (c !== ciljId) { ciljId = c; vidMesto = null; } }
      osveziVrh(); vrhKad = sad; osveziTezu(aktivan && mirno > 1.6);
      if (zap) { if (aktivan && mirno > 1.6) zap.zastoj(H, tHoda, { teza: tezaId || null }); else zap.krajZastoja(tHoda); }
      if (sad > opisDo && (pom > 0.002 || tezaId)) opis.classList.add('tiho'); }
    if (upit && sad - kartaKad > 150) { osveziKartu(); kartaKad = sad; }
    if (treba) { treba = false; kamera(); const t0 = performance.now(); P.crtaj(m); zbirMs += performance.now() - t0; kadrova++; }
    requestAnimationFrame(korak);
  }

  // ---------------------------------------------------------------- uvid za probu
  window.__HOD = {
    stanje: () => ({ x: +H.x.toFixed(3), y: +H.y.toFixed(3), z: +H.z.toFixed(3), pravac: +H.pravac.toFixed(4), nagib: +H.nagib.toFixed(4), predjeno: +H.predjeno.toFixed(2), m, stariji, aktivan, zakljucan, upit,
      mesto: mesto(), vrh: vrh.children[2].textContent, udeo: vid.udeo, tacaka: vid.mog, teza: tezaId, teza_tekst: teza.hidden ? '' : teza.innerText, karta: karta.hidden ? '' : karta.innerText, ulaz: !ulaz.hidden, ispred_m: (h => h ? +h.t.toFixed(2) : null)(S.zrak({ x: H.x, y: H.y + 1.0, z: H.z }, { x: -Math.sin(H.pravac), y: 0, z: -Math.cos(H.pravac) }, 80)), kadrova, ms_po_kadru: kadrova ? +(zbirMs / kadrova).toFixed(2) : null, zona, prolaz,
      uloga: uloga.id, cilj: ciljId, oko, korak: korakHoda, stanica: stanica ? stanica.id : null, zapis: zap ? [zap.Z.z1.length, zap.Z.z2.length, zap.Z.z3.length] : null, sacuvano: R.sacuvano || 0 }),
    uloga: id => { postaviUlogu(id); kamera(); }, uloge: () => ULOGE.map(u => ({ id: u.id, pocetak: u.pocetak, stanice: u.stanice.map(q => ({ id: q.id, x: q.x, z: q.z })) })),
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
  requestAnimationFrame(sad => { proslo = sad; korak(sad);
    setTimeout(() => { R.kadrova = kadrova; R.ms_po_kadru = kadrova ? +(zbirMs / kadrova).toFixed(2) : null; R.stanje = window.__HOD.stanje(); document.title = 'GOTOVO'; }, Q.get('teza') ? 2600 : 600); });
}

pokreni().catch(e => { R.greske.push(String(e && e.stack || e)); document.title = 'GRESKA: ' + (e && e.message || e); });
