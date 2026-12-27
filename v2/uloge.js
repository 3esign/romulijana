// Romulijana · Hod — uloge, ciljevi pogleda i okvir Palate I. Čist modul (bez three.js i DOM-a): isti kôd u pregledaču i u Node-u.
// Pravilo iz podataka (blizanac-2/izvor/sadrzaj.json): „Uloga je merni instrument, ne lik: zadaje mesto, visinu oka i pravac.
// Šta je neko osećao, model ne tvrdi.“ Stajališta i brojevi za poređenje su iz blizanac-2/racun/stajalista.json (drugi model: mase atlasa).
// Šta podaci NEMAJU: telo uloge (svih pet ima oko 1,65 m), korak, brzinu i dozvole kretanja. Zato su oko i korak poluge studija, a ne svojstvo uloge.

export const OCI = [1.5, 1.65, 1.8];        // visina oka (m): poluga studija, bez izvora; 1,65 je vrednost iz podataka uloga
export const KORACI = [0.9, 1.4];           // korak (m/s): poluga studija, bez izvora; 1,4 je običan hod, 0,9 spor hod u povorci

// lokalni okvir premera Palate I (centar fontane, X istok, Y sever) ↔ svet (x istok, z jug)
export function palata(T) {
  const p = T && T.palata; if (!p) return null;
  const c = Math.cos(p.ugao_rad), s = Math.sin(p.ugao_rad), F = p.fontana_xz;
  const uSvet = (X, Y) => ({ x: F[0] + X * c + Y * s, z: F[1] + X * s - Y * c });
  const uPalatu = (x, z) => { const dx = x - F[0], dz = z - F[1]; return [dx * c + dz * s, dx * s - dz * c]; };
  const sred = ime => { const g = p.vrata[ime].seg; return uSvet((g[0][0] + g[1][0]) / 2, (g[0][1] + g[1][1]) / 2); };
  const g = p.prag_G, gx = (g.seg[0][0] + g.seg[1][0]) / 2;
  return { uSvet, uPalatu, o: p.okvir, obuhvat: p.obuhvat_lokalno, vrata: p.vrata, pragG: g, sred,
    PRAG_G: uSvet(gx, (g.lice_ka_F_y + g.lice_ka_G_y) / 2), PRED_PRAGOM: uSvet(gx, g.lice_ka_F_y - 0.6), FONTANA: uSvet(0, 0) };
}
// gde je tačka u palati: null (van), ili ključ mesta
export function mestoPalate(PA, x, z) {
  if (!PA) return null; const [X, Y] = PA.uPalatu(x, z), o = PA.o, b = PA.obuhvat, g = PA.pragG;
  if (X < b[0] || X > b[2] || Y < b[1] || Y > b[3]) return null;
  if (X >= g.seg[0][0] - 0.2 && X <= g.seg[1][0] + 0.2 && Y >= g.lice_ka_F_y - 0.25 && Y <= g.lice_ka_G_y + 0.25) return 'prag';
  if (Y > g.lice_ka_G_y && Math.abs(X) < 7.5) return 'dvoranaG';
  if (X >= o.kx0 && X <= o.kx1 && Y >= o.ky0 && Y <= o.ky1) return 'dvoriste';
  if (X >= o.zx0 && X <= o.zx1 && Y >= o.zy0 && Y <= o.zy1) return 'trem';
  return 'palata';
}
export const MESTA_PALATE = {
  prag: ['Na pragu dvorane G', 'On the threshold of hall G'], dvoranaG: ['U dvorani G Palate I', 'In hall G of Palace I'],
  dvoriste: ['U dvorištu peristila Palate I', 'In the peristyle court of Palace I'], trem: ['U tremu peristila Palate I', 'In the portico of the peristyle, Palace I'],
  palata: ['U Palati I', 'In Palace I']
};

// ciljevi pogleda: koja tela se broje u „vidi se X %“
export const CILJEVI = {
  hram: { sr: 'Velikog hrama', en: 'of the Large Temple', ime_sr: 'Veliki hram', ime_en: 'Large Temple', je: a => a.cvor === 'L.H.V' && !/^(temelj|žrtvenik)/.test(a.deo) },
  zrtvenik: { sr: 'žrtvenika Velikog hrama', en: 'of the altar of the Large Temple', ime_sr: 'žrtvenik', ime_en: 'altar', je: a => a.cvor === 'L.H.V' && a.deo === 'žrtvenik' },
  mali_hram: { sr: 'Malog hrama', en: 'of the Small Temple', ime_sr: 'Mali hram', ime_en: 'Small Temple', je: a => a.cvor === 'L.H.M' && !/žrtvenik/.test(a.deo) },
  pragG: { sr: 'praga dvorane G', en: 'of the threshold of hall G', ime_sr: 'prag dvorane G', ime_en: 'threshold of hall G', je: a => a.deo === 'prag F/G' }
};

