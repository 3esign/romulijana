// Romulijana · Hod — ulazni list pre prizora. Bez three.js: izvršava se čim strana stigne, pa naslov, uloge i tasteri
// ne čekaju tela ni prevođenje senčenja. hod.js javlja napredak (U.faza) i preuzima list kad prizor postoji (U.preuzeto);
// Kreni ili Enter pre toga se pamti (U.kreni), a hod polazi sam čim je prizor spreman (U.spreman).
import { OPIS } from './uloge.js';

const Q = new URLSearchParams(location.search);
export const EN = Q.get('j') === 'en';
export const MOB = matchMedia('(pointer: coarse)').matches || innerWidth < 700;
export const t = (sr, en) => EN ? en : sr;
const $ = id => document.getElementById(id);
document.documentElement.lang = EN ? 'en' : 'sr-Latn';

// uloga iz adrese: i studentske uloge (g02, g07, …) koje hod.js dodaje kad prizor stigne; nepoznata uloga postaje slobodan hod tek tamo
export const U = { spreman: false, preuzeto: false, kreni: false, uloga: /^[a-z0-9]{2,16}$/.test(Q.get('uloga') || '') ? Q.get('uloga') : 'slobodan', faze: {}, t0: performance.now() };

const ulaz = $('ulaz'), kreni = $('kreni'), stanje = $('ucitava');
// studentski parovi (uloge sa par) idu ispod, u sklopljenom redu da Kreni ostane na prvom ekranu (i na telefonu); zaglavlje reda
// pokazuje izabranu studentsku ulogu. U otvorenom redu su dve uloge u redu jedan par; opis uloge je u kartici, ne na dugmetu.
const dugmeUloge = on => u => `<button type="button" data-u="${u.id}" class="${u.id === on ? 'on' : ''}"><b>${t(u.sr, u.en)}</b><span>${t(u.zastupa_sr, u.zastupa_en)}</span></button>`;
export const ulogeHtml = (L, on, otvoreno = false, PAR = null) => { const osn = L.filter(u => !u.par), st = L.filter(u => u.par), izabrana = st.find(u => u.id === on);
  const parIds = [...new Set(st.map(u => u.par))], redovi = parIds.map(id => { const p = PAR && PAR.find(x => x.id === id);
    return `<h3>${id.replace('x', '×')}${p ? ' · ' + t(p.sr, p.en) : ''}</h3>` + st.filter(u => u.par === id).map(dugmeUloge(on)).join(''); }).join('');
  return `<h2>${t('Uloga', 'Role')}</h2>` + osn.map(dugmeUloge(on)).join('') + (!st.length ? '' :
    `<details class="studenti${izabrana ? ' on' : ''}"${otvoreno ? ' open' : ''}><summary><b>${t('Studentski parovi', 'Student pairs')}</b><span>${izabrana ? t(izabrana.sr, izabrana.en) : t(`uloga: ${st.length}, parova: ${parIds.length} · interpretacija, nije baza`, `${st.length} roles in ${parIds.length} pairs · interpretation, not the database`)}</span></summary>` +
    `<p class="studenti-o">${t('Dve uloge u redu su par. Trase i tačke su iz predaja grupa (anonimno), kartica navodi stranu PDF-a grupe, a pravilo grupe može da zaustavi hod. Nije deo baze tvrdnji.', 'The two roles in a row are a pair. Routes and points come from the groups’ submissions (anonymised); a card cites the page of the group’s PDF, and a group’s rule can stop the walk. Not part of the claims database.')}</p>` +
    `<div class="parovi">${redovi}</div></details>`); };

ulaz.querySelector('h1').textContent = t('Od istočne kapije do Velikog hrama i Palate I', 'From the east gate to the Large Temple and Palace I');
ulaz.querySelector('.uvod').textContent = t('Hodaš u visini oka kroz ono što znamo. Slog zida je nađeno, glatko je dopuna iz mere u izvoru, belo sa šrafurom je pretpostavka, a cinober linija je visina do koje je zid nađen.',
  'You walk at eye level through what we know. Coursed masonry is what was found, smooth is completion from a measure in a source, white with hatching is conjecture, and the vermilion line is the height to which the wall survives.');
