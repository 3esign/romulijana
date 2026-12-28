# Romulijana — katalog izvora

Pregled se izvodi iz [`baza/izvori.json`](baza/izvori.json) (izvor istine) i kriptografskog manifesta [`baza/manifest-izvora.json`](baza/manifest-izvora.json), provereno 01.11.2026. Originali: laptop `3esign`; radne kopije u `izvori/` (svih 7 PDF-ova i 182 JPG snimka imaju potvrđen SHA-256). Nivo: T1 monografija sa dokumentacijom, T2 sinteza/članak/katalog, T3 terenski izveštaj, T4 preliminarno/mediji. Registar departmana: `A-ROMULIANA-01–08` u `skills/svemir-arheologija/references/IZVORI.jsonl`.

| ID | Autor(i) | Godina | Naslov | Izdanje | Jezik | Nivo | Jedinica | Štampane | Stanje |
|---|---|---|---|---|---|---|---:|---:|---|
| R01 | Dragoslav Srejović, Čedomir Vasić | 1994 | Emperor Galerius's buildings in Romuliana (Gamzigrad, Eastern Serbia) | Antiquité Tardive 2, 123–141 | en (sažetak fr) | T2 | 19 | 18/19 | tekstualni sloj; pročitan u celini |
| R02 | Dragoslav Srejović, Anka Lalović, Đorđe Janković (Gamzigrad); Anka Lalović, Svetozar Jovanović (Rgotina); Đorđe Janković (Šarkamen) | 1980 | Gamzigrad (+ Rgotina, antičko nalazište; Istraživanje spomenika u Vrelu, Šarkamen) | Starinar 1980 (godina po imenu fajla; broj sveske nije potvrđen iz teksta); Gamzigrad od št. 65 (PDF 1–20), Rgotina od št. 81 (PDF 21–29), Šarkamen (PDF 30–38) | sr (ćirilica), rezime fr | T3 | 38 | 24/38 | OCR; table bez paginacije između PDF 15 i 21; u poređenju samo strane o lokalitetu |
| R03 | Dragoslav Srejović | 1985 | Felix Romuliana. Galerijeva palata u Gamzigradu | Starinar n.s. XXXVI (1985), str. 51–67 | sr (ćirilica), sažetak fr | T2 | 17 | 14/17 | OCR; pročitane ciljane strane o natpisu i mozaicima |
| R04 | Ivana Popović (ur.); Maja Živić, Miroslav Lazić, Miodrag Sladić, Sofija Petković, Dragoslav Srejović, Milka Čanak-Medić, Brana Stojković-Pavelka, Đorđe Janković, Aleksandar V. Popović | 2010 | Felix Romuliana – Gamzigrad | Arheološki institut, Beograd 2010 (ISBN 978-86-80093-59-8) | sr (latinica), rezime en | T1 | 240 | 228/240 | 218 str. tekstualni sloj (stari YU font, dekodiran `alati/yuscii.js`), 22 OCR |
| R05 | Dragoslav Srejović, Đorđe Janković, Anka Lalović, Vidojko Jović | 1983 | Gamzigrad – kasnoantički carski dvorac | SANU (Galerija SANU i Narodni muzej Zaječar), Beograd 1983 — katalog izložbe; summary en | sr (ćirilica), summary en | T2 | 49 | 0/49 (skenovi po 2 str.) | OCR; 49 PDF strana (obuhvat prema celoj knjizi nije potvrđen); štampane strane čitane vizuelno na renderima |
| R06 | Milka Čanak-Medić | 1978 | Gamzigrad. Kasnoantička palata. Arhitektura i prostorni sklop | Saopštenja XI, Republički zavod za zaštitu spomenika kulture SR Srbije, Beograd 1978 | sr (ćirilica), fr | T1 | 302 | 133/302 | 249 str. tekstualni sloj, 53 OCR; pomeraj štampanih strana ide od +2 do −46 zbog tabli bez broja |
| R07 | Vesna Bikić, Josip Šarić (ur.) | 2017 | Mnemosynon firmitatis. Sedamdeset godina Arheološkog instituta (1947–2017) | Arheološki institut, Posebna izdanja 64, Beograd 2017 (ISBN 978-86-6439-013-2); poglavlje o Romulijani od št. 158 | sr (latinica i ćirilica), delimično en | T2 | 300 | 294/300 | 260 str. tekstualni sloj (deo u YU fontu, dekodiran), 40 OCR; u poređenju samo strane o lokalitetu |
| R08 | Dragoslav Srejović (priredio) | 1993 | Rimski carski gradovi i palate u Srbiji | SANU, Beograd 1993 — katalog izložbe (Galerija SANU), 1700 godina od tetrarhije | sr (ćirilica) | T2 | 182 | 0/182 (snimci) | OCR: 182 snimka raširene knjige (leva+desna strana po snimku), 17 bez teksta; u poređenju samo strane o lokalitetu |