// opis uloga bez prizora: ulazni list (ulaz.js) ga ispisuje pre nego što tela stignu; polazak, cilj i stajališta dodaje uloge()
export const OPIS = [
  { id: 'slobodan', rezim: 'R1', sr: 'Slobodan hod', en: 'Free walk', zastupa_sr: 'Niko se ne zastupa: biraš put sam.', zastupa_en: 'No one is represented: you choose the way.' },
  { id: 'hodocasnik', rezim: 'R2', sr: 'Hodočasnik kod kapije', en: 'Pilgrim at the gate',
    zastupa_sr: 'Zastupa onoga ko prilazi spolja i ne zna raspored. Ne zastupa dvorjane ni graditelje.', zastupa_en: 'Stands for someone approaching from outside who does not know the layout. Not for courtiers or builders.' },
  { id: 'kamenorezac', rezim: 'R2', sr: 'Kamenorezac u predvorju', en: 'Stonecutter in the forecourt',
    zastupa_sr: 'Zastupa radnika na gradilištu Velikog hrama. Ne zastupa učesnika obreda ni posetioca.', zastupa_en: 'Stands for a worker on the building site of the Large Temple. Not for a participant in the rite or a visitor.' },
  { id: 'car', rezim: 'R2', sr: 'Car na podijumu', en: 'Emperor on the podium',
    zastupa_sr: 'Zastupa pogled sa najvišeg mesta obreda. Izvori ne kažu da je Galerije boravio u dovršenoj palati.', zastupa_en: 'Stands for the view from the highest place of the rite. The sources do not say that Galerius stayed in the finished palace.' },
  { id: 'poslanik', rezim: 'R2', sr: 'Poslanik u audijenciji', en: 'Envoy at the audience',
    zastupa_sr: 'Zastupa gosta koji dolazi po dozvoli. Trasa od kapije do dvorane D nije rekonstruisana u izvorima.', zastupa_en: 'Stands for a guest who comes by permission. The route from the gate to hall D is not reconstructed in the sources.' }
];
const opis = id => OPIS.find(x => x.id === id);

const ka = (a, b) => Math.atan2(-(b.x - a.x), -(b.z - a.z));      // pravac hodača: napred je (−sin, −cos)

// uloge sa polaskom, ciljem i stajalištima. b2 = broj Blizanca 2 na tom stajalištu (udeo cilja, raspon kroz varijante) za poređenje.
export function uloge(T, O, PA) {
  const st = (id, sr, en, x, z, cilj, b2, opis) => ({ id, sr, en, x, z, cilj, b2, opis });
  const Z = O.hl(13.9, -1.0);                                    // sredina žrtvenika (lokalni okvir hrama)
  const L = [
    { ...opis('slobodan'), pocetak: O.POCETAK, pravac: O.PRAVAC0, y_max: 0.5, cilj: 'hram', stanice: [] },
    { ...opis('hodocasnik'), pocetak: O.POCETAK, pravac: O.PRAVAC0, y_max: 0.5, cilj: 'hram',
      stanice: [st('h1', 'Prag istočne kapije, pogled ka Velikom hramu', 'Threshold of the east gate, looking at the Large Temple', 110.66, -4.13, 'hram', { udeo: 0.956, raspon: [0, 1], opis: 'stariji bedem srušen 0,956; stoji 0' }),
        st('h2', 'Predvorje ispred stepeništa, van ose', 'Forecourt before the stairs, off axis', 31.26, 20.0, 'zrtvenik', { udeo: 0.769, raspon: [0.462, 0.769] })] },
    { ...opis('kamenorezac'), pocetak: { x: 24.04, z: 16.87 }, pravac: ka({ x: 24.04, z: 16.87 }, Z), y_max: 0.5, cilj: 'zrtvenik',
      stanice: [st('k2', 'Na tlu uz severno krilo', 'On the ground by the north wing', 24.04, 16.87, 'zrtvenik', { udeo: 0, raspon: [0, 0] }),
        st('k3', 'Na tlu uz podijum, dalje na zapadu', 'On the ground by the podium, further west', 15.05, 17.46, 'zrtvenik', { udeo: 0, raspon: [0, 0] }),
        st('k1', 'Bočna ivica trema, na podijumu', 'Side edge of the porch, on the podium', 18.26, 20.46, 'zrtvenik', { udeo: 0.5, raspon: [0.365, 0.692] })] },
    { ...opis('car'), pocetak: { x: 19.87, z: 29.77 }, pravac: ka({ x: 19.87, z: 29.77 }, Z), y_max: 5.0, cilj: 'zrtvenik',
      stanice: [st('c1', 'Pronaos Velikog hrama, na osi žrtvenika', 'Pronaos of the Large Temple, on the axis of the altar', 19.87, 29.77, 'zrtvenik', { udeo: 0.538, raspon: [0.538, 0.538] }),
        st('c2', 'Dvorana G: pred apsidom', 'Hall G: before the apse', -27.9, -76.2, 'pragG', { udeo: 1, raspon: [1, 1] })] }
  ];
  if (PA) L.push({ ...opis('poslanik'), pocetak: { x: 141.66, z: -4.13 }, pravac: O.PRAVAC0, y_max: 0.5, cilj: 'pragG',
    stanice: [st('p2', 'Pred istočnom kapijom', 'Before the east gate', 141.66, -4.13, 'pragG', null),
      st('p3', 'Prag D/F zapad', 'Threshold D/F west', -33.9, -46.05, 'pragG', { udeo: 0.33, raspon: [0.33, 1], opis: 'sa stubovima 0,33; bez stubova 1' }),
      st('p4', 'Prag D/F istok', 'Threshold D/F east', -19.63, -46.62, 'pragG', { udeo: 0.76, raspon: [0.76, 1] }),
      st('p5', 'Prag F/G', 'Threshold F/G', -27.6, -60.33, 'pragG', null)] });
  return L;
}
