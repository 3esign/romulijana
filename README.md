# Felix Romuliana (Gamzigrad) — epistemički 3D atlas

**Kasnoantički carski dvorac i memorijalni kompleks cara Galerija (UNESCO #1253), složen u proverljiv sistem znanja: izvori → tvrdnje sa dokazima → interaktivni 3D naučni instrument.**

- **Studio — digitalni blizanac (GitHub Pages):** **[https://3esign.github.io/romulijana/studio/](https://3esign.github.io/romulijana/studio/)** (srpski i engleski)
- **Hod (v2, radna verzija):** **[https://3esign.github.io/romulijana/v2/](https://3esign.github.io/romulijana/v2/)** — hod u visini oka od istočne kapije do Velikog hrama i Palate I (srpski, engleski `?j=en`, telefon). U stanju „Nađeno“ Veliki hram je 3D snimak današnjeg stanja: snimio dr Bojan Popović, Arheološki institut, decembra 2026 (prava kod autora snimka, [LICENSE](LICENSE) tačka 5c)
- **Atlas dokaza:** **[https://3esign.github.io/romulijana/dokazi/](https://3esign.github.io/romulijana/dokazi/)** — gde su zapisi o Velikom hramu i Palati I: karta odozgo sa mrežom koju biraš (01) i Veliki hram u 3D, gde je svetlo u prostoru gustina zapisa (02); instrument uz rad u pripremi (srpski, engleski `?j=en`)
- **Živi 3D atlas:** **[https://3esign.github.io/romulijana/atlas/](https://3esign.github.io/romulijana/atlas/)**
- **Katalog literature:** **[https://3esign.github.io/romulijana/literatura/](https://3esign.github.io/romulijana/literatura/)** — sva dela i izvori na jednom mestu, sa stanjem obrade i statusom prava; samo bibliografski zapisi, bez tekstova i fajlova
- **Mapa projekta:** [MAPA.md](MAPA.md): izvori, tvrdnje, celine, otvorena pitanja
- **Bratski projekat:** [Medijana (Naissus)](https://github.com/3esign/medijana)


**Autori:**  
**doc. dr Semir Poturak** · **doc. dr Bojan Končarević** — Univerzitet „Union – Nikola Tesla“, Fakultet za graditeljski menadžment, Beograd  
**dr Bojan Popović**, naučni saradnik — Arheološki institut, Beograd

**Authors:**
**Assist. Prof. Semir Poturak, PhD** · **Assist. Prof. Bojan Končarević, PhD** — Union – Nikola Tesla University, Faculty of Construction Management, Belgrade
**Bojan Popović, PhD**, Research Associate — Institute of Archaeology, Belgrade

- **Arhitektura i sistem gradnje:** **Svemir** (*tehnodrom rada i znanja*, departman za arheologiju i Atelje Svemira)

---

## Poreklo podataka, potvrde i prava

> **Deo obrađenih podataka dobijen je od Arheološkog instituta u Beogradu.**
> To je korpus monografija i zbornika `R01–R08` (1978–2017; D. Srejović, M. Čanak-Medić, M. Vasić, A. Lalović, Đ. Janković, M. Živić, I. Popović, S. Petković, G. von Bülow, T. Schüler i saradnici) iz kog su izvučeni bibliografski podaci, štampane strane, georeferencirani planovi i verifikovane naučne tvrdnje.
> Autorska prava na izvorne publikacije, planove i fotografije pripadaju autorima i izdavačima. Ovaj repozitorijum **ne sadrži** izvorne PDF-ove, skenove knjiga ni slike strana iz tih publikacija. Sadrži bibliografske zapise, kratke citate kao dokaze uz broj strane i SHA-256 heš izvora, georeferencirane slojeve i izvedeni 3D naučni instrument.
>
> Slike strana (planovi, mozaici, štampane strane; 53 isečka iz R02, R04, R05, R06, R07, W02, W20 i W79) uklonjene su iz javnog repoa 28.11.2026. Vraćaju se pojedinačno tek kad nosilac prava pisano potvrdi objavu. Do tada atlas prikazuje georeferenciran okvir, šemu sa merama i navod izvora i strane. Spisak po nosiocu prava i stanje dozvola: [`izvori/renderi/PRAVA.md`](izvori/renderi/PRAVA.md) i [`baza/prava-slika.json`](baza/prava-slika.json). Istorija repoa prepisana je 29.11.2026, pa te slike ne postoje ni u ranijim commitovima.
>
> Automatski pregledi čvorova u `pregled/` javno su samo indeks pominjanja (izvor i PDF strana). Doslovni OCR isečci iz publikacija nisu javni ni u istoriji repoa; tekst se čita u samom izvoru.

**Licenca:** kod je pod MIT, sopstveni podaci pod CC BY-SA 4.0, a izvedeni slojevi trećih lica zadržavaju licencu izvora. Zbog DARMC sloja (CC BY-NC 3.0) atlas u celini nije za komercijalnu upotrebu. Detalji su u [`LICENSE`](LICENSE).

Ostali izvori (`W01–W107`) potiču iz javnih naučnih baza; licenca svakog stoji u `baza/izvori.json` (Copernicus GLO-30 DEM, © OpenStreetMap saradnici ODbL, DARMC Harvard CC BY-NC 3.0, Pleiades CC BY 3.0, Wikimedia Commons CC BY-SA, UNESCO dosije #1253, nemačka geofizička istraživanja 2004–2007 i dr.).

## Kako je atlas izgrađen (Svemir)

Atlas je izgrađen u sistemu **Svemir** — istraživačkoj i inženjerskoj arhitekturi procesa koju razvija **Semir Poturak**. U Svemiru više nezavisnih AI umova, domenskih departmana Univerziteta Svemira (`svemir-arheologija`, `svemir-web-3d`, `svemir-design`, `svemir-lepota`, `svemir-bim-cad-gis`) i determinističkih alata za proveru sarađuje po pravilu **dokaz pre piksela**:

1. **110 izvora i 2.959 strana** indeksirano je sa mapiranjem štampanih strana (`1.997/2.959` jedinica) i FTS5 pretragom (`32.763` pominjanja kroz `67` čvorova).
2. **109 formalizovanih tvrdnji sa 535 dokaza** vezuje svaku prostornu i hronološku odluku za tačan izvor, stranu, citat/sidro, SHA-256 heš i eksplicitnu granicu zaključka.
3. **Kontinuum projekcija (`2D Nacrt` ↔ `2.5D Aksonometrija` ↔ `3D Perspektiva` ↔ `Šetnja u prvom licu` na 1,65 m)** uz interaktivnu **2D radar-minimapu**, sunčeve senke pod kontrolom ugla svetla (*Raking Light*), analitički presek i modal **`O atlasu · Svemir`**.

## Faza 7 · Metrologija i prostorna tačnost (decembar 2026)

- **Mere proverene prema planovima.** Veliki hram (7 × 5 modula, lakat 47,2 cm), tetrapilon, peristil, terme, horeum i mali hram. Dve mere iz literature pripadale su drugim lokalitetima (terme iz Sirmijuma, peristil iz Medijane) i zamenjene su merama sa Plana V.
- **Utvrđenje po objavljenim planovima.** Mlađi bedem kao šestougao ose kurtina sa 20 kula i obe kapije, stariji bedem sa 16 kula (I–XVI), Palata I (dvorana D nad mozaicima, oktogon, otvoren peristil sa stubovima i fontanom), Palata II (D3 pod ~14°, D4, D5, mali hram slobodan u dvorištu) i južne građevine E, F, G, J.
- **Sveta osa Magure.** Mauzoleji i konsekracioni tumuli na vrhu Magure (R04 Plan XLIV i © OpenStreetMap), tetrapilon na severnoj padini, put povorke i vizura kroz istočnu kapiju; brdo se gradi iz visinskog modela.
- **Poreklo položaja.** Položaji i obrisi preuzeti su sa objavljenih planova (R04 Plan V, VI, XXXII, XXXIV, XLI–XLIV; UNESCO dosije #1253, str. 55) kao činjenice uz navod izvora, sa nesigurnošću oko ±5 m (vidi tačku 5 u [`LICENSE`](LICENSE)).
- **Ispravke tvrdnji (22.12.2026).** Tekst 26 tvrdnji pročitan je rečenicu po rečenicu naspram navedenih strana i prepisan po izvoru; svaki dokaz sada nosi doslovno sidro u redu strane. Najvažnije: mauzolej 1 je kvadratne osnove, podijum ~9,55 m (11,54 m je visina, ne prečnik); tetrapilon nije ukrašen reljefima i stoji na padini Magure, ~230 m od mauzoleja 1; mali hram se tumači kao *fossa sanguinis*, ne grobna kripta; natpis FELIX ROMULIANA vezan je za zapadnu kapiju; tabla T. IV (ne T. V); prekid memorijalne ose je zaključak ovog atlasa, ne tvrdnja UNESCO dosijea.
- Sporno i otvoreno je vidljivo u [`MAPA.md`](MAPA.md): npr. širina građevine F (R04 19,40 m prema planu ~32,8 m) i mere mauzoleja.

## Studio — digitalni blizanac (24.12.2026)

[`studio/`](studio/) je isti svet kao atlas, sa slojem koji znanje vodi kroz prostor:

- **Čitanja (7).** Mesta gde se izvori ne slažu ili je model ispravljen: 20 ili 12 kula mlađeg utvrđenja, tri čitanja potresa, mlađa bazilika u VI ili XI veku, mali hram, peristil, širina građevine F, visine mauzoleja. Svako čitanje nosi svoj dokaz sa stranom i svoj prikaz u sceni. Studio ne bira pobednika.
- **Otvoreno (15).** Pitanja koja korpus ne zatvara.
- **Palata I, peristil F**, u četiri stanja: Građa (samo ono što je izmereno), Proračun (stubovi i grede do 3,58 m), Hipoteza (zidovi, krov, viši par stubova) i Doživljaj (pogled sa praga, šetnja u visini oka).
- **Veliki hram** u istoj sceni: Građa, Izvor, Hipoteza i ogled „korak u stranu“ (27 varijanti vidljivosti žrtvenika).
- **Izlaganje.** Vođeni prolaz kroz lokalitet, Palatu I, hram i čitanja, tasteri `PageDown` / `PageUp`.
- **Srpski i engleski.** Sloj studija ima oba jezika; navodi ostaju na jeziku izvora.

Osnove Palate I i Velikog hrama precrtane su sa crteža Republičkog zavoda za zaštitu spomenika kulture (isti planovi objavljeni kao R04 Plan XXXIV i Plan V). Prava na crtež ostaju kod nosioca i taj sloj nije pod CC BY-SA ([`LICENSE`](LICENSE), tačka 5a). Šta javna verzija **ne nosi**: tekst strana korpusa; dokaz se čita kao kratak navod sa stranom i SHA-256.

## Atlas dokaza (28.12.2026)

[`dokazi/`](dokazi/) ne prikazuje kako je grad izgledao, nego koliko o kom delu Velikog hrama i Palate I zaista postoji zapisa.

- **01 · Karta odozgo.** Obrisi oba zdanja preklopljeni mrežom kvadrata ili šestouglova (polje 5–25 m). Svako polje broji poređenja mera iz izvora; žuto je gušće. Sloj se bira, a prekidač „Sakrij redove sa W79“ pokazuje koliko slika zavisi od jedne studije (Veliki hram: 32 poređenja, bez W79 ostaje 5).
- **02 · Hram u 3D.** Veliki hram sklopljen po merama iz W79 (Stojković-Pavelka 1988/89, str. 136–141): platforma, stereobat u šest redova, jezgro, kripta, stepenište, cela i tremovi. Svetlo magle je gustina zapisa po visini, u 13 pojaseva, i svaki pojas ima svoje telo. Zbir svetla po visini u svakom polju jednak je polju na karti 01. Obilazak, šetnja u prvom licu (i dugmad na telefonu), pogled odozgo i presek sa kriptom.
- **Granice.** Raspored mernih ravni po visini i delovi tela koje W79 ne daje (visina platforme, širina cele, položaj kripte i vrata, zidovi i krov) čitanje su autora i tako su označeni u prikazu. Neobjavljen crtež ustanove nije deo izdanja: 11 vrednosti iz njega je izostavljeno, a poređenja su zadržana da bi brojevi ostali isti kao u rukopisu. Prava po delovima: [`dokazi/LICENSE.md`](dokazi/LICENSE.md).

## Šta je ovde

| Deo | Sadržaj |
|---|---|
| [`atlas/index.html`](atlas/index.html) | Interaktivni 3D instrument (Three.js r186, bez mrežnih zahteva, radi i na telefonu): reljef Copernicus GLO-30, 28 prostornih celina (27 celina + glavna ulica `L.UL`) sa nivoom sigurnosti A/B/C, 16 georeferenciranih planova (taster `P`), geofizika i UNESCO zone (taster `G`), rimski putevi DARMC, graf veza znanja. |
| [`dokazi/`](dokazi/) | Atlas dokaza: karta gustine zapisa (01) i Veliki hram u 3D sa maglom gustine (02); bez mrežnih zahteva, radi i sa diska. |
| [`SAZETAK.md`](SAZETAK.md) | Sažetak na jednoj strani, proveren prema korpusu ([`pregled/PROVERA-SAZETKA.md`](pregled/PROVERA-SAZETKA.md)). |
| [`MAPA.md`](MAPA.md) · [`baza/otvoreno.json`](baza/otvoreno.json) | Mapa svega što projekat ima i 15 otvorenih pitanja sa stanjem i tvrdnjama na koje se oslanjaju. |
| [`IZVORI.md`](IZVORI.md) · [`baza/izvori.json`](baza/izvori.json) | Katalog 110 izvora (8 R + 102 W): autor, godina, izdanje, nivo T1–T3, licenca, SHA-256. |
| `baza/tvrdnje-*.jsonl` | **109 tvrdnji, 535 dokaza**: umetnost, vizuelno, slojevi, datovanje bazilike, topologija, putevi, hramovi i metrologija. Svaki dokaz nosi izvor, PDF i štampanu stranu, citat, sidro i heš. |
| `baza/geometrija.json` · `baza/georef/` | Obrisi i visine 28 celina, 12 geomagnetskih anomalija, UNESCO poligoni; kontrolne tačke i afine transformacije planova. |
| [`pregled/`](pregled/) | 6 tematskih forenzičkih dosijea (TOPOLOGIJA, UMETNOST, SLOJEVI, DATOVANJE-BAZILIKE, PLANOVI, PUTEVI) i automatski pregledi čvorova (indeks pominjanja: izvor i PDF strana, bez doslovnih isečaka). |
| [`atlas/ATLAS.md`](atlas/ATLAS.md) · [`INSTRUMENT.md`](atlas/INSTRUMENT.md) · [`ART_BIBLE.md`](atlas/ART_BIBLE.md) | Rečenica atlasa, razmere S0–S4, teorija instrumenta, vizuelni ugovor. |

## Granice

- Prikaz u atlasu je **prostorni registar znanja**, ne konačna rekonstrukcija. Nivo A = potvrđeno izvorom, B = analogija, C = hipoteza (Londonska povelja 2009, Principi iz Sevilje 2011).
- Georeferenciranje planova je afino, preko 7 kontrolnih tačaka; to nije geodetski snimak.
- Sporna datovanja (npr. mlađa bazilika: VI vek naspram X–XI veka) prikazana su kao sporna, ne razrešena.

## Pokretanje

Treba lokalni HTTP server (ES moduli ne rade sa `file://`):

```
npx http-server -p 8080    # ili: python -m http.server 8080
```

pa otvoriti `http://localhost:8080/atlas/`.

---


**Autori:** doc. dr Semir Poturak · doc. dr Bojan Končarević — Univerzitet „Union – Nikola Tesla“, Fakultet za graditeljski menadžment, Beograd  
dr Bojan Popović, naučni saradnik — Arheološki institut, Beograd  
*Authors:* Assist. Prof. Semir Poturak, PhD · Assist. Prof. Bojan Končarević, PhD — Union – Nikola Tesla University, Faculty of Construction Management, Belgrade  
Bojan Popović, PhD, Research Associate — Institute of Archaeology, Belgrade  
Izgrađeno u sistemu Svemir · Built with Svemir · 2026
