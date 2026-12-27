# Romulijana — mapa projekta

Generisano iz baze komandom `node alati/mapa.js`; ne menjati ručno. Otvorena pitanja se uređuju u [`baza/otvoreno.json`](baza/otvoreno.json).

**Stanje 27.12.2026 (izdanje 0.5.1):** ova mapa raspoređuje ono što projekat ima u bazi — izvore, tvrdnje sa dokazima, celine lokaliteta, dosijee, otvorena pitanja, alate i javne aplikacije (3D atlas, Studio i Hod v2).

## 1. Brojke

| Šta | Koliko | Gde |
|---|---:|---|
| Izvori | 110 (jezgro 8, literatura 51, karte/podloge/foto 51) | [baza/izvori.json](baza/izvori.json) |
| Indeksirane jedinice teksta | 2.959 | `tekst/<ID>/pNNN.txt`, baza/strane.jsonl |
| Tvrdnje | 109 u 7 registara | `baza/tvrdnje-*.jsonl` |
| Dokazi (izvor, strana, red, sidro, SHA-256) | 535 | uz svaku tvrdnju |
| Veze među tvrdnjama | 140 | uz svaku tvrdnju |
| Čvorovi hijerarhije | 67 | [baza/hijerarhija.json](baza/hijerarhija.json) |
| Stabilni objekti (crkve, krstionica) | 3 | [baza/objekti.json](baza/objekti.json) |
| Otvorena pitanja | 15 | [baza/otvoreno.json](baza/otvoreno.json) |

## 2. Otvorena pitanja (stanje znanja)

### sporno u izvorima (4)

- **O-03 · Pilastar sa tetrarsima.** Druga tetrarhija (305/306) ili treća (308, posle Karnuntuma), i šta znači prazan medaljon?
  - Imamo: Živić/Srejović: druga tetrarhija (RU-005); Čanak-Medić/Stojković-Pavelka: treća (RU-006); vizuelna provera reljefa (RV-002, RV-003).
  - Nedostaje: Nezavisna ikonografska studija; u korpusu nema presude.
  - Tvrdnje: RU-005, RU-006, RV-002, RV-003 · dosije: [pregled/UMETNOST.md](pregled/UMETNOST.md)
- **O-04 · Romulina apoteoza.** Na čemu počiva datum apoteoze 294/295?
  - Imamo: Tri datuma iste škole na istom nalazu 15 zlatnika sa lomače 1 (najmlađi poč. 294): „neposredno pre 306“ (R08 snimak 22 / št. 49, vizuelno potvrđeno na IM000033.JPG — u štampi je 305/306, pre 306 i 303 za trijumf; R01 št. 141 gde je 294 TPQ), „leto 303“ (R04 št. 163) i „294/poč. 295“ (R04 št. 53 nap. 18 po Vasić 2007; št. 153, odsustvo reformisanih aureusa). Laktancije DMP 11 (R04 št. 215 nap. 11; primarni tekst W88, pogl. 10–11) uvodi priču unatrag („hanc causam fuisse cognovi“) i govori u imperfektu, pa ne dokazuje da je Romula živa 302/303 (RU-018, RT-011, RV-011, RT-029).
  - Nedostaje: Izvorni rad M. Vasić 2007 (u literaturi za teren već zaveden pod J21/J69) i primarno citirani radovi u R04 št. 153 nap. 23–29 (Borić-Brešković 1994, 160–179; 2009, 343–357; Vasić M. 2008, 57–62); ¹⁴C datovanje ugljenisanog drveta sa lomače 1 i tipologija fibula iz konteksta.
  - Tvrdnje: RU-018, RT-011, RU-019, RV-011, RT-029 · dosije: [pregled/UMETNOST.md](pregled/UMETNOST.md)
- **O-05 · Kome je posvećen mali hram (C).** Kult Dive Romule (R01/R04) ili Kibele sa taurobolijumom (R02/R05)?
  - Imamo: Tvrdnja o malom hramu i Divi Romuli (RT-008) i sakralna osa hramova (RT-007); razilaženje je zapisano u rečniku (RECNIK.jsonl, „Mali hram (C)“).
  - Nedostaje: Epigrafski ili kultni nalaz koji presuđuje; u korpusu ga nema.
  - Tvrdnje: RT-007, RT-008 · dosije: [pregled/TOPOLOGIJA.md](pregled/TOPOLOGIJA.md)
- **O-06 · Faze gradnje i datovanje mlađeg bedema.** Jedan desetogodišnji proces gradnje ili dve etape („Romulianum“ 297–306 / palata 306–316); mlađi bedem tetrarhijski ili Konstantinov?
  - Imamo: R02/R05: gradnja „u jednom dahu“; podela na etape samo iz legende Skice 6 (R02). R06 (1978) mlađi bedem pripisuje Konstantinu, R04 (2010) tetrarhiji (RT-002, RT-003, SAZETAK).
  - Nedostaje: Stratigrafska objava sloja 2 sa apsolutnim datumima.
  - Tvrdnje: RT-002, RT-003, RS-001 · dosije: [SAZETAK.md](SAZETAK.md)

### delimično razrešeno (3)

- **O-01 · Datovanje mlađe bazilike (ROM-CH-P1-LATE).** Da li je mlađa trobrodna bazilika nad južnim dvoranama Palate I podignuta u VI veku (Petković) ili u X–XI veku (Janković)?
  - Imamo: Oba datovanja u istom zborniku R04 (RS-011, RS-012); Janković u R04 št. 205 nap. 16 revidira sopstveno datovanje iz R05 (RS-010). Čanak-Medić (R06 št. 138: apsida spolja trapezasta) i Janković (R04 št. 205: spolja petougaona) nezavisno beleže odsustvo ukrasa VI veka odn. kamenog ukrasa i antičkih stubova i dopuštaju da crkva nije dovršena (RD-010). Podovi, keramika i litijski krst ne presuđuju (RD-001–RD-008). W21 (Petković 2011) daje gradnju sredinom VI veka uz moguću obnovu u X veku (RD-009).
  - Nedostaje: Profili i dnevnik iskopavanja, karton inv. 851; stratigrafski odnos grobova i temeljnih rovova, ¹⁴C ugljena iz maltera i keramika iz zapune temelja.
  - Tvrdnje: RS-009, RS-010, RS-011, RS-012, RD-007, RD-008, RD-009, RD-010 · dosije: [pregled/DATOVANJE-BAZILIKE.md](pregled/DATOVANJE-BAZILIKE.md)
- **O-07 · Veliki hram — metrologija.** Kojom merom je projektovan veliki hram i zašto se brojevi W79 ne slažu?
  - Imamo: Poreklo „lakta“ 47,2–47,7 cm: stopa zapadne kapije i kule mlađeg utvrđenja 31,5–31,8 cm × 1,5, R06 nap. 130 (RH-011). Prividni nesklad između donjeg stereobata (30,20 × 21,76 m = 64 × 46 lakata = 96 × 69 stopa od 31,5 cm) i 63 × 45 lakata u W79 str. 138 razrešava zakošenje sokla u 2. redu od 24 cm (≈ 1/2 lakta) sa svake strane (Sl. 3): ravan ortostata (29,72 × 21,28 m) iznosi tačno 63 × 45 lakata i čini autorkinu modularnu mrežu 7 × 5 modula od 9 × 9 lakata (7:5 ≈ √2, RH-010). Naspram toga opeka, stariji bedem i tetrapilon (rekonstruisana visina 13,32 m = 45 stopa u R04 s.145; iskopana osnova 10,64 × 11,65 m u R08 s.161) prate rimsku stopu ~29,6–29,7 cm. Zapažanje: raspon bočnog trema 18,70 m = 63 rimske stope; prečnik mermernog stuba 47 cm ≈ „lakat“.
  - Nedostaje: Premer hrama sa kotama; Wilson Jones, dodatak B (tabele stubova).
  - Tvrdnje: RH-001, RH-006, RH-010, RH-011, RH-012 · dosije: HRAMOVI-LITERATURA.md
