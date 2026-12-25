// Romulijana · Hod — zapis prolaska (ugovor: hod/ugovor/FPS-FENOMENOLOGIJA.md §3, rezimi.json → zapis_prolaska).
// Čist modul: isti kôd beleži čoveka u pregledaču i bota u Node-u.
//   Z1 moglo se videti: po pređenom metru, udeo svakog čvora koji se vidi iz tačke oka, bez obzira na pravac pogleda.
//   Z2 ušlo u kadar:    isti uzorak, udeo tačaka čvora koje su vidljive I u vidnom polju; trajanje u kadru po čvoru.
//   Z3 izdvojeno:       čin posetioca (upit, zastoj, materijalizacija, poluga, uloga, stajalište).
//   Z4 zapamćeno:       nije građeno (traži praznu osnovu posle hoda).
// Odstupanja od ugovora, izrečena: Z1 i Z2 su po čvoru (9 čvorova), ne po telu; Z2 daje udeo tačaka čvora u kadru, ne udeo ekrana.
// Privatnost: zapis živi u pamćenju strane i izlazi samo kao fajl koji posetilac sam sačuva. Nema imena ni oznake uređaja.

export const CVOROVI = ['L.U.2', 'L.U.K', 'L.U.IK', 'L.U.ZK', 'L.U.1', 'L.H.V', 'L.P.1', 'L.P.PE', 'L.P.AU'];

// merilo: za svaki čvor tačke po površini njegovih tela; meri(ex, ey, ez, uKadru) → [{ vid, mog, kadar }] redom po CVOROVI
export function merilo(S, tela, meta, uzorci, poCvoru = 160) {
  const M = CVOROVI.map(cv => {
    // tela 3D snimka (a.sken) dobijaju svoje tačke: tačke modela ostaju iste kao bez snimka, pa su zapisi uporedivi
    const koja = meta.map((a, i) => a.cvor === cv && !a.sken ? i : -1).filter(i => i >= 0), snimak = meta.map((a, i) => a.cvor === cv && a.sken && a.cilj ? i : -1).filter(i => i >= 0);
    const svoje = new Uint8Array(tela.length); for (const i of koja) svoje[i] = 1; for (const i of snimak) svoje[i] = 1;
    return { cvor: cv, UZ: (koja.length ? uzorci(tela, koja, poCvoru) : []).concat(snimak.length ? uzorci(tela, snimak, poCvoru) : []), svoje };
  });
  const meri = (ex, ey, ez, uKadru) => M.map(m => {
    let vid = 0, mog = 0, kadar = 0;
    for (const u of m.UZ) {
      if (!S.aktivno[u.telo] || (ex - u.x) * u.nx + (ey - u.y) * u.ny + (ez - u.z) * u.nz <= 0) continue;
      const r = S.zaklon(ex, ey, ez, u.x, u.y, u.z, m.svoje); if (r === 2) continue;
      mog++; if (r === 0) { vid++; if (uKadru && uKadru(u.x, u.y, u.z)) kadar++; }
    }
    return { vid, mog, kadar };
  });
  meri.tacaka = M.map(m => m.UZ.length);
  return meri;
}

const z3 = (x, d = 3) => x == null ? null : +x.toFixed(d);

