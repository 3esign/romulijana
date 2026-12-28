// Polje dokaza u 3D. Isto jezgro kao Atlas 01 (mreza.js: grid, subset), plus visinski pojas po mernoj ravni.
// Zakon: zbir svetla po visini u jednom polju = gustina tog polja na 2D karti (poređenja / 100 m²).
// v0.2: hram po mernim ravnima. Iste mere grade i pojas svetla i telo u sceni (scena.js čita M i POJAS odavde).
// Bez zavisnosti; radi u pregledaču i u Node-u.
(function (root) {
  const G = typeof module !== 'undefined' ? require('../mreza.js') : root;
  // ── Mere. Izvor: Stojković-Pavelka 1989 (W79), str. 136–141. „naše“ = čitanje autora instrumenta. ──
  const M = {
    cx: 10, cz: 32,                                   // središte obrisa L.H.V na karti (Atlas 01)
    plat: { L: 32.4, B: 23.8 },                       // W79 136: temeljna platforma 32,4 × 23,8 m
    red: 0.59, redova: 6,                             // W79 138: šest redova blokova visokih 58–60 cm
    ster: { L: 30.20, B: 21.76 },                     // W79 138: stereobat = jezgro + obloga ≈ 1,40 m
    zakos: 0.24,                                      // W79 138: ortostat uvučen za zakošenje sokla, 24 cm
    jezgro: { L: 21.5, B: 18.75, h: 3.2 },            // W79 136: jezgro 21,5 × 18,75 m, sačuvano do 3,2 m
    podijum: 4.40,                                    // W79 138: 19 visina po 23,15 cm do nivoa cele
    step: { B: 13, n: 18, gaz: 0.472, vis: 0.2315 },  // W79 137–138: širina 13 m, 18 gazišta po 47,2 cm
    kripta: [{ L: 10.87, B: 3.44 }, { L: 10.83, B: 3.61 }], // W79 136: dve prostorije po dužini
    zid: { S: 2.1, J: 1.84, I: 0.9, Z: 0.9, ante: 2.1 },   // W79 137; zapadni 0,9 je pretpostavka W79 str. 138
    trem: { raspon: 18.70, delova: 10 },              // W79 141: raspon 18,70 m na deset delova, devet stubova
    stub: { d: 0.47, h: 3.87 },                       // W79 137: mermerni stub
    stubP: { d: 0.65, h: 5.52, n: 6, razmak: 2.05 },  // W79 139, 141: zeleni stub, prvo rešenje (sl. 5)
    // naše: širina cele = 3 modula od 9 lakata (kao stepenište, sl. 3); kripta 0,86 m–3,60 m; greda 0,75 m; nagib krova 15°
    celaB: 13.0, pregrada: 1.0, kriptaVrh: 3.60, greda: 0.75, nagib: 15, trem2: 0.5
  };
  // Visine izvedene iz mera. Podnožje: 4,40 − 6 × 0,59 = 0,86 m; razliku čitamo kao vidljivu platformu
  // na istoku, gde teren pada oko 3 % (W79 136). To je naše zatvaranje računa, ne tvrdnja izvora.
  const Y = {}; Y.plat = +(M.podijum - M.redova * M.red).toFixed(3);
  Y.sokl = Y.plat + 2 * M.red; Y.ort = Y.plat + 5 * M.red; Y.pod = M.podijum;
  Y.jezgro = Y.plat + M.jezgro.h; Y.kripta = M.kriptaVrh;
  Y.stubP = Y.pod + M.stubP.h; Y.zid = Y.stubP + M.greda; Y.stub = Y.pod + M.stub.h;
  Y.trem = Y.zid - 1.07;                               // naše: krov trema se naslanja na zid ispod grede cele
  const polS = M.celaB / 2 + 0.6;                      // naše: poluširina krova cele sa strehom
  Y.vrh = +(Y.zid + polS * Math.tan(M.nagib * Math.PI / 180)).toFixed(3);
  const H = { A: Y.pod, B: Y.zid, C: Y.vrh - Y.zid }, VRH = Y.vrh;
  const f = x => x.toFixed(2).replace('.', ',');
  const fe = x => x.toFixed(2);
  // Pojas po mernoj ravni [od, do, naziv, telo, naziv_en, telo_en]. Svaki pojas ima telo iste visine u sceni.
  const POJAS = {
    teren_3d_z: [0, 0.1, 'predvorje', 'Ploča ispred stepeništa. Kote predvorja nisu merene (slepo mesto).', 'forecourt', 'Slab in front of the stairs. Forecourt elevations are unmeasured (blind spot).'],
    platforma_temelj: [0, Y.plat, 'temeljna platforma', '32,4 × 23,8 m (W79 str. 136). Vidljiva visina ' + f(Y.plat) + ' m je naše zatvaranje računa.', 'foundation platform', '32.4 × 23.8 m (W79 p. 136). Visible height ' + fe(Y.plat) + ' m is our closing of the arithmetic.'],
    sokl_donja_ivica: [Y.plat, Y.sokl, 'sokl, 1. i 2. red', '30,20 × 21,76 m, dva reda po 0,59 m (W79 str. 138).', 'socle, courses 1–2', '30.20 × 21.76 m, two courses of 0.59 m (W79 p. 138).'],
    ortostat_iznad_zakosenja: [Y.sokl, Y.ort, 'ortostat, 3.–5. red', 'Uvučen 24 cm za zakošenje; 63 × 45 lakata (W79 str. 138).', 'orthostate, courses 3–5', 'Set back 24 cm for the chamfer; 63 × 45 cubits (W79 p. 138).'],
    ortostat_mreza: [Y.sokl, Y.ort, 'ortostat, 3.–5. red', 'Uvučen 24 cm za zakošenje; 63 × 45 lakata (W79 str. 138).', 'orthostate, courses 3–5', 'Set back 24 cm for the chamfer; 63 × 45 cubits (W79 p. 138).'],
    stereobat_jezgro: [Y.plat, Y.jezgro, 'jezgro stereobata', '21,5 × 18,75 m, sačuvano do 3,2 m (W79 str. 136). Vidi se u preseku.', 'stereobate core', '21.5 × 18.75 m, preserved to 3.2 m (W79 p. 136). Visible in section.'],
    podijum_stereobat: [0, Y.pod, 'podijum', 'Platforma, sokl, ortostat i venac do 4,40 m (W79 str. 138).', 'podium', 'Platform, socle, orthostate and cornice up to 4.40 m (W79 p. 138).'],
    kripta_prostorija_1: [Y.plat, Y.kripta, 'kripta', '10,87 × 3,44 i 10,83 × 3,61 m (W79 str. 136). Visina svoda je naša procena. Vidi se u preseku.', 'crypt', '10.87 × 3.44 and 10.83 × 3.61 m (W79 p. 136). Vault height is our estimate. Visible in section.'],
    kripta_prostorija_2: [Y.plat, Y.kripta, 'kripta', '10,87 × 3,44 i 10,83 × 3,61 m (W79 str. 136). Visina svoda je naša procena. Vidi se u preseku.', 'crypt', '10.87 × 3.44 and 10.83 × 3.61 m (W79 p. 136). Vault height is our estimate. Visible in section.'],
    stepeniste_istocno: [0, Y.pod, 'stepenište', '13 m široko, 18 gazišta po 47,2 cm i 19 visina po 23,15 cm (W79 str. 137–138).', 'stairs', '13 m wide, 18 treads of 47.2 cm and 19 risers of 23.15 cm (W79 pp. 137–138).'],
    stepeniste_18_gazista: [0, Y.pod, 'stepenište', '13 m široko, 18 gazišta po 47,2 cm i 19 visina po 23,15 cm (W79 str. 137–138).', 'stairs', '13 m wide, 18 treads of 47.2 cm and 19 risers of 23.15 cm (W79 pp. 137–138).'],
    zid_severni: [Y.pod, Y.zid, 'zidovi cele', 'Severni 2,1 m, južni 1,84 m, istočni 0,9 m, ante 2,1 m (W79 str. 137). Visina zida je naša.', 'cella walls', 'North 2.1 m, south 1.84 m, east 0.9 m, antae 2.1 m (W79 p. 137). Wall height is ours.'],
    zid_juzni: [Y.pod, Y.zid, 'zidovi cele', 'Severni 2,1 m, južni 1,84 m, istočni 0,9 m, ante 2,1 m (W79 str. 137). Visina zida je naša.', 'cella walls', 'North 2.1 m, south 1.84 m, east 0.9 m, antae 2.1 m (W79 p. 137). Wall height is ours.'],
    zid_istocni: [Y.pod, Y.zid, 'zidovi cele', 'Severni 2,1 m, južni 1,84 m, istočni 0,9 m, ante 2,1 m (W79 str. 137). Visina zida je naša.', 'cella walls', 'North 2.1 m, south 1.84 m, east 0.9 m, antae 2.1 m (W79 p. 137). Wall height is ours.'],
    mermerni_stub: [Y.pod, Y.stub, 'mermerni stubovi', 'Prečnik 47 cm, visina 3,87 m (W79 str. 137).', 'marble columns', 'Diameter 47 cm, height 3.87 m (W79 p. 137).'],
    trem_bocni: [Y.pod, Y.trem, 'bočni tremovi', 'Raspon 18,70 m na deset delova, devet stubova po strani (W79 str. 141). Krov je naš.', 'side porticoes', 'Span 18.70 m in ten bays, nine columns per side (W79 p. 141). Roof is ours.'],
    glavno_procelje: [Y.pod, VRH, 'pročelje sa zabatom', 'Šest zelenih stubova 0,65 × 5,52 m, prvo rešenje W79 (str. 139–141, sl. 5). Zabat je naš.', 'front façade with pediment', 'Six green columns 0.65 × 5.52 m, first reconstruction in W79 (pp. 139–141, fig. 5). Pediment is ours.']
  };
  const CELA = [0, VRH, 'cela visina (mera nije vezana za ravan)', 'Ceo hram. Modul, pravac ulaza i tumačenja nemaju svoju mernu ravan.', 'full height (measure not tied to a plane)', 'Whole temple. Module, entrance orientation and interpretations have no single measurement plane.'];
  const OSTALI = [0, 4, 'nije razvrstano po visini', '', 'not sorted by height', ''];
  function pojas(node, row, razvrstaj) {
    if (node.id !== 'L.H.V') return OSTALI;
    if (!razvrstaj) return CELA;
    return POJAS[row[2]] || CELA;
  }
  // o: {nodes,h,hex,mode,sub,omit79,razvrstaj,dz,top}
  function polje(o) {
    const N = o.nodes, h = o.h, dz = o.dz || 1, top = o.top || 18, S = Math.round(top / dz);
    const rows = N.map(n => G.subset(n, o.sub, o.mode).filter(r => !o.omit79 || !r[4].includes('W79')));
    const counts = rows.map(r => r.length);
    const cells = G.grid(N, h, !!o.hex);
    const dens = cells.map(c => 100 * c.parts.reduce((s, [i, w]) => s + counts[i] * w, 0) / h ** 2); // kao atlas.js
    // profil po čvoru: koliko reda pada u svaki sloj (zbir = counts[i])
    const prof = N.map((n, i) => {
      const p = new Float64Array(S);
      rows[i].forEach(r => {
        const [a, b] = pojas(n, r, o.razvrstaj !== false);
        for (let s = 0; s < S; s++) { const lo = Math.max(a, s * dz), hi = Math.min(b, (s + 1) * dz); if (hi > lo) p[s] += (hi - lo) / (b - a); }
      });
      return p;
    });
    // vox[k][s]: poređenja / 100 m² po metru visine
    const vox = cells.map(c => { const v = new Float64Array(S); c.parts.forEach(([i, w]) => { for (let s = 0; s < S; s++) v[s] += 100 * w * prof[i][s] / h ** 2 / dz; }); return v; });
    const ravni = {};
    rows[0].forEach(r => { const [a, b, ime, telo, ime_en, telo_en] = pojas(N[0], r, o.razvrstaj !== false); const k = ime + '|' + a + '|' + b; (ravni[k] = ravni[k] || { ime, ime_en: ime_en || ime, od: a, do: b, telo, telo_en: telo_en || telo, n: 0, redovi: [] }).n++; ravni[k].redovi.push(r); });
    return { rows, counts, cells, dens, vox, S, dz, top, ravni: Object.values(ravni).sort((x, y) => x.od - y.od || x.do - y.do) };
  }
  // tačka u konveksnom poligonu
  function unutra(p, x, y) { let zn = 0; for (let i = 0; i < p.length; i++) { const [a, b] = p[i], [c, d] = p[(i + 1) % p.length], s = (c - a) * (y - b) - (d - b) * (x - a); if (s !== 0) { if (zn && Math.sign(s) !== zn) return false; zn = Math.sign(s); } } return true; }
  const api = { polje, pojas, unutra, POJAS, CELA, H, VRH, M, Y };
  if (typeof module !== 'undefined') module.exports = api; else root.POLJE = api;
})(typeof window !== 'undefined' ? window : globalThis);