- **O-09 · Veliki hram — razmak stubova 205 cm na pročelju.** Da li je 205 cm svetli ili osovinski razmak?
  - Imamo: Dvosmislenost je opisana u RH-006. Merenje na W79 sl. 4 i R04 planu XXX (RH-012) isključuje svetlo čitanje: raspon krajnjih stubova je 10,9–11,6 m, a svetli razmak bi dao 13,5 m. Crteži, međutim, imaju četiri stuba u tri nejednaka polja, a tekst šest nosećih elemenata.
  - Nedostaje: Crtež prve (klasične) varijante sa šest elemenata; u korpusu ga nema.
  - Tvrdnje: RH-005, RH-006, RH-012 · dosije: HRAMOVI-LITERATURA.md

### otvoreno, traži izvor van korpusa (7)

- **O-02 · Torzo u oklopu i Jupiterova statua.** Da li fragmenti „muškarca u oklopu“ iz R02 pripadaju Jupiterovoj statui ili carskom torzu?
  - Imamo: Herkul iz R02 = R04 sl. 72; Jupiter (R04 sl. 69 = R08 br. 76) je drugi predmet (RU-017, RV-004, RV-005); torzo imperatora u oklopu (RU-020).
  - Nedostaje: Katalog skulpture Živić 2005/2007.
  - Tvrdnje: RU-009, RU-017, RU-020, RV-004, RV-005 · dosije: [pregled/UMETNOST-VIZUELNO.md](pregled/UMETNOST-VIZUELNO.md)
- **O-10 · Veliki hram — sirijske analogije.** Da li su tremovi sa tri strane i zasvedena kripta preuzeti iz hramova Hosn Sfiri, Kalat Fakra i Hibarija?
  - Imamo: Teza iz R04 str. 87 (Čanak-Medić i Stojković-Pavelka); bibliografski opis Segal 2013, Stamper 2005, Wilson Jones 2000, Orlin 1997, Mierse 1999 u HRAMOVI-LITERATURA.md.
  - Nedostaje: Bibliotečki primerci: Segal 2013 (br. 14–16, 18–19), Krencker i Zschietzschmann 1938, Ward-Perkins 1974 sl. 349.
  - Tvrdnje: RH-005, RH-009 · dosije: HRAMOVI-LITERATURA.md
- **O-11 · Citirani, a nedostupni izvori.** Šta dodaju radovi koje korpus citira, a nemamo ih?
  - Imamo: Citati preko R04 i R07.
  - Nedostaje: Srejović i Vasić, Imperial Mausolea (1993–94); Č. Vasić 1997; S. Petković 2008; objave posle 2017.
  - Tvrdnje: — · dosije: [SAZETAK.md](SAZETAK.md)
- **O-12 · Širi tetrarhijski kontekst.** Kako se Romulijana odnosi prema Medijani, Šarkamenu, Solunu i Splitu?
  - Imamo: Regionalni čvorovi R.* i paralele u hijerarhiji; bratski projekat Medijana.
  - Nedostaje: Uporedna analiza; nije rađena.
  - Tvrdnje: — · dosije: [SAZETAK.md](SAZETAK.md)
- **O-13 · Orijentacija i kalendar.** Da li su ose hramova, mauzoleja i kapija vezane za kalendarske datume (carski praznici, 1. maj 305, dvadesetogodisnjica vladavine)?
  - Imamo: U korpusu nema izmerenih azimuta hramova ni mauzoleja; orijentacije su relacione (R02 št. 79, R08 s.23, W20 s.8), a jedini brojčani ugao je zaokret dekumanusa za ~3° u mlađoj fazi (R06 št. 164; RT-013). Lomača 2 razrešena na planu R08 sl. 83 (IM000086.JPG) i R01 Fig. 16a: pravac je gotovo sever–jug (~5° istočno od severa; tekst R08 „sever–jug“ odgovara planu, dok je „severoistok–jugozapad“ iz R01/R04 usmeno preuveličavanje blagog otklona; RV-012). T7: izračunati izlasci sunca za 305. g. za 12 datuma; poklapanje bez unapred zapisane hipoteze nema dokaznu vrednost.
  - Nedostaje: Georeferenciranje osa (baza/georef) i profil horizonta; pun tekst Mladenović 2009 (AJA — zapis i sažetak su već u literatura-teren pod J05).
  - Tvrdnje: RT-013, RV-012 · dosije: [SAZETAK.md](SAZETAK.md)
- **O-14 · Put povorke palata - Magura.** Kojim je putem isla povorka od palate do mauzoleja na Maguri i koje je prostore i kapije presecala?
  - Imamo: Prostorni odnos palate i Magure u hijerarhiji; tumuli apoteoze nad lomacama.
  - Nedostaje: Rekonstrukcija trase, kapije i visinske razlike.
  - Tvrdnje: — · dosije: [SAZETAK.md](SAZETAK.md)
- **O-15 · Vreme kao uslov dozivljaja.** Kakvo je bilo vreme na dan ceremonija i kako ono menja dozivljaj prostora?
  - Imamo: Nista u korpusu (0 pogodaka za klimu i vreme u 546 zapisa).
  - Nedostaje: Tri sloja: klima epohe iz prirodnih zapisa, danasnji mesecni podaci stanice Zajecar kao poredjenje, pisani trag o vremenu na samim dogadjajima.
  - Tvrdnje: — · dosije: [SAZETAK.md](SAZETAK.md)

### razrešeno (1)

- **O-08 · Veliki hram — ulaz u celu.** Da li se u celu ulazilo sa zapada (W79, str. 144)?
  - Imamo: Fasada, stepenište i crteži W79 i R04 str. 82 stavljaju ulaz u celu Velikog hrama na istok; rečenica „sa zapada“ u W79 str. 144 je verovatno štamparska greška za samu celu (RH-008). Razgraničenje: podatak W20 str. 22 da zapadna kapija postaje glavni ulaz u Justinijanovoj fazi (a u X–XI v. je zazidana, R04 št. 205) odnosi se na kapije utvrđenja (RS-019 / O-14), ne na celu Velikog hrama.
  - Tvrdnje: RH-008, RS-019 · dosije: HRAMOVI-LITERATURA.md

## 3. Tvrdnje po temama

| Registar | Tema | Tvrdnji | Dokaza | Statusi | Dosije |
|---|---|---:|---:|---|---|
| [datovanje](baza/tvrdnje-datovanje.jsonl) | Podovi, keramika i litijski krst | 10 | 24 | objavljeni dokazi sa ogranicenjima 10 | [DATOVANJE-BAZILIKE.md](pregled/DATOVANJE-BAZILIKE.md) |
| [hramovi](baza/tvrdnje-hramovi.jsonl) | Veliki hram (W79 i literatura o hramovima) | 12 | 68 | potkrepljeno izvedenim tekstom 5; objavljeni dokazi sa ogranicenjima 6; vizuelno pregledano na reprodukciji 1 | HRAMOVI-LITERATURA.md |
| [putevi](baza/tvrdnje-putevi.jsonl) | Putevi i prilaz | 3 | 29 | potkrepljeno izvedenim tekstom 2; objavljeni dokazi sa ogranicenjima 1 | [PUTEVI.md](pregled/PUTEVI.md) |
| [slojevi](baza/tvrdnje-slojevi.jsonl) | Slojevi posle palate | 20 | 59 | potkrepljeno izvedenim tekstom 19; objavljeni dokazi sa ogranicenjima 1 | [SLOJEVI.md](pregled/SLOJEVI.md) |
| [topologija](baza/tvrdnje-topologija.jsonl) | Topografija i prostorne celine | 31 | 244 | potkrepljeno izvedenim tekstom 18; objavljeni dokazi sa ogranicenjima 13 | [TOPOLOGIJA.md](pregled/TOPOLOGIJA.md) |
| [umetnost](baza/tvrdnje-umetnost.jsonl) | Natpis, skulptura i mozaici | 21 | 75 | potkrepljeno izvedenim tekstom 20; objavljeni dokazi sa ogranicenjima 1 | [UMETNOST.md](pregled/UMETNOST.md) |
| [vizuelno](baza/tvrdnje-vizuelno.jsonl) | Vizuelna provera umetnosti | 12 | 36 | vizuelno pregledano na reprodukciji 12 | [UMETNOST-VIZUELNO.md](pregled/UMETNOST-VIZUELNO.md) |

<details><summary>Sve tvrdnje (ID · tema · vrsta · izvori)</summary>

