// Dvojezični sloj za Atlas dokaza (01 karta odozgo + 02 Hram u 3D): srpski podrazumevano, engleski preko ?j=en (kao Hod v2).
// Bez spoljnih zavisnosti i mrežnih poziva; radi lokalno i na GitHub Pages.
(function (root) {
  const hasDoc = typeof document !== 'undefined' && typeof location !== 'undefined';
  const Q = hasDoc ? new URLSearchParams(location.search) : null;
  const en = !!(Q && Q.get('j') === 'en');
  if (hasDoc) document.documentElement.lang = en ? 'en' : 'sr-Latn';

  const t = (sr, e) => (en ? e : sr);
  const fmt = (v, n = 2) => (en ? Number(v).toFixed(n) : Number(v).toFixed(n).replace('.', ','));

  const NODES_EN = {
    'L.H.V': 'Large Temple',
    'L.P.1': 'Palace I',
    'L.H.M': 'Small Temple',
    'L.P.2': 'Palace II',
    'L.T': 'Baths',
    'L.U.IK': 'East Gate',
    'L.U.ZK': 'West Gate',
    'L.UL': 'Main Street'
  };
  const nodeName = o => (en ? (NODES_EN[o.id] || o.name) : o.name);

  const UNITS_EN = { lakat: 'cubits', odnos: 'ratio', godina: 'year', m: 'm' };
  const unit = u => (u === 'kategorija' ? '' : (en ? (UNITS_EN[u] || u) : u));

  const TERMS_EN = {
    // atributi (r[1])
    duzina: 'length',
    sirina: 'width',
    visina: 'height',
    jedinica_lakat: 'cubit unit',
    strana_ulaza_i_stepenista: 'entrance & stair side',
    proporcija_tlocrta: 'plan proportion',
    vidljivost_zrtvenika: 'altar visibility',
    afektivni_odgovor_praga: 'threshold response',
    duzina_kripte: 'crypt length',
    sirina_kripte: 'crypt width',
    debljina_zida: 'wall thickness',
    precnik_stuba: 'column diameter',
    visina_stuba: 'column height',
    raspon_trema: 'portico span',
    osni_razmak_stubova: 'column spacing',
    sirina_stepenista: 'stair width',
    duzina_stepenista: 'stair length',
    apsolutne_kote_predvorja: 'forecourt elevations',
    prolaz: 'passage',
    sirina_prolaza: 'passage width',
    visina_stepenika: 'step height',
    visina_dela: 'fragment height',
    urez_za_gredu_ispod_vrha_stabla: 'beam notch below shaft top',
    razmak_slojeva_izravnanja: 'levelling course spacing',
    kultna_posveta: 'cult dedication',
    godina_otkrivanja_frigidarium: 'frigidarium discovery year',
    prohodnost_kapije: 'gate passability',
    // merne ravni i delovi (r[2])
    platforma_temelj: 'foundation platform',
    stereobat_jezgro: 'stereobate core',
    sokl_donja_ivica: 'lower socle edge',
    ortostat_iznad_zakosenja: 'orthostate above chamfer',
    podijum_stereobat: 'podium / stereobate',
    modul_hrama: 'temple module',
    glavno_procelje: 'main façade',
    ortostat_mreza: 'orthostate grid',
    oko_165cm: 'eye level 165 cm',
    kripta_prostorija_1: 'crypt chamber 1',
    kripta_prostorija_2: 'crypt chamber 2',
    zid_severni: 'north wall',
    zid_juzni: 'south wall',
    zid_istocni: 'east wall',
    mermerni_stub: 'marble column',
    trem_bocni: 'side portico',
    stepeniste_istocno: 'east stairs',
    stepeniste_18_gazista: 'stairs (18 treads)',
    teren_3d_z: 'forecourt terrain z',
    D1_7_pod_bez_apside: 'D1.7 floor without apse',
    D1_4_dvorana: 'D1.4 hall',
    hodnik_A: 'corridor A',
    sala_C_poprecna: 'transverse hall C',
    D1_1__spolja_istok: 'D1.1 to outside east',
    D1_1__D1_16: 'D1.1 to D1.16',
    D1_1__D1_2: 'D1.1 to D1.2',
    D1_1__D1_3: 'D1.1 to D1.3',
    D1_3__spolja_zapad: 'D1.3 to outside west',
    D1_3__D1_4: 'D1.3 to D1.4',
    D1_4__D1_5: 'D1.4 to D1.5',
    D1_4__D1_6_zapadna: 'D1.4 to D1.6 west',
    D1_4__D1_6_istocna: 'D1.4 to D1.6 east',
    D1_16__D1_6: 'D1.16 to D1.6',
    zidovi_stanje_pri_iskopavanju: 'walls at excavation',
    ravan_zavrsetak_podnozja_pilastara_sever: 'north pilaster base top',
    pod_nise_iznad_mozaika: 'niche floor above mosaic',
    pod_nise_iznad_poslednjeg_stepenika: 'niche floor above top step',
    nisa_dva_stepenika: 'niche (two steps)',
    ispuna_nise_iznad_polja: 'niche fill above panel',
    stablo_veliko_palo: 'large fallen shaft',
    veliko_stablo: 'large shaft',
    trem_mali_stub_sa_gredom: 'portico small column with beam',
    zidanje: 'masonry',
    stepenisni_prostor_i_osnova: 'stair space and base',
    kljucni_plan_neobjavljen: 'unpublished key plan',
    terme_istocni_sektor: 'baths east sector',
    ulazni_prolaz: 'gate passage',
    // kategorijske vrednosti (r[5])
    istok: 'east',
    direktna_odozgo: 'direct from above',
    zaklonjena_masom_i_uglom: 'occluded by mass and angle',
    bocna_delom_otvorena: 'partly open to the side',
    hijerarhijska_iskljucenost_i_strahopostovanje: 'hierarchical exclusion and awe',
    'null (slepo mesto)': 'null (blind spot)',
    glavni_ulaz: 'main entrance',
    vrata: 'door',
    vrata_tri_stepenika_smer_nije_recen: 'door, three steps (direction unstated)',
    sporedni_ulaz: 'side entrance',
    vrata_tri_stepenika_nanize: 'door, three steps down',
    vrata_tri_stepenika_navise: 'door, three steps up',
    otvorena_zapadna_komunikacija: 'open western passage',
    glavni_ulaz_naselja: 'main settlement entrance',
    zazidana: 'walled up'
  };

  function term(s) {
    const str = String(s);
    if (en && Object.prototype.hasOwnProperty.call(TERMS_EN, str)) return TERMS_EN[str];
    return str.replaceAll('_', ' ')
      .replaceAll('duzina', 'dužina').replaceAll('sirina', 'širina')
      .replaceAll('stepenist', 'stepeništ').replaceAll('precnik', 'prečnik')
      .replaceAll('zrtvenika', 'žrtvenika').replaceAll('zakosenja', 'zakošenja');
  }

  function voice(v) {
    const str = String(v);
    if (!en) return str;
    return str.replace(/NEOBJAVLJEN_CRTEZ_USTANOVE \(vrednost izostavljena\)/g, 'UNPUBLISHED_INSTITUTE_DRAWING (value omitted)');
  }

  function book(b) {
    if (!en) return b;
    if (b[0] === 'AUTORI_MET') return [b[0], 'Paper authors / measurement from reproduction', b[2], 'Metrological and visual check by the authors'];
    if (b[0] === 'DWG_ZAVOD_GAMZ' && /Neobjavljen crtež/.test(b[3] || '')) return [b[0], 'Republic Institute for the Protection of Cultural Monuments', '', 'Unpublished institutional drawing; not part of this release'];
    return b;
  }

  const MODES_EN = {
    ALL: 'All comparisons',
    JEDAN_GLAS: 'Single voice',
    MULTI: 'Multiple voices agree',
    POTVRDJENO_NEZAVISNO: 'Two author circles',
    SPOR: 'Open dispute',
    SLEPO_MESTO: 'Missing data'
  };
  const SHAPES_EN = { hex: 'Hexagons', sq: 'Squares' };
  const NAMES_EN = ['Single voice', 'Same author circle', 'Two author circles', 'Gap', 'Dispute', 'Resolved'];

  function langHref(targetEn, params) {
    const p = new URLSearchParams(params || (hasDoc ? location.search : ''));
    if (targetEn) p.set('j', 'en'); else p.delete('j');
    const qs = p.toString();
    const base = !hasDoc ? './' : (location.protocol === 'file:' ? 'index.html' : (location.pathname.endsWith('.html') ? location.pathname.split('/').pop() : './'));
    return base + (qs ? '?' + qs : '');
  }

  function setLabelText(inputId, text, title) {
    const el = document.getElementById(inputId);
    if (!el || !el.parentElement) return;
    const lbl = el.parentElement;
    if (title !== undefined) lbl.title = title;
    for (const n of [...lbl.childNodes]) {
      if (n.nodeType === 3 && n.textContent.trim()) {
        n.textContent = (n === lbl.firstChild ? text + ' ' : ' ' + text);
        return;
      }
    }
  }

  function updateSiteNav(prefix, getParams) {
    const nav = document.getElementById('sajt');
    if (nav && en) {
      const links = nav.querySelectorAll('a');
      links.forEach(a => {
        const h = a.getAttribute('href') || '';
        if (h.includes('studio/')) { a.textContent = 'Studio'; a.href = prefix + 'studio/#jezik=en'; }
        else if (h.includes('atlas/')) { a.textContent = '3D atlas'; a.href = prefix + 'atlas/'; }
        else if (h.includes('v2/')) { a.textContent = 'Walk'; a.href = prefix + 'v2/?j=en'; }
        else if (h.includes('literatura/')) { a.textContent = 'Literature'; a.href = prefix + 'literatura/'; }
      });
    }
    const sw = document.getElementById('lang');
    if (sw) {
      const refresh = () => { sw.href = langHref(!en, getParams ? getParams() : undefined); };
      if (en) { sw.textContent = 'SR'; sw.lang = 'sr'; sw.title = 'Srpska verzija'; }
      else { sw.textContent = 'EN'; sw.lang = 'en'; sw.title = 'English version'; }
      refresh();
      sw.addEventListener('click', refresh);
      sw.addEventListener('pointerdown', refresh);
      return refresh;
    }
    return () => {};
  }

  function apply01(getParams) {
    const refreshLang = updateSiteNav('../', getParams);
    if (!en) return refreshLang;
    document.title = 'Evidence Atlas · Felix Romuliana';
    const crumb = document.querySelector('header small:first-child');
    if (crumb) {
      crumb.innerHTML = crumb.querySelector('a')
        ? '<a href="../">Felix Romuliana</a> &nbsp; / &nbsp; Evidence Atlas &nbsp; / &nbsp; 01'
        : 'Felix Romuliana &nbsp; / &nbsp; Evidence Atlas &nbsp; / &nbsp; 01';
    }
    const h1 = document.querySelector('main > h1'); if (h1) h1.textContent = 'Where is the evidence?';
    const lead = document.querySelector('main > p'); if (lead) lead.textContent = 'Compare the Large Temple and Palace I. Yellow shows denser records. Change the layer to see where sources agree.';
    const mode = document.getElementById('mode');
    if (mode) { mode.setAttribute('aria-label', 'Layer'); [...mode.options].forEach(o => { if (MODES_EN[o.value]) o.textContent = MODES_EN[o.value]; }); }
    const shape = document.getElementById('shape');
    if (shape) { shape.setAttribute('aria-label', 'Grid shape'); [...shape.options].forEach(o => { if (SHAPES_EN[o.value]) o.textContent = SHAPES_EN[o.value]; }); }
    setLabelText('size', 'Step');
    setLabelText('sub', 'Include rooms');
    setLabelText('omit79', 'Hide W79 rows', 'Removes comparisons tagged with W79 in the voices field');
    setLabelText('lines', 'Local drawing');
    const u3d = document.getElementById('u3d'); if (u3d) u3d.textContent = 'Temple in 3D →';
    const save = document.getElementById('save'); if (save) save.textContent = 'Download map · SVG';
    const csv = document.getElementById('csv'); if (csv) csv.textContent = 'Cells · CSV';
    const reset = document.getElementById('reset'); if (reset) reset.textContent = 'Reset view';
    const note = document.querySelector('section > div > p.muted');
    if (note) note.textContent = 'Step is the side of an equal-area square. Positions are approximate (about ±5 m).';
    const asideH = document.querySelector('aside > small'); if (asideH) asideH.textContent = 'Count and density / 100 m²';
    const pick = document.getElementById('pick'); if (pick) pick.setAttribute('aria-label', 'Building');
    const dets = document.querySelectorAll('footer > details');
    if (dets[0]) {
      dets[0].querySelector('summary').textContent = 'How is the colour computed and what is omitted?';
      const ps = dets[0].querySelectorAll('p');
      if (ps[0]) ps[0].textContent = 'For each comparison on a building we distribute a weight of 1 uniformly across its simplified footprint. In each cell we sum the shares of overlap area relative to each building’s area and convert them per 100 m². At the edge the colour dilutes. Shifting the grid changes local values. Cell counts also depend on building size.';
      if (ps[1]) ps[1].textContent = 'W79 is Brana Stojković-Pavelka’s study of the Large Temple (1988/89). The filter removes every row carrying that tag among the voices, including derived records. The remaining five temple rows do not prove independence from that study.';
      if (ps[2]) ps[2].textContent = 'Eight selected units inside and along the fortification perimeter. Including rooms adds only direct children from the Palace I hierarchy onto the parent footprint. Other outlines are for orientation. Zero means no matching comparison in the current selection. Drawing and model boundaries do not coincide everywhere. Colour does not indicate reliability, preservation or the location of an individual find.';
      if (ps[3]) ps[3].textContent = 'Multiple voices agree sums three agreement classifications in the Matrix. The separate layer for two author circles requires distinct roots and known author groups under the matrix rules. Independence of the original measurements requires additional verification.';
    }
    if (dets[1]) {
      dets[1].querySelector('summary').textContent = 'Figure for the paper · three planes of the Large Temple';
      const s2 = document.getElementById('save2'); if (s2) s2.textContent = 'Download figure · SVG';
    }
    if (dets[2]) {
      dets[2].querySelector('summary').textContent = 'Sources and provenance';
      const p = dets[2].querySelector('p');
      if (p) p.textContent = 'Končarević B. and Poturak S., Felix Romuliana, Epistemic 3D Atlas 0.5.1, model geometry (modified for this study, own layer CC BY-SA 4.0, exceptions in LICENSE §5). Matrix 2.3, comparisons and 3D dimension audit. The institutional drawing is not part of this release; values derived from it are omitted while the comparisons are retained. English is a translation of the interface; raw Matrix 2.3 citations remain in Serbian.';
    }
    return refreshLang;
  }

  function apply02(getParams) {
    const refreshLang = updateSiteNav('../../', getParams);
    if (!en) return refreshLang;
    document.title = 'Temple in 3D · Evidence Atlas · Felix Romuliana';
    const sc = document.getElementById('scena'); if (sc) sc.setAttribute('aria-label', 'Large Temple in 3D; spatial glow shows record density');
    const otv = document.getElementById('otvori'); if (otv) otv.setAttribute('aria-label', 'Settings');
    const smalls = document.querySelectorAll('#ploca > small');
    if (smalls[0]) {
      smalls[0].innerHTML = smalls[0].querySelector('a')
        ? '<a href="../../">Felix Romuliana</a> &nbsp;/&nbsp; Evidence Atlas &nbsp;/&nbsp; 02'
        : 'Felix Romuliana &nbsp;/&nbsp; Evidence Atlas &nbsp;/&nbsp; 02';
    }
    if (smalls[1]) smalls[1].textContent = 'Height bands and their bodies';
    if (smalls[2]) smalls[2].textContent = 'Selected cell';
    const h1 = document.querySelector('#ploca > h1'); if (h1) h1.textContent = 'Temple in 3D';
    const lead = document.querySelector('#ploca > p');
    if (lead) lead.textContent = 'Light in space shows record density. Where more comparisons exist, the fog glows brighter. Where none exist, space stays dark. The vertical sum of light equals the cell on the Atlas 01 map.';
    const vo = document.getElementById('v-obilazak'); if (vo) vo.textContent = 'Orbit';
    const vh = document.getElementById('v-hod'); if (vh) vh.textContent = 'Walk';
    const vz = document.getElementById('v-odozgo'); if (vz) vz.textContent = 'Top view';
    const vx = document.getElementById('v-zatvori'); if (vx) vx.title = 'Hide panel';
    const mode = document.getElementById('mode');
    if (mode) { mode.setAttribute('aria-label', 'Layer'); [...mode.options].forEach(o => { if (MODES_EN[o.value]) o.textContent = MODES_EN[o.value]; }); }
    const shape = document.getElementById('shape');
    if (shape) { shape.setAttribute('aria-label', 'Grid shape'); [...shape.options].forEach(o => { if (SHAPES_EN[o.value]) o.textContent = SHAPES_EN[o.value]; }); }
    const dz = document.getElementById('dz');
    if (dz) { dz.setAttribute('aria-label', 'Layer height'); [...dz.options].forEach(o => { o.textContent = o.textContent.replace(',', '.'); }); }
    setLabelText('size', 'Step');
    setLabelText('dz', 'Layer');
    setLabelText('omit79', 'Hide W79 rows', 'Removes comparisons tagged with W79 in the voices field');
    setLabelText('razvrstaj', 'By measurement plane', 'Each row goes into the height band of its measurement plane. Unchecked: uniform across the full height.');
    setLabelText('magla', 'Fog');
    setLabelText('konture', 'Outlines');
    setLabelText('presek', 'Section', 'Removes the stone facing of the stereobate. Reveals the rubble core and both crypt chambers.');
    const leg = document.querySelectorAll('#legenda span');
    if (leg[0]) leg[0].textContent = 'no records';
    if (leg[1]) leg[1].textContent = 'dense';
    const u2d = document.getElementById('u2d'); if (u2d) u2d.textContent = '← Atlas 01 · same map in 2D';
    const png = document.getElementById('png'); if (png) png.textContent = 'Snapshot · PNG';
    const det = document.querySelector('#ploca > details');
    if (det) {
      det.querySelector('summary').textContent = 'What is computed and where the limits are';
      const ps = det.querySelectorAll('p');
      if (ps[0]) ps[0].textContent = 'Grid, layers and comparison counts are identical to Atlas 01 (Matrix 2.3). Each row is distributed uniformly over the building footprint and, in this view, across the height band of its measurement plane. Summing vertically in any cell reproduces the map value, so the top view and the 2D map agree.';
      if (ps[1]) ps[1].textContent = 'Height bands are our reading of each measurement plane, not data from the sources. Dimensions without a plane, such as the temple module, spread uniformly over the full height. Weight is uniform within the footprint, so the crypt is not localized to the south half of the temple.';
      if (ps[2]) ps[2].textContent = 'The temple follows Stojković-Pavelka 1989 (W79, pp. 136–141): platform 32.4 × 23.8 m, stereobate 30.20 × 21.76 m in six courses of 0.59 m, core 21.5 × 18.75 m, crypt, cella walls, stairs with 18 treads, side porticoes and six front columns from the first reconstruction. The same numbers build both the light band and the geometry, so clicking a band highlights its body.';
      if (ps[3]) ps[3].textContent = 'Our reading, not from the sources: platform height 0.86 m (4.40 − 6 × 0.59), cella width 13 m from the stair module, crypt and door positions, wall heights, roofs and pediment. Ground is flat although W79 notes a 3% slope. Light does not denote reliability, preservation or the position of a single find. The institutional drawing is not part of this release.';
    }
    const keys = { w: 'Forward', a: 'Left', s: 'Back', d: 'Right' };
    document.querySelectorAll('#tasteri button').forEach(b => { if (keys[b.dataset.k]) b.setAttribute('aria-label', keys[b.dataset.k]); });
    return refreshLang;
  }

  const api = { en, t, fmt, nodeName, unit, term, voice, book, NAMES_EN, langHref, apply01, apply02 };
  if (typeof module !== 'undefined') module.exports = api; else root.JEZIK = api;
})(typeof window !== 'undefined' ? window : globalThis);