export function zapisnik({ zaglavlje, meri, korak_m = 1, mirno_s = 2 }) {
  const Z = { schema: 'romulijana/hod-zapis/v1', zaglavlje,
    sta_je_sta: 'Z1 je račun nad modelom. Z2 i Z3 su ponašanje jedne današnje osobe (ili bota) pred modelom, ne opažaj istorijskog posmatrača. Udeo je udeo tačaka po površini tela čvora (' + (meri.tacaka || []).join(', ') + ' po čvoru), ne udeo ekrana.',
    cvorovi: CVOROVI,
    z1_kolone: ['predjeno_m', 't_s', 'x', 'z', 'oko_y', ...CVOROVI.map(c => 'vidi:' + c)], z1: [],
    z2_kolone: ['predjeno_m', 't_s', 'azimut_deg', 'nagib_deg', ...CVOROVI.map(c => 'kadar:' + c)], z2: [],
    z2_trajanje_u_kadru_s: Object.fromEntries(CVOROVI.map(c => [c, 0])),
    z3: [], z4: null, z4_napomena: 'zapamćeno (mesta označena na praznoj osnovi posle hoda) nije građeno',
    zbir: null };
  let poslM = -1e9, poslT = -1e9, uKadruPre = null, otvorenZastoj = null;
  const api = {
    Z,
    // zove se svaki kadar; uzorak pada na svaki pređeni metar, a dok hodač stoji na svake dve sekunde (da pogled u mestu uđe u Z2)
    uzorak(H, okoY, uKadru, t) {
      if (H.predjeno - poslM < korak_m && t - poslT < mirno_s) return false;
      const dt = poslT < 0 ? 0 : t - poslT;
      if (uKadruPre) for (let i = 0; i < CVOROVI.length; i++) if (uKadruPre[i]) Z.z2_trajanje_u_kadru_s[CVOROVI[i]] = +(Z.z2_trajanje_u_kadru_s[CVOROVI[i]] + dt).toFixed(2);
      const r = meri(H.x, okoY, H.z, uKadru);
      Z.z1.push([z3(H.predjeno, 1), z3(t, 1), z3(H.x, 2), z3(H.z, 2), z3(okoY, 2), ...r.map(q => q.mog >= 12 ? z3(q.vid / q.mog) : null)]);
      const az = ((-H.pravac * 180 / Math.PI) % 360 + 360) % 360;      // 0 = sever, 90 = istok
      Z.z2.push([z3(H.predjeno, 1), z3(t, 1), z3(az, 1), z3(H.nagib * 180 / Math.PI, 1), ...r.map(q => q.mog >= 12 ? z3(q.kadar / q.mog) : null)]);
      uKadruPre = r.map(q => q.kadar > 0); poslM = H.predjeno; poslT = t; return true;
    },
    cin(vrsta, H, t, podaci = {}) { const e = { t_s: z3(t, 1), predjeno_m: z3(H.predjeno, 1), xz: [z3(H.x, 2), z3(H.z, 2)], cin: vrsta, ...podaci }; Z.z3.push(e); return e; },
    zastoj(H, t, podaci) { if (!otvorenZastoj) otvorenZastoj = api.cin('zastoj', H, t, { ...podaci, trajanje_s: 0 }); },
    krajZastoja(t) { if (otvorenZastoj) { otvorenZastoj.trajanje_s = z3(t - otvorenZastoj.t_s, 1); otvorenZastoj = null; } },
    // sažetak: za svaki čvor prvi metar na kome se vidi, srednji udeo i broj metara bez njega
    zavrsi(H, t) {
      api.krajZastoja(t);
      const po = {};
      CVOROVI.forEach((c, i) => {
        const k = 5 + i, sa = Z.z1.filter(r => r[k] != null); if (!sa.length) { po[c] = null; return; }
        const prvo = sa.find(r => r[k] > 0), kad = Z.z2.filter(r => r[4 + i] > 0).length;
        po[c] = { prvo_vidjenje_m: prvo ? prvo[0] : null, srednji_udeo: z3(sa.reduce((s, r) => s + r[k], 0) / sa.length), uzoraka_bez: sa.filter(r => r[k] === 0).length, uzoraka_u_kadru: kad, u_kadru_s: Z.z2_trajanje_u_kadru_s[c] };
      });
      Z.zbir = { predjeno_m: z3(H.predjeno, 1), trajanje_s: z3(t, 1), uzoraka: Z.z1.length, cinova: Z.z3.length, po_cvoru: po };
      return Z;
    }
  };
  return api;
}