| ID | Tema | Vrsta | Izvori dokaza | Čvorovi |
|---|---|---|---|---|
| RD-001 | pod mlađe bazilike | uporedni objavljeni nalaz | R06, R05 | L.HR, L.P.1, F.KA, F.SV |
| RD-002 | nasipanje i faze temelja | objavljeni nalaz i tumacenje | R05 | L.HR, L.P.1, F.KA, F.SV |
| RD-003 | keramika nad malterom i krečanom | objavljeni kontekst | R05 | L.HR, L.P.1, F.KA, F.SV |
| RD-004 | pećnjaci u prostoru priprate | autorski hronoloski argument | R05 | L.HR, L.P.1, F.KA, F.SV |
| RD-005 | identitet litijskog krsta | kataloski opis | R05, R04 | L.HR, F.KA, F.SV |
| RD-006 | mesto nalaza krsta | objavljeni kontekst | R05 | L.HR, L.P.2, F.SV |
| RD-007 | promena datovanja krsta | autorska revizija | R04 | L.HR, L.P.1, F.KA, F.SV |
| RD-008 | šta bi razrešilo datovanje | nasa sinteza i otvoreno pitanje | R04, R06 | L.HR, L.P.1, F.KA, F.SV |
| RD-009 | datovanje bazilike II — podignuta sredina VI veka, moguća obnova u X veku | objavljeni nalaz | W21 | L.HR, L.P.1, F.KA, F.SV |
| RD-010 | mlađa bazilika — oblik apside i odsustvo kamenog ukrasa | uporedni objavljeni nalaz | R06, R04 | L.HR, L.P.1, F.KA, F.SV |
| RH-001 | veliki hram — platforma, jezgro i stereobat | objavljeni nalaz merenje | W79 | L.H.V |
| RH-002 | veliki hram — dvojna kripta | objavljeni nalaz merenje | W79 | L.H.V |
| RH-003 | veliki hram — zidovi cele, ante i aditon | objavljeni nalaz merenje | W79 | L.H.V |
| RH-004 | veliki hram — nađeni arhitektonski elementi | objavljeni nalaz | W79 | L.H.V, N.SK |
| RH-005 | veliki hram — tri varijante izgleda, usvojena treća | rekonstrukcija predlog | W79, R04 | L.H.V |
| RH-006 | veliki hram — raspored stubova (modul tremova) | rekonstrukcija predlog | W79 | L.H.V |
| RH-007 | veliki hram — svod cele i krov | rekonstrukcija predlog | W79 | L.H.V |
| RH-008 | veliki hram — ulaz u celu: nesklad u izvoru | nesklad izvora | W79, R04 | L.H.V |
| RH-009 | veliki hram — materijal, poreklo i teza o promeni projekta | objavljeni nalaz i tumacenje | W79 | L.H.V, F.T |
| RH-010 | veliki hram — metrološka provera lakta | izvedena metroloska provera | W79, R04 | L.H.V |
| RH-011 | veliki hram — poreklo „lakta“ od 47,2–47,7 cm | veza izvora | R06, W79 | L.H.V, L.U.1, L.U.2, L.U.ZK, I.CM |
| RH-012 | veliki hram — pročelje: tekst (205 cm, šest elemenata) prema crtežima | izvedeno merenje sa crteza | W79, R04 | L.H.V |
| RP-001 | saobracajnice | usaglasenost teksta i merenja | R06, R05 | R.ZA, L.HO, R.DA |
| RP-002 | prilazni_put | tumacenje autora | R06, R04 | R.ZA, L.HO, L.U |
| RP-003 | prokopije_romulijana_u_oblasti_akvis | anticka geografija | W91, W104, W105, W106 | L, R.AQ |
| RS-001 | stratigrafija | objavljena periodizacija | R02 | F.KA, F.SV, L.KN |
| RS-002 | ponovno naseljavanje | autorsko datovanje | R02 | F.KA, L.KN |
| RS-003 | požari i istorijski događaji | autorska hipoteza | R02 | F.KA, L.KN |
| RS-004 | faze naselja posle palate | objavljena periodizacija | R04 | F.KA, L.KN, L.HR |
| RS-005 | radionice | objavljeni nalaz i tumacenje | R04 | F.KA, L.KN, L.P.1 |
| RS-006 | metalurgija | objavljeni nalaz i tumacenje | R04 | F.KA, L.KN |
| RS-007 | bazilika I | uporedno datovanje | R06, R04 | L.HR, L.P.1, F.KA |
| RS-008 | identitet mlađe bazilike | nasa radna korelacija | R06, R05, R04 | L.HR, L.P.1, F.KA, F.SV |
| RS-009 | datovanje mlađe bazilike 1978 | autorsko datovanje | R06 | L.HR, F.KA |
| RS-010 | datovanje mlađe bazilike 1983 | autorsko otvoreno pitanje | R05 | L.HR, F.KA, F.SV |
| RS-011 | datovanje mlađe bazilike Petković 2010 | autorsko datovanje | R04 | L.HR, F.KA |
| RS-012 | datovanje mlađe bazilike Janković 2010 | autorska revizija | R04 | L.HR, F.SV |
| RS-013 | broj crkava i ograničenja | autorska sinteza | R04 | L.HR, F.KA |
| RS-014 | napuštanje u VII veku | autorska hipoteza | R02, R04 | F.KA, L.KN |
| RS-015 | srednjovekovni povratak | uporedno datovanje | R02, R05, R04 | F.SV, L.KN |
| RS-016 | stanovanje i preuređenje | objavljeni nalaz i tumacenje | R04 | F.SV, L.KN, L.P.1, L.P.2 |
| RS-017 | groblja | objavljeni nalaz | R04 | F.SV, L.KN |
| RS-018 | kraj srednjovekovnog naselja | autorska hipoteza | R02, R04 | F.SV, L.KN |
| RS-019 | promena glavnog ulaza u utvrđenje u VI i X–XI veku | objavljeni nalaz i razgranicenje | W20, R04 | L.U.IK, L.U.ZK, F.KA, F.SV |
| RS-020 | prisk_hunski_slom_i_novela_xi_akvis | anticki izvori | W90, W89, W96 | F.KA, R.AQ, R.ME, L.HR |
| RT-001 | lokalitet_identifikacija | identifikacija i karakter celine | R04 | L |
| RT-002 | starije_utvrdjenje | arhitektonska faza | R04, R06, W20 | L.U.1, L.U |
| RT-003 | mladje_utvrdjenje_kule | fortifikacioni sistem | R04, W20, R06 | L.U.K, L.U |
| RT-004 | palacijalni_kompleks | prostorni sklop | R04, R06 | L.P |
| RT-005 | peristil_palate | arhitektonska celina | R04 | L.P.PE, L.P |
| RT-006 | juzne_javne_gradjevine | funkcionalna celina | R04, R05 | L.JB |
| RT-007 | sakralna_osa_hramova | urbanisticki koncept | R04, R06 | L.H |
| RT-008 | mali_hram_diva_romula | sakralni objekat | R04, R06 | L.H.M, L.H |
| RT-009 | mauzolej_1_magura | funerarni monument | R04 | L.MG.M1, L.MG |
| RT-010 | mauzolej_2_magura | funerarni monument | R04 | L.MG.M2, L.MG |
| RT-011 | tumuli_apoteoze | sakralni spomenik | R04, W101 | L.MG.K, L.MG |
| RT-012 | tetrapilon_prilaz | monumentalna kapija | R04 | L.TP |
| RT-013 | orijentacija_osa_i_zaokret_dekumanusa | objavljeni nalaz i granica korpusa | R06, R02, R08, W20 | L.U.1, L.U.2, L.H.V, L.H.M, L.MG, L.U.ZK |
| RT-014 | broj_kula_mladjeg_utvrdjenja_neslaganje | neslaganje izvora | W20, R06, R04, W80 | L.U.K, L.U |
| RT-015 | tektonski_poremecaj_starijeg_utvrdjenja | neslaganje izvora | R06, R04, W20, W80 | L.U.1, L.U |
| RT-016 | visinska_razlika_pragova_istocne_i_zapadne_kapije | objavljeni nalaz merenje | R04 | L.U.IK, L.U.ZK, L.U |
| RT-017 | razlika_pragova_starijih_i_mladjih_vrata | objavljeni nalaz merenje | R04 | L.U.IK, L.U.ZK, L.U.1, L.U.2 |
| RT-018 | raspon_vrata_starijeg_utvrdjenja | objavljeni nalaz merenje | R04 | L.U.IK, L.U.ZK, L.U.1 |
| RT-019 | raspon_vrata_mladjeg_utvrdjenja | objavljeni nalaz merenje | R04, R08 | L.U.IK, L.U.ZK, L.U.2 |
| RT-020 | sirina_glavne_ulice_istok_zapad | objavljeni nalaz merenje | R04, R06 | L.UL, L.U.IK, L.U.ZK |
| RT-021 | osa_dekumanusa_zaokret_ili_paralelni_pomak_neslaganje | neslaganje izvora | R06 | L.UL, L.U.IK, L.U.ZK, L.U.1, L.U.2 |
| RT-022 | zigovi_legije_V_Macedonica | epigrafski nalaz | W83, R04 | L.U.1, L.U |
| RT-023 | mesto_rodjenja_i_groba_galerija_drugi_glas | neslaganje izvora | W81, W82, R04, W87, W99, W100 | L |
| RT-024 | kanic_1864_mere_u_hvatima_stanje_pre_iskopavanja | istorijsko merenje | W84, W85 | L.U.2, L.U.K, L.U.1, L.U |
| RT-025 | kanic_1861_prvi_opis_i_tabla_ii | istorijski opis | W84, W86 | L.U.2, L.U.K, L.U |
| RT-026 | predgalerijevsko_naselje_iii_veka_i_medjufaza | stratigrafija i arhitektura | W09, W10 | F.PR, L.U.1, L.T, L.H.V |
| RT-027 | severna_kruzna_gradjevina_i_zigovi_iiii_flavia | stratigrafija i arhitektura | W02, W04 | L, F.PR |
| RT-028 | hipoteza_aureliana_i_prokopijev_spisak | anticka geografija | R04, W91 | F.PR, R.AQ, R.ZA |
| RT-029 | galerije_smrt_sahrana_i_statua_u_antickim_izvorima | anticki izvori | W92, W88, W81, W93, R04, W94, W95, W99, W100, W102, W103 | O.GA, O.LA, R.SE, L.MG.M2 |
| RT-030 | notitia_or_xlii_bez_romulijane | anticki izvori | W87 | R.DA, L |
| RT-031 | herder_1835_najraniji_opis_u_korpusu | istorijski opis | W97, W17, W107 | L.U, L.U.K, L.U.2 |
| RU-001 | natpis | objavljeni nalaz | R03, R04 | N.FR |
| RU-002 | natpis | objavljeni opis | R04 | N.FR |
| RU-003 | natpis | tumacenje autora | R08, R04 | N.FR, O.RO, O.GA |
| RU-004 | natpis | rekonstrukcija autora | R04 | N.FR, L.U.ZK |
| RU-005 | tetrarsi | tumacenje autora | R04 | N.SK, L.U.IK, F.T |
| RU-006 | tetrarsi | alternativno tumacenje | R04 | N.SK, L.U.IK, L.U.2, F.T |
| RU-007 | porfirni_portret | objavljeni nalaz | R04 | N.SK, L.T, O.GA |
| RU-008 | porfirni_portret | tumacenje autora | R04 | N.SK, O.GA, O.DI |
| RU-009 | veliki_hram_skulptura | objavljeni nalaz i atribucija | R04 | N.SK, L.H.V |
| RU-010 | arijadna | objavljeni nalaz | R04 | N.SK, L.T |
| RU-011 | raspored_mozaika | objavljeni opis | R04, R05 | L.P.MO, L.P.1 |
| RU-012 | venatori | objavljeni opis | R05 | L.P.MO |
| RU-013 | dionis | objavljeni opis | R05, R06, R04 | L.P.MO, L.P.AU |
| RU-014 | znacenje_mozaika | tumacenje autora | R06, R05, R04 | L.P.MO |
| RU-015 | izgubljeni_paneli | hipoteza autora | R05, R04 | L.P.MO |
| RU-016 | uporedni_stil | stilsko tumacenje | R08 | L.P.MO |
| RU-017 | veliki_hram_skulptura | veza izvora | R02, R04 | L.MG, O.GA, O.RO |
| RU-018 | datum_apoteoze | objavljeni nalaz | R04, W88 | L.MG.MZ, O.RO, R.ZA |
| RU-019 | bakljonose | tumacenje autora | R02, R04 | L.MG, F.KA, O.RO |
| RU-020 | torzo_imperatora_u_oklopu | objavljeni opis | R04 | L.MG, O.GA, O.DI, R.ME |
| RU-022 | edikt_o_cenama_301_nadnice_mozaicara_i_slikara | ekonomija i ikonografija | W98 | L.P.MO, L.P, F.T |
| RV-001 | natpis | vizuelni opis | R04 | N.FR |
| RV-002 | tetrarsi | objavljeni nalaz i vizuelni opis | R04 | N.SK, L.U.IK, F.T |
| RV-003 | tetrarsi | vizuelni opis i korelacija | R04, R08 | N.SK, L.U.IK, F.T |
| RV-004 | veliki_hram_skulptura | vizuelni opis i korelacija | R04, R08 | N.SK, L.H.V |
| RV-005 | veliki_hram_skulptura | vizuelna korelacija | R02, R04 | N.SK, L.H.V |
| RV-006 | porfirni_portret | vizuelni opis | R04 | N.SK, O.GA |
| RV-007 | mere_mozaika | vizuelna provera mera | R05 | L.P.MO |
| RV-008 | uporedni_stil | atribucija sa snimka | R08 | L.P.MO |
| RV-009 | natpis | zavisnost izvora | R08, R04 | N.FR, N.SK, O.GA |
| RV-010 | raspored_mozaika | objavljeni podatak | R04 | L.P.MO, L.P.1 |
| RV-011 | romulina_apoteoza_i_datumi_r08 | vizuelna provera i nesklad izvora | R08, R01, R04 | L.MG.K, L.MG.M1, O.RO, O.GA, O.LA |
| RV-012 | orijentacija_lomace_2_plan_sl83_fig16a | vizuelna provera plana | R08, R01, R04 | L.MG.K, L.MG.M2, O.GA |