Jedinica u bazi (`s.`) je PDF strana (za R08 redni broj fotografskog snimka). Štampana strana (`št.`) automatski se izvodi iz zaglavlja/podnožja i vizuelnih sidara (`alati/stampane.js` → `baza/stampane.json`, 711/1147 jedinica).

<!-- GEN:izvori -->

**Svi izvori baze (generisano iz `baza/izvori.json` i `baza/tvrdnje-*.jsonl`, `node alati/izvori-md.js`):** 110 izvora — 8 jezgrenih knjiga (R, tabela iznad) i 102 izvora sa mreže i iz arhiva (W). 109 tvrdnji nosi 535 dokaza iz 43 izvora; ostali izvori su podloga (karte, snimci, kontekst) ili čekaju čitanje. Licenca je upisana uz 55 izvora; „—“ znači da licenca nije upisana, a ne da je delo slobodno. Pun pregled sve literature (1.983 dela, i van baze) daje projektni pregled `literatura/LITERATURA.html`; javna verzija, samo bibliografski zapisi sa stanjem obrade i pravima, je katalog literature na sajtu (`literatura/`).

| Grupa | Izvora | Sa dokazom | Dokaza |
|---|---:|---:|---:|
| Jezgrene knjige (R01–R08) | 8 | 7 | 301 |
| Antički izvornici (tekst, natpis, zakon) — sa izdanjem po kome se čitaju | 21 | 21 | 85 |
| Rani istraživači i putopisci (1840–1909) | 5 | 5 | 45 |
| Radovi, monografije i dosijei (T1–T4) | 25 | 10 | 104 |
| Karte, snimci i geopodaci (M) | 51 | 0 | 0 |

### Antički izvornici (tekst, natpis, zakon) — sa izdanjem po kome se čitaju · 21