const tast = MOB ? [[t('levi palac', 'left thumb'), t('hod; do ivice kruga je brže', 'walk; push to the rim to go faster')], [t('desni palac', 'right thumb'), t('pogled', 'look')],
    ['1–6', t('stanje prizora', 'state of the scene')], ['B', t('stariji bedem: stoji, samo kule, srušen', 'older rampart: standing, towers only, demolished')], ['Q', t('šta gledam i odakle je mera', 'what I am looking at and where the measure comes from')]]
  : [['W A S D', t('hod (strelice takođe); Shift je brže', 'walk (arrows too); Shift is faster')], [t('miš', 'mouse'), t('pogled', 'look')], ['1–6', t('stanje prizora', 'state of the scene')],
    ['B', t('stariji bedem: stoji, samo kule, srušen', 'older rampart: standing, towers only, demolished')], ['Q', t('šta gledam i odakle je mera', 'what I am looking at and where the measure comes from')],
    ['R', t('nazad pred kapiju', 'back before the gate')], ['Esc', t('pauza', 'pause')]];
ulaz.querySelector('.tasteri').innerHTML = tast.map(([a, b]) => `<li><kbd>${a}</kbd><span>${b}</span></li>`).join('');
ulaz.querySelector('.granica').textContent = t('Ko zastane, dobija navod vezan za to mesto i broj izračunat sa njega. Tlo je ravan datum, tela su mase bez unutrašnjosti, a vidljivost je račun nad modelom.',
  'Stop walking and you get a quotation tied to that place with a number computed from it. The ground is a flat datum, bodies are masses without interiors, and visibility is a computation on the model.');
const ulogeEl = ulaz.querySelector('.uloge');
ulogeEl.innerHTML = ulogeHtml(OPIS, U.uloga);
kreni.textContent = t('Kreni', 'Start');

// stanje učitavanja pod dugmetom: šta se sada radi, i šta će se desiti ako je Kreni već pritisnut
const FAZE = {
  kod: ['Učitavam program šetnje', 'Loading the walk'],
  tela: ['Učitavam tela', 'Loading the bodies'],
  prizor: ['Slažem prizor', 'Building the scene'],
  sencenje: ['Pripremam senke i senčenje', 'Preparing shadows and shading'],
  greska: ['Prizor se nije učitao. Osveži stranu.', 'The scene did not load. Reload the page.']
};
let faza = 'kod', udeo = null;
function pisi() {
  if (!stanje) return;
  if (U.spreman) { stanje.textContent = ''; stanje.className = 'ucitava'; kreni.classList.remove('zakazano'); return; }
  const f = FAZE[faza] || FAZE.kod, p = udeo == null ? '' : ' ' + Math.round(udeo * 100) + ' %';
  stanje.textContent = faza === 'greska' ? t(f[0], f[1]) : t(f[0], f[1]) + p + '. ' + (U.kreni ? t('Hod polazi čim prizor bude spreman.', 'The walk starts as soon as the scene is ready.') : t('Kreni možeš pritisnuti odmah.', 'You can press Start right away.'));
  stanje.className = 'ucitava' + (faza === 'greska' ? ' greska' : ' radi');
  stanje.style.setProperty('--udeo', udeo == null ? (faza === 'sencenje' ? 1 : 0) : udeo);
  kreni.classList.toggle('zakazano', U.kreni && faza !== 'greska');
}
U.faza = (ime, deo = null) => { const sad = performance.now(); if (ime !== faza && U.faze[ime] == null) U.faze[ime] = Math.round(sad - U.t0); faza = ime; udeo = deo; pisi(); };
U.spremno = () => { U.spreman = true; U.faze.spremno = Math.round(performance.now() - U.t0); pisi(); };
U.zakazi = () => { if (U.spreman || faza === 'greska') return; U.kreni = true; pisi(); };
pisi();

// pre nego što hod.js preuzme list: izbor uloge se pamti, Kreni i Enter se zakazuju
ulogeEl.addEventListener('click', e => {
  if (U.preuzeto) return;
  const b = e.target.closest('button[data-u]'); if (!b) return;
  U.uloga = b.dataset.u; for (const x of ulogeEl.querySelectorAll('button[data-u]')) x.classList.toggle('on', x === b);
});
kreni.addEventListener('click', () => { if (!U.preuzeto) U.zakazi(); });
addEventListener('keydown', e => { if (e.key === 'Enter' && !U.preuzeto) U.zakazi(); });
if (!Q.get('snimak')) kreni.focus({ preventScroll: true });