</details>

## 4. Lokalitet po celinama

Čvorovi `L.*` (prostor), sa brojem tvrdnji i automatskim pregledom. Celina bez tvrdnje znači da je pominjana u izvorima, ali nije proveravana uporednim čitanjem.

| Čvor | Naziv | Tvrdnje | Pregled |
|---|---|---|---|
| `L` | Felix Romuliana (Gamzigrad) | 5: RP-003, RT-001, RT-023, RT-027, RT-030 | [L](pregled/L.md) |
| `L.U` | Utvrđenje i bedemi | 10: RP-002, RT-002, RT-003, RT-014, RT-015, RT-016, RT-022, RT-024, RT-025, RT-031 | [L.U](pregled/L.U.md) |
| `L.U.1` | Stariji (unutrašnji) bedem — Galerije cezar | 10: RH-011, RT-002, RT-013, RT-015, RT-017, RT-018, RT-021, RT-022, RT-024, RT-026 | [L.U.1](pregled/L.U.1.md) |
| `L.U.2` | Mlađi (spoljni) bedem — Galerije avgust | 9: RH-011, RT-013, RT-017, RT-019, RT-021, RT-024, RT-025, RT-031, RU-006 | [L.U.2](pregled/L.U.2.md) |
| `L.U.K` | Kule | 5: RT-003, RT-014, RT-024, RT-025, RT-031 | [L.U.K](pregled/L.U.K.md) |
| `L.U.IK` | Istočna kapija | 11: RS-019, RT-016, RT-017, RT-018, RT-019, RT-020, RT-021, RU-005, RU-006, RV-002, RV-003 | [L.U.IK](pregled/L.U.IK.md) |
| `L.U.ZK` | Zapadna kapija | 10: RH-011, RS-019, RT-013, RT-016, RT-017, RT-018, RT-019, RT-020, RT-021, RU-004 | [L.U.ZK](pregled/L.U.ZK.md) |
| `L.UL` | Glavna ulica istok–zapad (decumanus) | 2: RT-020, RT-021 | [L.UL](pregled/L.UL.md) |
| `L.P` | Palata (carski dvorac) | 3: RT-004, RT-005, RU-022 | [L.P](pregled/L.P.md) |
| `L.P.1` | Palata I (severozapadna četvrt, D1–D2) | 14: RD-001, RD-002, RD-003, RD-004, RD-007, RD-008, RD-009, RD-010, RS-005, RS-007, RS-008, RS-016, RU-011, RV-010 | [L.P.1](pregled/L.P.1.md) |
| `L.P.2` | Palata II i zgrada sa koridorom (severoistočna četvrt, D3–D5) | 2: RD-006, RS-016 | [L.P.2](pregled/L.P.2.md) |
| `L.P.PE` | Peristil | 1: RT-005 | [L.P.PE](pregled/L.P.PE.md) |
| `L.P.AU` | Aula / triklinijum / apsidalna dvorana | 1: RU-013 | [L.P.AU](pregled/L.P.AU.md) |
| `L.P.MO` | Mozaici | 10: RU-011, RU-012, RU-013, RU-014, RU-015, RU-016, RU-022, RV-007, RV-008, RV-010 | [L.P.MO](pregled/L.P.MO.md) |
| `L.JB` | Južne javne građevine (tribunal/pretorijum G, petobrodna zgrada F) | 1: RT-006 | [L.JB](pregled/L.JB.md) |
| `L.H` | Hramovi | 2: RT-007, RT-008 | [L.H](pregled/L.H.md) |
| `L.H.V` | Veliki hram (Divus Galerius) | 17: RH-001, RH-002, RH-003, RH-004, RH-005, RH-006, RH-007, RH-008, RH-009, RH-010, RH-011, RH-012, RT-013, RT-026, RU-009, RV-004, RV-005 | [L.H.V](pregled/L.H.V.md) |
| `L.H.M` | Mali hram (Diva Romula) | 2: RT-008, RT-013 | [L.H.M](pregled/L.H.M.md) |
| `L.T` | Terme | 3: RT-026, RU-007, RU-010 | [L.T](pregled/L.T.md) |
| `L.HO` | Horeum i ekonomski objekti | 2: RP-001, RP-002 | [L.HO](pregled/L.HO.md) |
| `L.HR` | Ranohrišćanski objekti (bazilika, crkve) | 19: RD-001, RD-002, RD-003, RD-004, RD-005, RD-006, RD-007, RD-008, RD-009, RD-010, RS-004, RS-007, RS-008, RS-009, RS-010, RS-011, RS-012, RS-013, RS-020 | [L.HR](pregled/L.HR.md) |
| `L.KN` | Kasnije naselje (vizantijsko, srednjovekovno) | 11: RS-001, RS-002, RS-003, RS-004, RS-005, RS-006, RS-014, RS-015, RS-016, RS-017, RS-018 | [L.KN](pregled/L.KN.md) |
| `L.MG` | Magura — memorijalni kompleks | 7: RT-009, RT-010, RT-011, RT-013, RU-017, RU-019, RU-020 | [L.MG](pregled/L.MG.md) |
| `L.MG.M1` | Mauzolej 1 (Romula) | 2: RT-009, RV-011 | [L.MG.M1](pregled/L.MG.M1.md) |
| `L.MG.M2` | Mauzolej 2 (Galerije) | 3: RT-010, RT-029, RV-012 | [L.MG.M2](pregled/L.MG.M2.md) |
| `L.MG.K` | Konsekracioni spomenici (tumuli) | 3: RT-011, RV-011, RV-012 | [L.MG.K](pregled/L.MG.K.md) |
| `L.MG.MZ` | Mauzoleji (opšte) | 1: RU-018 | [L.MG.MZ](pregled/L.MG.MZ.md) |
| `L.TP` | Tetrapilon | 1: RT-012 | [L.TP](pregled/L.TP.md) |