| ID | Autor(i) | Godina | Naslov | Izdanje | Jezik | Nivo | Licenca | Dokaza | Tvrdnje |
|---|---|---|---|---|---|---|---|---:|---|
| W81 | Pseudo-Aurelius Victor | — | Epitome de Caesaribus (Pseudo-Aurelije Viktor), pogl. 40 | kraj IV veka; tekst The Latin Library (victor.caes2), ogledalo github.com/cltk/lat_text_latin_library | la | A | — | 2 | RT-023, RT-029 |
| W82 | Eutropius | 369 | Eutropius, Breviarium ab urbe condita, knjiga IX (pogl. 22) | oko 369; tekst The Latin Library (eutropius9), ogledalo github.com/cltk/lat_text_latin_library | la | A | — | 2 | RT-023 |
| W87 | Otto Seeck (izd.) | 1876 | Notitia dignitatum, accedunt Notitia urbis Constantinopolitanae et Laterculi prouinciarum (Or. III, str. 10; Laterculus Veronensis, str. 24… | Berolini: apud Weidmannos, 1876 | la | A | — | 10 | RT-023, RT-030 |
| W88 | Lactantius | 315 | De mortibus persecutorum (pogl. 10, 11, 20, 35) | The Latin Library, preuzeto iz CLTK lat_text_latin_library (lactantius/demort.txt) | la | A | — | 4 | RT-029, RU-018 |
| W89 | Rudolf Schoell, Wilhelm Kroll (izd.) | 1895 | Corpus iuris civilis III: Novellae (Nov. XI, De privilegiis archiepiscopi Primae Iustinianae) | Berolini: apud Weidmannos, 1895 | la | A | — | 5 | RS-020 |
| W90 | Carolus Müller (izd.) | 1851 | Fragmenta historicorum Graecorum IV: Priscus Panites (str. 73, 76, 78) | Parisiis: Didot, 1851 | grc,la | A | — | 5 | RS-020 |
| W91 | Procopius; H. B. Dewing (izd., Loeb 1940) | 1940 | De aedificiis IV.4 (spisak utvrđenja; oblast Akvisa) | LacusCurtius (B. Thayer), grčki tekst Loebovog izdanja, sv. VII, str. 262–266 | grc | A | — | 6 | RP-003, RT-028 |
| W92 | Anonymus Valesianus | — | Origo Constantini imperatoris (Anonymus Valesianus pars prior), pogl. 3 | The Latin Library, preuzeto iz CLTK lat_text_latin_library (valesianus1.txt) | la | A | — | 1 | RT-029 |
| W93 | Victor Gardthausen (izd.) | 1875 | Ammiani Marcellini Rerum gestarum libri qui supersunt, t. 2 (XXV.10, str. 58) | Lipsiae: Teubner, 1875 (pretisak 1967) | la | A | — | 3 | RT-029 |
| W94 | Constantinus I et Licinius; prepis Y. Lassard / A. Koptev (droitromain) | 311 | Epistula Constantini et Licinii de privilegiis militum et veteranorum (Tabula Brigetionensis, AE 1937, 6), Serdika, 10. jun 311 | droitromain.univ-grenoble-alpes.fr (Constitutiones/Veteranum1_AE.htm), tekst po AE 1937, 6 i EDCS | la | A | — | 4 | RT-029 |
| W95 | Zosimus; Ludwig Mendelssohn (izd.) | 1887 | Zosimi Historia nova (II.10.7–11, str. 69) | Lipsiae: Teubner, 1887; TEI First1KGreek (Tufts, CC BY-SA 4.0) | grc | A | CC BY-SA 4.0 | 2 | RT-029 |
| W96 | Theophylactus Simocatta; Carolus de Boor (izd.) | 1887 | Theophylacti Simocattae Historiae (I.8.10, str. 54) | Lipsiae: Teubner, 1887 | grc,la | A | — | 1 | RS-020 |
| W98 | Theodor Mommsen (izd.) | 1851 | Das Edict Diocletians de pretiis rerum venalium vom J. 301 (pogl. VII, str. 17–18) | [Leipzig] 1851 (Berichte der k. sächs. Gesellschaft der Wissenschaften, phil.-hist. Cl.; podnožje „1851. 2“) | la,de | A | — | 14 | RU-022 |
| W99 | Eusebius Caesariensis; Kirsopp Lake, J. E. L. Oulton, H. J. Lawlor (izd.) | 1932 | Historia ecclesiastica VIII.17 (Galerijev edikt o toleranciji, april 311) | Loeb Classical Library 153 i 265 (1926–1932); TEI Perseus canonical-greekLit tlg2018.tlg002 perseus-grc2 (Tuf… | grc | A | CC BY-SA 4.0 | 2 | RT-023, RT-029 |
| W100 | Sextus Aurelius Victor | 361 | Liber de Caesaribus 39–40 | 360–361; tekst The Latin Library (victor.caes), ogledalo github.com/cltk/lat_text_latin_library | la | A | — | 4 | RT-023, RT-029 |
| W101 | Herodianus; Immanuel Bekker (izd.) | 1855 | Ab excessu divi Marci IV.2 (carska apoteoza Septimija Severa, 211) | Lipsiae: Teubner, 1855; TEI First1KGreek / OGL tlg0015.tlg001 opp-grc1 (Leipzig 2014, CC BY-SA) | grc | A | CC BY-SA 4.0 | 5 | RT-011 |
| W102 | Paulus Orosius | 417 | Historiae adversum paganos VII (pogl. 28) | 416–417; tekst The Latin Library (orosius7), ogledalo github.com/cltk/lat_text_latin_library | la | A | — | 1 | RT-029 |
| W103 | anonim; Theodor Mommsen (izd., Chronica Minora I, MGH AA IX, 1892, str. 231) | 1892 | Consularia Constantinopolitana (Fasti Hydatiani), s.a. 310–311 | tekst The Latin Library (hydatiusfasti); kritičko izdanje Mommsen, Chronica Minora I, Berlin 1892 | la | A | — | 2 | RT-029 |
| W104 | Claudius Ptolemaeus; Carolus Müllerus (izd.) | 1883 | Claudii Ptolemaei Geographia, lib. III, cap. 9.4 (Moesia Superior, str. 454) | Paris: Firmin-Didot, 1883, vol. I pars 1 (lib. I–III) [u spisku rimske sesije: „Müller I/2“] | grc,la | A | — | 4 | RP-003 |
| W105 | Anonymus Ravennas; M. Pinder, G. Parthey (izd.) | 1860 | Ravennatis Anonymi Cosmographia et Guidonis Geographica, IV.7 (str. 188 i 191) | Berolini: F. Nicolai, 1860 | la | A | — | 5 | RP-003 |
| W106 | Hierocles; Petrus Wesseling (izd.) | 1735 | Hieroclis Synecdemus (u Vetera Romanorum itineraria, str. 655: provincija Dacia Ripensis) | Amstelaedami: J. Wetstenium et G. Smith, 1735 | grc,la | A | — | 3 | RP-003 |

### Rani istraživači i putopisci (1840–1909) · 5

| ID | Autor(i) | Godina | Naslov | Izdanje | Jezik | Nivo | Licenca | Dokaza | Tvrdnje |
|---|---|---|---|---|---|---|---|---:|---|
| W84 | Felix Kanitz | 1868 | Serbien. Historisch-ethnographische Reisestudien aus den Jahren 1859–1868 (str. 316–317 i tabla „Römer-Castell Gamzigrad“) | Leipzig: Hermann Fries, 1868 | de | T3 | — | 14 | RT-024, RT-025 |
| W85 | Felix Kanitz; priredio i dopunio Bogoljub Jovanović | 1909 | Das Königreich Serbien und das Serbenvolk von der Römerzeit bis zur Gegenwart, Bd. 2: Land und Bevölkerung (str. 371) | Leipzig: Bernhard Meyer, 1909 (posthumno; naslovna strana: „Durchgesehen und ergänzt Bogoljub Jovanović“) | de | T3 | — | 3 | RT-024 |
| W86 | Felix Kanitz | 1861 | Die römischen Funde in Serbien (br. 30 Gamsigrad, str. 200; tabla II „Gamsigrad bei Zaitschar“) | Sitzungsberichte der kaiserlichen Akademie der Wissenschaften, phil.-hist. Classe XXXVI, Wien 1861, str. 195–… | de | T3 | — | 11 | RT-025 |
| W97 | Siegmund August Wolfgang von Herder | 1846 | Bergmännische Reise in Serbien, im Auftrage der Fürstlich-Serbischen Regierung ausgeführt im Jahre 1835 (str. 58–60 i 64: Gamsigrad) | Pesth: C. A. Hartleben, 1846 | de | T3 | — | 14 | RT-031 |
| W107 | Ami Boué | 1840 | La Turquie d'Europe, tome II (str. 357: „camp romain près de Zætschar“) | Paris: Arthus Bertrand, 1840 | fr | T3 | — | 3 | RT-031 |

### Radovi, monografije i dosijei (T1–T4) · 25

| ID | Autor(i) | Godina | Naslov | Izdanje | Jezik | Nivo | Licenca | Dokaza | Tvrdnje |
|---|---|---|---|---|---|---|---|---:|---|
| W01 | Sofija Petković | 2006 | Unilateral antler combs from Romuliana | Starinar 56 (2006), od str. 353 | en | T2 | — | 0 | — |
| W02 | Gerda von Bülow, Thomas Schüler | 2007 | Geophysical and archaeological research at Gamzigrad: report of the 2004–2007 campaigns | Starinar 57 (2007), od str. 231 | en | T2 | — | 5 | RT-027 |
| W03 | Sofija Petković | 2007 | Late Roman necropolis of Romuliana, area south of the fortified palace: research 2005–2006 | Starinar 57 (2007), od str. 251 | en | T2 | — | 0 | — |
| W04 | Maja Živić | 2007 | Catalogue of small finds from excavations outside the fortified palace of Romuliana (2005–2007) | Starinar 57 (2007), od str. 277 | en | T2 | — | 4 | RT-027 |
| W05 | Miloje Vasić | 2007 | Findings of coins from Romuliana, unearthed in 2005 and 2006 outside the fortified palace | Starinar 57 (2007), od str. 309 | en | T2 | — | 0 | — |
| W06 | Vesna Dimitrijević, Aleksandar Medović | 2007 | Animal and plant remains in a tomb in test-pit 1/05, outside the fortified imperial palace Felix Romuliana | Starinar 57 (2007), 315–323 | en | T2 | — | 0 | — |
| W07 | Aleksandar Kapuran | 2009 | O uticajima Vatina i Verbičoare na nalazima Gamzigradske kulturne grupe | Starinar 59 (2009), od str. 53 | sr | T2 | — | 0 | — |
| W08 | Sofija Petković | 2010 | Crossbow fibulae from Gamzigrad (Romuliana) | Starinar 60 (2010), 111–136 | en | T2 | — | 0 | — |
| W09 | Sofija Petković | 2011 | The Roman settlement on Gamzigrad prior to the imperial palace Felix Romuliana | Starinar 61 (2011), 171–190 | en | T2 | — | 9 | RT-026 |
| W10 | Sofija Petković, Aleksandar Kapuran | 2013 | Archaeological excavations at Gamzigrad – Romuliana in 2007–2008 | Starinar 63 (2013), 287–300 | en | T2 | — | 1 | RT-026 |
| W11 | Sonja Jovanović, Anastasia Cholakova, Stefan Pop-Lazić, Ian C. Freestone, Maja… | 2021 | The blues of Romuliana | Starinar 71 (2021), 207–230 | en | T2 | — | 0 | — |
| W12 | Nadežda Gavrilović Vitas, Jelena Anđelković Grašar | 2023 | Nike/Victoria representations in Late Antique Central Balkans | Starinar 73 (2023), od str. 121 | en | T2 | — | 0 | — |
| W13 | — | 1994 | Starinar 45–46 (1994–1995) — cela sveska | Starinar 45–46, SANU/Arheološki institut, Beograd | sr/en mešovito | T2 | — | 0 | — |
| W14 | — | 1997 | Starinar 48 (1997) — cela sveska | Starinar 48, SANU/Arheološki institut, Beograd | sr/en mešovito | T2 | — | 0 | — |
| W15 | Živko Mikić | 2008 | The medieval cemetery outside the eastern gate of Gamzigrad (Felix Romuliana): a paleodemographic interpretation | Balcanica 39 (2008), od str. 115 | en | T2 | — | 0 | — |
| W16 | Živko Mikić | 2010 | Trepanning on Mediaeval Gamzigrad — Felix Romuliana | Archaeology and Science 6 (2010) | en | T2 | — | 0 | — |
| W17 | Alfred Twardecki (recenzija) | 2021 | Gerda von Bülow, Sofija Petković (eds), Gamzigrad-Studien I. Ergebnisse der deutschserbischen Forschungen im Umfeld des Palastes Romuliana… | Archaeologia Polona 59 (2021), 203–212 | en | T2 | — | 2 | RT-031 |
| W18 | D. Mihajlović, M. Mitrović, Ž. Cvijetinović, M. Vojinović | 2008 | Photogrammetry of archaeological site Felix Romuliana at Gamzigrad using aerial digital camera and non-metric digital camera | The International Archives of the Photogrammetry, Remote Sensing and Spatial Information Sciences, Vol. XXXVI… | en | T2 | — | 0 | — |
| W19 | — | — | Archaeological Site of Gamzigrad (Felix Romuliana) | seecorridors.eu — kartica lokacija (Zavod za zaštitu spomenika Srbije) | sr/en | T4 | — | 0 | — |
| W20 | Zavod za zaštitu spomenika kulture Srbije | 2005 | Gamzigrad – Romuliana, Palace of Galerius: nomination dossier for inscription on the World Heritage List | UNESCO WHC, dosije 1253 (upisano 2007) | en | T1 | — | 13 | RS-019, RT-002, RT-003, RT-013, RT-014, RT-015 |
| W21 | Sofija Petković | 2011 | Late Roman Romuliana and mediaeval Gamzigrad from the end of the 4th to the 11th centuries AD | Heinrich-Tamáska (Hrsg.), Keszthely-Fenékpuszta im Kontext spätantiker Kontinuitätsforschung zwischen Noricum… | en | T1 | — | 5 | RD-009 |
| W22 | Orsolya Heinrich-Tamáska (Hrsg.) | 2011 | Keszthely-Fenékpuszta im Kontext spätantiker Kontinuitätsforschung zwischen Noricum und Moesia (CPP 2) | Heinrich-Tamáska (Hrsg.), Keszthely-Fenékpuszta im Kontext spätantiker Kontinuitätsforschung zwischen Noricum… | de | T1 | — | 0 | — |
| W79 | Brana Stojković-Pavelka | 1989 | Veliki hram u Gamzigradu — predlog za rekonstrukciju (Le grand temple à Felix Romuliana) | Saopštenja XX–XXI (1988/89), Republički zavod za zaštitu spomenika kulture, Beograd, str. 135–146 | sr (ćirilica) + fr rezime | T1 | — | 54 | RH-001, RH-002, RH-003, RH-004, RH-005, RH-006, RH-007, RH-008, RH-009, RH-010, RH-011, RH-012 |
| W80 | Slavko Ciglenečki | 2023 | Between Ravenna and Constantinople. Rethinking Late Antique Settlement Patterns | Opera Instituti Archaeologici Sloveniae 46, Založba ZRC, ZRC SAZU, Ljubljana 2023 (ISBN 978-961-05-0736-9 pdf) | en | T2 | — | 4 | RT-014, RT-015 |
| W83 | Epigraphic Database Heidelberg (Heidelberger Akademie der Wissenschaften) | 2022 | Epigraphic Database Heidelberg: žigovi legije V Macedonica iz Gamzigrada (7 zapisa) | izvoz EDH_text_cleaned_2022-11-03.json, Zenodo 7303886 (CC BY 4.0) | la, de | T2 | CC BY 4.0 | 7 | RT-022 |

### Karte, snimci i geopodaci (M) · 51

| ID | Autor(i) | Godina | Naslov | Izdanje | Jezik | Nivo | Licenca | Dokaza | Tvrdnje |
|---|---|---|---|---|---|---|---|---:|---|
| W23 | Heinrich Kiepert | — | Dalmatia&Moesia Superior.JPG | Wikimedia Commons | — | M | Public domain | 0 | — |
| W24 | Justhus Perthes | — | Roman Dardania part of Moesia Superior part of old map made 1865.jpg | Wikimedia Commons | — | M | Public domain | 0 | — |
| W25 | Society for the Diffusion of Useful Knowledge | — | Roman Dardania part of Moesia Superior part of old map made 1830.jpg | Wikimedia Commons | — | M | Public domain | 0 | — |
| W26 | Carole Raddato from FRANKFURT, Germany | — | Felix Romuliana, built in 298 AD by Emperor Galerius, Dacia Ripensis, Serbia (28086214227).jpg | Wikimedia Commons | — | M | CC BY-SA 2.0 | 0 | — |
| W27 | Carole Raddato from FRANKFURT, Germany | — | Felix Romuliana, built in 298 AD by Emperor Galerius, Dacia Ripensis, Serbia (28086212597).jpg | Wikimedia Commons | — | M | CC BY-SA 2.0 | 0 | — |
| W28 | Carole Raddato from FRANKFURT, Germany | — | Felix Romuliana, built in 298 AD by Emperor Galerius, Dacia Ripensis, Serbia (28086215607).jpg | Wikimedia Commons | — | M | CC BY-SA 2.0 | 0 | — |
| W29 | Carole Raddato from FRANKFURT, Germany | — | Felix Romuliana, built in 298 AD by Emperor Galerius, Dacia Ripensis, Serbia (28086218927).jpg | Wikimedia Commons | — | M | CC BY-SA 2.0 | 0 | — |
| W30 | Carole Raddato from FRANKFURT, Germany | — | Felix Romuliana, built in 298 AD by Emperor Galerius, Dacia Ripensis, Serbia (28086220797).jpg | Wikimedia Commons | — | M | CC BY-SA 2.0 | 0 | — |
| W34 | C. Gros | — | Roman Dardania part of Moesia Superior part of old map made 1820.jpg | Wikimedia Commons | — | M | Public domain | 0 | — |
| W35 | Abraham Ortelius | — | Map of Dacia and Moesia by Abraham Ortelius.jpeg | Wikimedia Commons | — | M | Public domain | 0 | — |
| W36 | OSM saradnici | — | OSM savremeni kontekst Gamzigrad z13 (ispravne koordinate 43.899/22.186) | tile.openstreetmap.org | — | M | ODbL 1.0 (© OpenStreetMap saradnici) | 0 | — |
| W37 | OSM saradnici | 2026 | OpenStreetMap API upit oko lokaliteta (22.18–22.195E, 43.895–43.905N) — sažetak: 2452 elementa prebrojano, sačuvan 1 imenovani (planinarska… | api.openstreetmap.org 0.6 | — | M | ODbL 1.0 (© OpenStreetMap saradnici) | 0 | — |
| W39 | OpenStreetMap contributors | 2026 | Nominatim pretraga "Felix Romuliana" i "Gamzigrad" — OSM identitet lokaliteta | nominatim.openstreetmap.org | — | M | ODbL 1.0 (© OpenStreetMap contributors) | 0 | — |
| W40 | nepoznat (Commons) | 1896 | Map of the Roman province of Moesia (1896) | Wikimedia Commons | lat | M | Public domain | 0 | — |
| W41 | Alexander G. Findlay | 1849 | Macedonia, Thracia, Illyria, Moesia, Dacia (Findlay, Map X, 1849) | Wikimedia Commons | lat | M | Public domain | 0 | — |
| W42 | Alexander G. Findlay (obrada nepoznata) | 1849 | Macedonia, Thracia, Illyria, Moesia, Dacia (Findlay 1849, refurbished) | Wikimedia Commons | lat | M | Public domain | 0 | — |
| W43 | Gustav Droysen (1838–1908) | 1886 | The Roman provinces of the Lower Danube (Droysens Historischer Atlas, 1886) — izrez | Wikimedia Commons | lat | M | Public domain | 0 | — |
| W44 | Gustav Droysen (1838–1908) | 1886 | Thracia posle Dioklecijanove reforme (Droysen, 1886) — izrez | Wikimedia Commons | lat | M | Public domain | 0 | — |
| W45 | Copernicus Sentinel data 2025 (ESA); isecanje: titiler.xyz nad COG | 2025 | Sentinel-2 L2A S2B_34TEP_20250922 (2025-09-22, oblak 0%) — TCI isečak Romulijane i okoline (22.1810,43.8948–22.1916,43.9039), 1400×1530 px | AWS Open Data / Earth Search (element84), tile MGRS 34TEP | — | M | Copernicus open data (slobodna upotreba uz potpis) | 0 | — |
| W46 | Copernicus Sentinel data 2025 (ESA) | 2025 | Sentinel-2 S2B_34TEP_20250922 thumbnail (cela scena, pregled) | Earth Search STAC item thumbnail | — | M | Copernicus open data | 0 | — |
| W47 | Element84 / ESA Copernicus | 2025 | STAC item S2B_34TEP_20250922_0_L2A (potpuni metapodaci scene: orbita, Cloud Cover 0.0, sve COG trake) | Earth Search STAC API v1 | en | M | metadata: STAC/open | 0 | — |
| W48 | OSM saradnici | — | OSM savremeni kontekst Gamzigrad z12 | tile.openstreetmap.org | — | M | ODbL 1.0 (© OpenStreetMap saradnici) | 0 | — |
| W50 | OSM saradnici | — | OSM savremeni kontekst Gamzigrad z14 | tile.openstreetmap.org | — | M | ODbL 1.0 (© OpenStreetMap saradnici) | 0 | — |
| W51 | Pavle Marjanovic | 2010 | Felix Romuliana 1.jpg | Wikimedia Commons | — | M | CC BY-SA 3.0 | 0 | — |
| W52 | Pavle Marjanovic | 2010 | Felix Romuliana 2.jpg | Wikimedia Commons | — | M | CC BY-SA 3.0 | 0 | — |
| W53 | Pavle Marjanovic | 2010 | Felix Romuliana 3.jpg | Wikimedia Commons | — | M | CC BY-SA 3.0 | 0 | — |
| W54 | Pavle Marjanovic | 2010 | Felix Romuliana 4.jpg | Wikimedia Commons | — | M | CC BY-SA 3.0 | 0 | — |
| W55 | Pavle Marjanovic | 2010 | Felix Romuliana 5.jpg | Wikimedia Commons | — | M | CC BY-SA 3.0 | 0 | — |
| W56 | Pavle Marjanovic | 2010 | Felix Romuliana 8.jpg | Wikimedia Commons | — | M | CC BY-SA 3.0 | 0 | — |
| W57 | M Todorovic | 2016 | Felix Romuliana unutrašnjost.jpg | Wikimedia Commons | — | M | CC BY-SA 4.0 | 0 | — |
| W58 | Pudelek (Marcin Szala) | 2013 | Gamzigrad - Felix Romuliana (by Pudelek) 1.jpg | Wikimedia Commons | — | M | CC BY-SA 3.0 rs | 0 | — |
| W59 | Pudelek (Marcin Szala) | 2013 | Gamzigrad - Felix Romuliana (by Pudelek) 2.JPG | Wikimedia Commons | — | M | CC BY-SA 3.0 rs | 0 | — |
| W60 | Pudelek (Marcin Szala) | 2013 | Gamzigrad - Felix Romuliana (by Pudelek) 3.JPG | Wikimedia Commons | — | M | CC BY-SA 3.0 rs | 0 | — |
| W61 | Pudelek (Marcin Szala) | 2013 | Gamzigrad — Felix Romuliana (Pudelek 4) | Wikimedia Commons | srp | M | CC BY-SA 3.0 rs | 0 | — |
| W62 | Pudelek (Marcin Szala) | 2013 | Gamzigrad — Istočna kapija (Pudelek 5) | Wikimedia Commons | srp | M | CC BY-SA 3.0 rs | 0 | — |
| W63 | Pudelek (Marcin Szala) | 2013 | Gamzigrad — Felix Romuliana (Pudelek 6) | Wikimedia Commons | srp | M | CC BY-SA 3.0 rs | 0 | — |
| W64 | Pudelek (Marcin Szala) | 2013 | Gamzigrad — Felix Romuliana (Pudelek 7) | Wikimedia Commons | srp | M | CC BY-SA 3.0 rs | 0 | — |
| W65 | Gustav Droysen (1838 — 1908) | 1886 | The Roman provinces of Illyricum, Macedonia, Dacia, Moesia, Pannonia and Thracia (Droysens Historischer Atlas, 1886) — cela karta | Wikimedia Commons | lat | M | Public domain | 0 | — |
| W66 | Pleiades Stoa (Barchiesi, Becker, Bodard et al.) | 2024 | Pleiades 207395 — Romuliana (JSON resurs) | Pleiades, snapshot web.archive.org 2024-07-08 (id_) | en | M | CC BY 3.0 US (potvrđeno iz arhivirane stranice) | 0 | — |
| W67 | Pleiades Stoa | 2023 | Pleiades 207395 — Romuliana (arhivirana HTML stranica) | Pleiades, snapshot web.archive.org 2023-07-06 (id_) | en | M | CC BY 3.0 US (potvrđeno iz arhivirane stranice) | 0 | — |
| W68 | Michael McCormick et al. (DARMC, Harvard) | 2008 | DARMC Roman Road Network v2008 — Readme (licenca CC BY-NC 3.0, citat McCormick et al. 2013) | DARMC Scholarly Data Series 2013-5 (Dataverse, v2008) | en | M | CC BY-NC 3.0 (potvrđeno iz Readme.txt u skupu, na disku) | 0 | — |
| W69 | Michael McCormick et al. (DARMC, Harvard) | 2008 | DARMC rimski putevi v2008 — geometrija (7154 polilinije, 70652 tačke) | DARMC Scholarly Data Series 2013-5 (Dataverse, v2008) | en | M | CC BY-NC 3.0 (potvrđeno iz Readme.txt u skupu, na disku) | 0 | — |
| W70 | Michael McCormick et al. (DARMC, Harvard) | 2008 | DARMC rimski putevi v2008 — prostorni indeks | DARMC Scholarly Data Series 2013-5 (Dataverse, v2008) | en | M | CC BY-NC 3.0 (potvrđeno iz Readme.txt u skupu, na disku) | 0 | — |
| W71 | Michael McCormick et al. (DARMC, Harvard) | 2008 | DARMC rimski putevi v2008 — atributi (CLASS/CERTAINTY/SOURCE) | DARMC Scholarly Data Series 2013-5 (Dataverse, v2008) | en | M | CC BY-NC 3.0 (potvrđeno iz Readme.txt u skupu, na disku) | 0 | — |
| W72 | Michael McCormick et al. (DARMC, Harvard) | 2008 | DARMC rimski putevi v2008 — projekcija (ED50, Europe LCC) | DARMC Scholarly Data Series 2013-5 (Dataverse, v2008) | en | M | CC BY-NC 3.0 (potvrđeno iz Readme.txt u skupu, na disku) | 0 | — |
| W73 | Michael McCormick et al. (DARMC, Harvard) | 2008 | DARMC rimski putevi v2008 — spatial index .sbn | DARMC Scholarly Data Series 2013-5 (Dataverse, v2008) | en | M | CC BY-NC 3.0 (potvrđeno iz Readme.txt u skupu, na disku) | 0 | — |
| W74 | Michael McCormick et al. (DARMC, Harvard) | 2008 | DARMC rimski putevi v2008 — spatial index .sbx | DARMC Scholarly Data Series 2013-5 (Dataverse, v2008) | en | M | CC BY-NC 3.0 (potvrđeno iz Readme.txt u skupu, na disku) | 0 | — |
| W75 | Michael McCormick et al. (DARMC, Harvard) | 2008 | DARMC rimski putevi v2008 — metapodaci .shp.xml | DARMC Scholarly Data Series 2013-5 (Dataverse, v2008) | en | M | CC BY-NC 3.0 (potvrđeno iz Readme.txt u skupu, na disku) | 0 | — |
| W76 | izvedeno: Svemir (glm-5.3-flash); osnova: Michael McCormick et al. (DARMC, Harv… | 2026 | DARMC rimski putevi oko Romulijane — izvedeni sloj okoline 15 km (8 trasa, WGS84) | Projektni artefakt izveden iz W68–W75 (DARMC Scholarly Data Series 2013-5, doi:10.7910/DVN/TI0KAU) | en | M | CC BY-NC 3.0 (nasledjena od osnove W69, nekomercijalno) | 0 | — |
| W77 | OpenStreetMap contributors | 2026 | OpenStreetMap Overpass vektorska geometrija lokaliteta Felix Romuliana i Magure (191 feature: bedemi, kule, putevi, vodotokovi) | overpass-api.de (GeoJSON sa punom geometrijom, bbox 43.890–43.908N, 22.175–22.205E) | — | M | ODbL 1.0 (© OpenStreetMap contributors) | 0 | — |
| W78 | ESA Copernicus DEM GLO-30 / Open-Meteo Elevation API | 2026 | Copernicus DEM GLO-30 model terena (visinska mreža 19×11 = 209 tačaka, 141–258 m n.v.) za Romulijanu i brdo Magura | Copernicus DEM GLO-30 (30 m rezolucija) | — | M | Copernicus open data (CC BY 4.0) | 0 | — |

<!-- /GEN:izvori -->