Ostali čvorovi (39): faze `F.*`, nalazi `N.*`, ličnosti `O.*`, istraživači `I.*`, regionalne paralele `R.*`. Svaki ima pregled u `pregled/<ID>.md`.

| Čvor | Naziv | Tvrdnji |
|---|---|---:|
| `N` | Natpisi i nalazi | 0 |
| `N.FR` | Natpis FELIX ROMULIANA (1984) | 6 |
| `N.NO` | Novac (numizmatika) | 0 |
| `N.SK` | Skulptura i portreti | 13 |
| `N.ZL` | Zlatni nakit i carske insignije | 0 |
| `O` | Osobe | 0 |
| `O.GA` | Galerije | 10 |
| `O.RO` | Romula (Galerijeva majka) | 5 |
| `O.DI` | Dioklecijan | 2 |
| `O.KO` | Konstantin | 0 |
| `O.MD` | Maksimin Daja | 0 |
| `O.LI` | Licinije | 0 |
| `O.LA` | Laktancije / Aurelije Viktor (antički pisci) | 2 |
| `I` | Istraživači | 0 |
| `I.SR` | Dragoslav Srejović | 0 |
| `I.CM` | Milka Čanak-Medić | 1 |
| `I.MZ` | Đorđe Mano-Zisi | 0 |
| `I.LA` | Anka Lalović | 0 |
| `I.JA` | Đorđe Janković | 0 |
| `I.VA` | Čedomir Vasić | 0 |
| `I.PO` | Ivana Popović | 0 |
| `I.ZI` | Maja Živić | 0 |
| `I.TO` | Gerda von Bülow / Stefan Pop-Lazić / Sofija Petković | 0 |
| `F` | Faze i hronologija | 0 |
| `F.T` | Tetrarhija (293–311) | 6 |
| `F.PR` | Pre utvrđenja (praistorija, rani rimski) | 3 |
| `F.KA` | Kasnoantičko-ranovizantijsko (IV–VI v.) | 25 |
| `F.SV` | Srednji vek (X–XII v.) | 19 |
| `R` | Regionalni kontekst | 0 |
| `R.SA` | Šarkamen | 0 |
| `R.RG` | Rgotina | 0 |
| `R.ZA` | Zaječar i Timok | 4 |
| `R.ME` | Medijana / Naissus | 2 |
| `R.SP` | Split (Dioklecijanova palata) | 0 |
| `R.SO` | Solun (Galerijev kompleks) | 0 |
| `R.SI` | Sirmijum | 0 |
| `R.SE` | Serdika | 1 |
| `R.AQ` | Akvis (Aquae / Prahovo) | 3 |
| `R.DA` | Dakija (Ripensis, Mediterranea) | 2 |

## 5. Izvori

### Jezgro korpusa R01–R08 (8)

| ID | Godina | Autor(i) | Naslov | Nivo | Jedinica | Tvrdnji |
|---|---|---|---|---|---:|---:|
| R01 | 1994 | Dragoslav Srejović, Čedomir Vasić | Emperor Galerius's buildings in Romuliana (Gamzigrad, Eastern Serbia) | T2 | 19 | 2 |
| R02 | 1980 | Dragoslav Srejović, Anka Lalović, Đorđe Janković (Gamzigrad) | Gamzigrad (+ Rgotina, antičko nalazište; Istraživanje spomenika u Vrelu, Šarkamen) | T3 | 38 | 10 |
| R03 | 1985 | Dragoslav Srejović | Felix Romuliana. Galerijeva palata u Gamzigradu | T2 | 17 | 1 |
| R04 | 2010 | Ivana Popović (ur.); Maja Živić, Miroslav Lazić, Miodrag Sla | Felix Romuliana – Gamzigrad | T1 | 240 | 74 |
| R05 | 1983 | Dragoslav Srejović, Đorđe Janković, Anka Lalović, Vidojko Jo | Gamzigrad – kasnoantički carski dvorac | T2 | 49 | 17 |
| R06 | 1978 | Milka Čanak-Medić | Gamzigrad. Kasnoantička palata. Arhitektura i prostorni sklop | T1 | 302 | 21 |
| R07 | 2017 | Vesna Bikić, Josip Šarić (ur.) | Mnemosynon firmitatis. Sedamdeset godina Arheološkog instituta (1947–2017) | T2 | 300 | — |
| R08 | 1993 | Dragoslav Srejović (priredio) | Rimski carski gradovi i palate u Srbiji | T2 | 182 | 10 |

### Literatura sa interneta (članci, monografije, sveske) (51)

| ID | Godina | Autor(i) | Naslov | Nivo | Jedinica | Tvrdnji |
|---|---|---|---|---|---:|---:|
| W01 | 2006 | Sofija Petković | Unilateral antler combs from Romuliana | T2 | 14 | — |
| W02 | 2007 | Gerda von Bülow, Thomas Schüler | Geophysical and archaeological research at Gamzigrad: report of the 2004–2007 campaigns | T2 | 19 | 1 |
| W03 | 2007 | Sofija Petković | Late Roman necropolis of Romuliana, area south of the fortified palace: research 2005–2006 | T2 | 25 | — |
| W04 | 2007 | Maja Živić | Catalogue of small finds from excavations outside the fortified palace of Romuliana (2005– | T2 | 31 | 1 |
| W05 | 2007 | Miloje Vasić | Findings of coins from Romuliana, unearthed in 2005 and 2006 outside the fortified palace | T2 | 6 | — |
| W06 | 2007 | Vesna Dimitrijević, Aleksandar Medović | Animal and plant remains in a tomb in test-pit 1/05, outside the fortified imperial palace | T2 | 9 | — |
| W07 | 2009 | Aleksandar Kapuran | O uticajima Vatina i Verbičoare na nalazima Gamzigradske kulturne grupe | T2 | 17 | — |
| W08 | 2010 | Sofija Petković | Crossbow fibulae from Gamzigrad (Romuliana) | T2 | 26 | — |
| W09 | 2011 | Sofija Petković | The Roman settlement on Gamzigrad prior to the imperial palace Felix Romuliana | T2 | 20 | 1 |
| W10 | 2013 | Sofija Petković, Aleksandar Kapuran | Archaeological excavations at Gamzigrad – Romuliana in 2007–2008 | T2 | 14 | 1 |
| W11 | 2021 | Sonja Jovanović, Anastasia Cholakova, Stefan Pop-Lazić, Ian  | The blues of Romuliana | T2 | 24 | — |
| W12 | 2023 | Nadežda Gavrilović Vitas, Jelena Anđelković Grašar | Nike/Victoria representations in Late Antique Central Balkans | T2 | 21 | — |
| W13 | 1994 | — | Starinar 45–46 (1994–1995) — cela sveska | T2 | 322 | — |
| W14 | 1997 | — | Starinar 48 (1997) — cela sveska | T2 | 124 | — |
| W15 | 2008 | Živko Mikić | The medieval cemetery outside the eastern gate of Gamzigrad (Felix Romuliana): a paleodemo | T2 | 7 | — |
| W16 | 2010 | Živko Mikić | Trepanning on Mediaeval Gamzigrad — Felix Romuliana | T2 | 13 | — |
| W17 | 2021 | Alfred Twardecki (recenzija) | Gerda von Bülow, Sofija Petković (eds), Gamzigrad-Studien I. Ergebnisse der deutschserbisc | T2 | 10 | 1 |
| W18 | 2008 | D. Mihajlović, M. Mitrović, Ž. Cvijetinović, M. Vojinović | Photogrammetry of archaeological site Felix Romuliana at Gamzigrad using aerial digital ca | T2 | 4 | — |
| W19 | — | — | Archaeological Site of Gamzigrad (Felix Romuliana) | T4 | 4 | — |
| W20 | 2005 | Zavod za zaštitu spomenika kulture Srbije | Gamzigrad – Romuliana, Palace of Galerius: nomination dossier for inscription on the World | T1 | 289 | 6 |
| W21 | 2011 | Sofija Petković | Late Roman Romuliana and mediaeval Gamzigrad from the end of the 4th to the 11th centuries | T1 | 17 | 1 |
| W22 | 2011 | Orsolya Heinrich-Tamáska (Hrsg.) | Keszthely-Fenékpuszta im Kontext spätantiker Kontinuitätsforschung zwischen Noricum und Mo | T1 | 731 | — |
| W79 | 1989 | Brana Stojković-Pavelka | Veliki hram u Gamzigradu — predlog za rekonstrukciju (Le grand temple à Felix Romuliana) | T1 | 12 | 12 |
| W80 | 2023 | Slavko Ciglenečki | Between Ravenna and Constantinople. Rethinking Late Antique Settlement Patterns | T2 | 432 | 2 |
| W81 | — | Pseudo-Aurelius Victor | Epitome de Caesaribus (Pseudo-Aurelije Viktor), pogl. 40 | A | 1 | 2 |
| W82 | 369 | Eutropius | Eutropius, Breviarium ab urbe condita, knjiga IX (pogl. 22) | A | 1 | 1 |
| W83 | 2022 | Epigraphic Database Heidelberg (Heidelberger Akademie der Wi | Epigraphic Database Heidelberg: žigovi legije V Macedonica iz Gamzigrada (7 zapisa) | T2 | 1 | 1 |
| W84 | 1868 | Felix Kanitz | Serbien. Historisch-ethnographische Reisestudien aus den Jahren 1859–1868 (str. 316–317 i  | T3 | 2 | 2 |
| W85 | 1909 | Felix Kanitz; priredio i dopunio Bogoljub Jovanović | Das Königreich Serbien und das Serbenvolk von der Römerzeit bis zur Gegenwart, Bd. 2: Land | T3 | 1 | 1 |
| W86 | 1861 | Felix Kanitz | Die römischen Funde in Serbien (br. 30 Gamsigrad, str. 200; tabla II „Gamsigrad bei Zaitsc | T3 | 3 | 1 |
| W87 | 1876 | Otto Seeck (izd.) | Notitia dignitatum, accedunt Notitia urbis Constantinopolitanae et Laterculi prouinciarum  | A | 5 | 2 |
| W88 | 315 | Lactantius | De mortibus persecutorum (pogl. 10, 11, 20, 35) | A | 4 | 2 |
| W89 | 1895 | Rudolf Schoell, Wilhelm Kroll (izd.) | Corpus iuris civilis III: Novellae (Nov. XI, De privilegiis archiepiscopi Primae Iustinian | A | 1 | 1 |
| W90 | 1851 | Carolus Müller (izd.) | Fragmenta historicorum Graecorum IV: Priscus Panites (str. 73, 76, 78) | A | 3 | 1 |
| W91 | 1940 | Procopius; H. B. Dewing (izd., Loeb 1940) | De aedificiis IV.4 (spisak utvrđenja; oblast Akvisa) | A | 1 | 2 |
| W92 | — | Anonymus Valesianus | Origo Constantini imperatoris (Anonymus Valesianus pars prior), pogl. 3 | A | 1 | 1 |
| W93 | 1875 | Victor Gardthausen (izd.) | Ammiani Marcellini Rerum gestarum libri qui supersunt, t. 2 (XXV.10, str. 58) | A | 1 | 1 |
| W94 | 311 | Constantinus I et Licinius; prepis Y. Lassard / A. Koptev (d | Epistula Constantini et Licinii de privilegiis militum et veteranorum (Tabula Brigetionens | A | 1 | 1 |
| W95 | 1887 | Zosimus; Ludwig Mendelssohn (izd.) | Zosimi Historia nova (II.10.7–11, str. 69) | A | 1 | 1 |
| W96 | 1887 | Theophylactus Simocatta; Carolus de Boor (izd.) | Theophylacti Simocattae Historiae (I.8.10, str. 54) | A | 1 | 1 |
| W97 | 1846 | Siegmund August Wolfgang von Herder | Bergmännische Reise in Serbien, im Auftrage der Fürstlich-Serbischen Regierung ausgeführt  | T3 | 4 | 1 |
| W98 | 1851 | Theodor Mommsen (izd.) | Das Edict Diocletians de pretiis rerum venalium vom J. 301 (pogl. VII, str. 17–18) | A | 2 | 1 |
| W99 | 1932 | Eusebius Caesariensis; Kirsopp Lake, J. E. L. Oulton, H. J.  | Historia ecclesiastica VIII.17 (Galerijev edikt o toleranciji, april 311) | A | 1 | 2 |
| W100 | 361 | Sextus Aurelius Victor | Liber de Caesaribus 39–40 | A | 2 | 2 |
| W101 | 1855 | Herodianus; Immanuel Bekker (izd.) | Ab excessu divi Marci IV.2 (carska apoteoza Septimija Severa, 211) | A | 1 | 1 |
| W102 | 417 | Paulus Orosius | Historiae adversum paganos VII (pogl. 28) | A | 1 | 1 |
| W103 | 1892 | anonim; Theodor Mommsen (izd., Chronica Minora I, MGH AA IX, | Consularia Constantinopolitana (Fasti Hydatiani), s.a. 310–311 | A | 1 | 1 |
| W104 | 1883 | Claudius Ptolemaeus; Carolus Müllerus (izd.) | Claudii Ptolemaei Geographia, lib. III, cap. 9.4 (Moesia Superior, str. 454) | A | 1 | 1 |
| W105 | 1860 | Anonymus Ravennas; M. Pinder, G. Parthey (izd.) | Ravennatis Anonymi Cosmographia et Guidonis Geographica, IV.7 (str. 188 i 191) | A | 2 | 1 |
| W106 | 1735 | Hierocles; Petrus Wesseling (izd.) | Hieroclis Synecdemus (u Vetera Romanorum itineraria, str. 655: provincija Dacia Ripensis) | A | 1 | 1 |
| W107 | 1840 | Ami Boué | La Turquie d'Europe, tome II (str. 357: „camp romain près de Zætschar“) | T3 | 1 | 1 |

### Karte, podloge, snimci i geopodaci (51)

| ID | Godina | Autor(i) | Naslov | Nivo | Jedinica | Tvrdnji |
|---|---|---|---|---|---:|---:|
| W23 | — | Heinrich Kiepert | Dalmatia&Moesia Superior.JPG | M | — | — |
| W24 | — | Justhus Perthes | Roman Dardania part of Moesia Superior part of old map made 1865.jpg | M | — | — |
| W25 | — | Society for the Diffusion of Useful Knowledge | Roman Dardania part of Moesia Superior part of old map made 1830.jpg | M | — | — |
| W26 | — | Carole Raddato from FRANKFURT, Germany | Felix Romuliana, built in 298 AD by Emperor Galerius, Dacia Ripensis, Serbia (28086214227) | M | — | — |
| W27 | — | Carole Raddato from FRANKFURT, Germany | Felix Romuliana, built in 298 AD by Emperor Galerius, Dacia Ripensis, Serbia (28086212597) | M | — | — |
| W28 | — | Carole Raddato from FRANKFURT, Germany | Felix Romuliana, built in 298 AD by Emperor Galerius, Dacia Ripensis, Serbia (28086215607) | M | — | — |
| W29 | — | Carole Raddato from FRANKFURT, Germany | Felix Romuliana, built in 298 AD by Emperor Galerius, Dacia Ripensis, Serbia (28086218927) | M | — | — |
| W30 | — | Carole Raddato from FRANKFURT, Germany | Felix Romuliana, built in 298 AD by Emperor Galerius, Dacia Ripensis, Serbia (28086220797) | M | — | — |
| W34 | — | C. Gros | Roman Dardania part of Moesia Superior part of old map made 1820.jpg | M | — | — |
| W35 | — | Abraham Ortelius | Map of Dacia and Moesia by Abraham Ortelius.jpeg | M | — | — |
| W36 | — | OSM saradnici | OSM savremeni kontekst Gamzigrad z13 (ispravne koordinate 43.899/22.186) | M | — | — |
| W37 | 2026 | OSM saradnici | OpenStreetMap API upit oko lokaliteta (22.18–22.195E, 43.895–43.905N) — sažetak: 2452 elem | M | — | — |
| W39 | 2026 | OpenStreetMap contributors | Nominatim pretraga "Felix Romuliana" i "Gamzigrad" — OSM identitet lokaliteta | M | — | — |
| W40 | 1896 | nepoznat (Commons) | Map of the Roman province of Moesia (1896) | M | — | — |
| W41 | 1849 | Alexander G. Findlay | Macedonia, Thracia, Illyria, Moesia, Dacia (Findlay, Map X, 1849) | M | — | — |
| W42 | 1849 | Alexander G. Findlay (obrada nepoznata) | Macedonia, Thracia, Illyria, Moesia, Dacia (Findlay 1849, refurbished) | M | — | — |
| W43 | 1886 | Gustav Droysen (1838–1908) | The Roman provinces of the Lower Danube (Droysens Historischer Atlas, 1886) — izrez | M | — | — |
| W44 | 1886 | Gustav Droysen (1838–1908) | Thracia posle Dioklecijanove reforme (Droysen, 1886) — izrez | M | — | — |
| W45 | 2025 | Copernicus Sentinel data 2025 (ESA); isecanje: titiler.xyz n | Sentinel-2 L2A S2B_34TEP_20250922 (2025-09-22, oblak 0%) — TCI isečak Romulijane i okoline | M | — | — |
| W46 | 2025 | Copernicus Sentinel data 2025 (ESA) | Sentinel-2 S2B_34TEP_20250922 thumbnail (cela scena, pregled) | M | — | — |
| W47 | 2025 | Element84 / ESA Copernicus | STAC item S2B_34TEP_20250922_0_L2A (potpuni metapodaci scene: orbita, Cloud Cover 0.0, sve | M | — | — |
| W48 | — | OSM saradnici | OSM savremeni kontekst Gamzigrad z12 | M | — | — |
| W50 | — | OSM saradnici | OSM savremeni kontekst Gamzigrad z14 | M | — | — |
| W51 | 2010 | Pavle Marjanovic | Felix Romuliana 1.jpg | M | — | — |
| W52 | 2010 | Pavle Marjanovic | Felix Romuliana 2.jpg | M | — | — |
| W53 | 2010 | Pavle Marjanovic | Felix Romuliana 3.jpg | M | — | — |
| W54 | 2010 | Pavle Marjanovic | Felix Romuliana 4.jpg | M | — | — |
| W55 | 2010 | Pavle Marjanovic | Felix Romuliana 5.jpg | M | — | — |
| W56 | 2010 | Pavle Marjanovic | Felix Romuliana 8.jpg | M | — | — |
| W57 | 2016 | M Todorovic | Felix Romuliana unutrašnjost.jpg | M | — | — |
| W58 | 2013 | Pudelek (Marcin Szala) | Gamzigrad - Felix Romuliana (by Pudelek) 1.jpg | M | — | — |
| W59 | 2013 | Pudelek (Marcin Szala) | Gamzigrad - Felix Romuliana (by Pudelek) 2.JPG | M | — | — |
| W60 | 2013 | Pudelek (Marcin Szala) | Gamzigrad - Felix Romuliana (by Pudelek) 3.JPG | M | — | — |
| W61 | 2013 | Pudelek (Marcin Szala) | Gamzigrad — Felix Romuliana (Pudelek 4) | M | — | — |
| W62 | 2013 | Pudelek (Marcin Szala) | Gamzigrad — Istočna kapija (Pudelek 5) | M | — | — |
| W63 | 2013 | Pudelek (Marcin Szala) | Gamzigrad — Felix Romuliana (Pudelek 6) | M | — | — |
| W64 | 2013 | Pudelek (Marcin Szala) | Gamzigrad — Felix Romuliana (Pudelek 7) | M | — | — |
| W65 | 1886 | Gustav Droysen (1838 — 1908) | The Roman provinces of Illyricum, Macedonia, Dacia, Moesia, Pannonia and Thracia (Droysens | M | — | — |
| W66 | 2024 | Pleiades Stoa (Barchiesi, Becker, Bodard et al.) | Pleiades 207395 — Romuliana (JSON resurs) | M | — | — |
| W67 | 2023 | Pleiades Stoa | Pleiades 207395 — Romuliana (arhivirana HTML stranica) | M | — | — |
| W68 | 2008 | Michael McCormick et al. (DARMC, Harvard) | DARMC Roman Road Network v2008 — Readme (licenca CC BY-NC 3.0, citat McCormick et al. 2013 | M | — | — |
| W69 | 2008 | Michael McCormick et al. (DARMC, Harvard) | DARMC rimski putevi v2008 — geometrija (7154 polilinije, 70652 tačke) | M | — | — |
| W70 | 2008 | Michael McCormick et al. (DARMC, Harvard) | DARMC rimski putevi v2008 — prostorni indeks | M | — | — |
| W71 | 2008 | Michael McCormick et al. (DARMC, Harvard) | DARMC rimski putevi v2008 — atributi (CLASS/CERTAINTY/SOURCE) | M | — | — |
| W72 | 2008 | Michael McCormick et al. (DARMC, Harvard) | DARMC rimski putevi v2008 — projekcija (ED50, Europe LCC) | M | — | — |
| W73 | 2008 | Michael McCormick et al. (DARMC, Harvard) | DARMC rimski putevi v2008 — spatial index .sbn | M | — | — |
| W74 | 2008 | Michael McCormick et al. (DARMC, Harvard) | DARMC rimski putevi v2008 — spatial index .sbx | M | — | — |
| W75 | 2008 | Michael McCormick et al. (DARMC, Harvard) | DARMC rimski putevi v2008 — metapodaci .shp.xml | M | — | — |
| W76 | 2026 | izvedeno: Svemir (glm-5.3-flash); osnova: Michael McCormick  | DARMC rimski putevi oko Romulijane — izvedeni sloj okoline 15 km (8 trasa, WGS84) | M | — | — |
| W77 | 2026 | OpenStreetMap contributors | OpenStreetMap Overpass vektorska geometrija lokaliteta Felix Romuliana i Magure (191 featu | M | — | — |
| W78 | 2026 | ESA Copernicus DEM GLO-30 / Open-Meteo Elevation API | Copernicus DEM GLO-30 model terena (visinska mreža 19×11 = 209 tačaka, 141–258 m n.v.) za  | M | — | — |

Nedodeljene oznake (povučene ili nikad upisane, ne ponovo koristiti): W31, W32, W33, W38, W49.

Literatura koju projekat navodi, a nema je u korpusu, opisana je u HRAMOVI-LITERATURA.md (Stamper, Wilson Jones, Orlin, Segal, Mierse) i u otvorenim pitanjima O-02, O-04, O-10 i O-11.

## 6. Dosijei i sinteze

- [SAZETAK.md](SAZETAK.md) — Sažetak na jednoj strani (01.11.2026)
- [pregled/PROVERA-SAZETKA.md](pregled/PROVERA-SAZETKA.md) — Ponovna provera sažetka prema korpusu
- [POREDJENJE.md](POREDJENJE.md) — Matrica čvor × izvor (automatski)
- [pregled/TOPOLOGIJA.md](pregled/TOPOLOGIJA.md) — Topografija i prostorne celine
- [pregled/UMETNOST.md](pregled/UMETNOST.md) — Natpis, skulptura i mozaici — tekstualno poređenje
- [pregled/UMETNOST-VIZUELNO.md](pregled/UMETNOST-VIZUELNO.md) — Natpis, skulptura i mozaici — vizuelna provera
- [pregled/SLOJEVI.md](pregled/SLOJEVI.md) — Kasnoantički, ranovizantijski i srednjovekovni slojevi
- [pregled/PLANOVI.md](pregled/PLANOVI.md) — Korelacija osnova crkava
- [pregled/DATOVANJE-BAZILIKE.md](pregled/DATOVANJE-BAZILIKE.md) — Podovi, keramika i litijski krst
- [pregled/PUTEVI.md](pregled/PUTEVI.md) — Putevi i prilaz
- HRAMOVI-LITERATURA.md — Hramovi: W79 i pet knjiga o rimskim hramovima
- literatura/README.md — Jedinstven katalog sve literature i prava (literatura/LITERATURA.html i LITERATURA.md)
- literatura-teren/README.md — Baza literature: arheologija, digitalni blizanac i terenski rad telefonom (zasebna od korpusa)
- studio-blizanac/README.md — Studio — digitalni blizanac (Palata I, Veliki hram, čitanja i izlaganje)
- blizanac-2/README.md — Blizanac 2 — matrica pokreće prostor (uloge, ceremonije, ose, sporovi)
- hod/README.md — Hod — šetnja iz prvog lica (lokalno sa studentskim ulogama, javno v2 bez studenata)
- KNOWLEDGE.md — Naučeno: greške, iskustva, odluke
- [atlas/ATLAS.md](atlas/ATLAS.md) — Atlas: razmere S0–S4, slojevi, prava
- [atlas/INSTRUMENT.md](atlas/INSTRUMENT.md) — Atlas: teorija i srodne arhitekture

## 7. Raspored foldera

| Folder | Sadržaj | Javno (GitHub) |
|---|---|---|
| `index.html`, `alati/ulaz-server.cjs` | Jedinstveni lokalni ulaz za svih 5 prikaza (`http://127.0.0.1:4897/`) | ne |
| `izvori/pdf`, `izvori/foto` | Originali R01–R08 (PDF, 182 JPG) sa SHA-256 | ne |
| `izvori/internet` | Preuzeta literatura, antički izvori i geopodaci W01–W107 | ne |
| `izvori/rimski-korpus` | Kopija 14 izveštaja i 204 fajla korpusa rimskih izvora (Krugovi 6–11, sa SHA-256 manifestom) | ne |
| `izvori/renderi` | Isečci i renderi strana koji su dokazi | samo manifesti (slike čekaju pisanu dozvolu) |
| `tekst/<ID>` | Tekst po jedinici (`pNNN.txt` + `.json`) | ne |
| `baza` | Katalog, tvrdnje, hijerarhija, objekti, georeferenca, provere, otvorena pitanja; `romulijana.sqlite` je izvedeni indeks | da, bez SQLite i indeksa pominjanja |
| `pregled` | Automatski pregledi čvorova i ručni dosijei | da |
| `atlas` | 3D instrument (`index.html` + `atlas-podaci.js`) i njegovi dokumenti | da |
| `studio-blizanac` | Studio — digitalni blizanac nad atlasom (`server.cjs`, `alati/gradi.cjs`, `alati/javno.cjs`) | kurirani deo u `github/studio/` |
| `blizanac-2` | Blizanac 2 — prostor vođen matricom v2.3, uloge, ose, teorija | ne |
| `hod` | Šetnja iz prvog lica (lokalno: 10 studentskih uloga u 5 parova; javno v2 bez studenata) | kurirani v2 u `github/v2/` |
| `matrica-v21`, `matrica-v22`, `matrica-v23` | Matrica digitalnog blizanca (opažanja, 3D audit, sporovi i testovi) | ne |
| `drugi-prolaz` | Račun Palate I i Velikog hrama; privatne podloge u `privatno/` | samo račun u `github/studio/model/` |
| `literatura` | Jedinstven katalog literature (`LITERATURA.html`, `LITERATURA.md`, `prava-izvora.json`) | ne |
| `literatura-teren` | Baza literature za Studio i posetu (`node literatura-teren/alat/proveri-bazu.cjs`); ne ulazi u `baza/izvori.json` ni u atlas | ne |
| `knjiga-dokaza` | Snimci veb strana i zapisi pretraga | ne |
| `prava-dopisi` | Četiri nacrta dopisa za pisanu dozvolu za 53 slike (spremno, nije poslato) | ne |
| `alati` | Svi alati za gradnju, proveru i lokalni ulaz | ne |
| `github` | Kurirani javni paket i git repozitorijum `3esign/romulijana` | to je repo |

## 8. Tok gradnje i provere

Redosled posle svake promene podataka (iz korena projekta):

```sh
node alati/tvrdnje.js                # tvrdnje -> SQLite
node alati/atlas-inventar.js --provera  # katalog atlasa i graf
node alati/atlas-paket.js            # atlas/atlas-podaci.{json,js}
node alati/mapa.js --provera         # MAPA.md
node alati/proveri-pretragu.js       # kapija integriteta (mora biti status ok)
node alati/github-paket.js           # javni paket u github/
```

Puna obnova indeksa iz teksta: `node alati/indeks.js` (sporo; čuva ručne dosijee).

## 9. Javna površina

- Atlas: <https://3esign.github.io/romulijana/atlas/>
- Studio: <https://3esign.github.io/romulijana/studio/>
- Hod (v2): <https://3esign.github.io/romulijana/v2/>
- Repozitorijum: <https://github.com/3esign/romulijana>
- Autori: doc. dr Semir Poturak · doc. dr Bojan Končarević (Univerzitet „Union – Nikola Tesla“, Fakultet za graditeljski menadžment, Beograd) · dr Bojan Popović, naučni saradnik (Arheološki institut, Beograd). Deo podataka: Arheološki institut, Beograd.
- Javno ide samo kurirani paket: bez izvornih PDF-ova, snimaka, punog teksta i SQLite indeksa.
