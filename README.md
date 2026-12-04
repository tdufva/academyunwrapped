# Academy Unwrapped

Academy Unwrapped tekee akateemisesta vuodesta animoidun tarinapakan. Staattinen sivusto julkaistaan GitHub Pagesissa `main`-haaran `docs/`-kansiosta. Lomaketiedot, omat lisäykset ja tuodut merkinnät tallennetaan selaimeen profiileittain ja vuosittain. Videovienti ja tiedostotuonti tapahtuvat selaimessa.

## Käynnistys

Aja projektin juuresta `python3 -m http.server 4173 --directory docs` ja avaa http://localhost:4173.

## Tutkijaprofiilit ja tutkimusmerkinnät

Nimihaku käyttää Aallon julkisen tutkimusportaalin sivukarttaa ja Aaltoon affilioituneisiin tekijöihin rajattua OpenAlex-hakua. Hakukenttään voi liittää myös julkisen Aalto-profiililinkin, ORCID-tunnisteen tai -linkin tai OpenAlexin A-alkuisen tekijätunnisteen tai profiililinkin. ORCID- ja OpenAlex-tunnisteet toimivat myös muille kuin Aallon tutkijoille. [Aallon sivukartta](https://research.aalto.fi/sitemap.xml)

Sovellus hakee valitun vuoden merkintöjä löytyneiden tunnisteiden perusteella ORCIDin ja OpenAlexin julkisista rajapinnoista ja poistaa päällekkäisiä merkintöjä. ORCIDista tuodaan päivätyt julkiset työt, myös profiiliin kirjatut esitykset ja taiteelliset työt. Aallon linkki tunnistetaan myös silloin, kun tutkija on lisännyt sen julkiseen ORCID-profiiliinsa. Haku toimii ilman kirjautumista ja API-avainta. Palvelut voivat rajoittaa hakua esimerkiksi jaetussa verkossa. [ORCIDin rajapinta](https://info.orcid.org/documentation/api-tutorials/api-tutorial-read-data-on-a-record/) · [OpenAlexin ORCID-haku](https://help.openalex.org/data/authors/orcid/)

Aallon portaaliin voi siirtyä tarkistamaan profiilin ja tallentamaan sen englanninkielisiä listauksia HTML-muodossa. Sovellus tuo tiedostoista julkaisu-, aktiviteetti-, projekti-, media- ja palkintomerkintöjä valittuun profiiliin. Merkintöjä voi täydentää tai rajata myös käsin. `docs/data/aalto.json` sisältää Tomi Slotte Dufvan vuoden 2026 tarkistetun poiminnan 4.12.2026.

Kun hakemistoa päivitetään, lataa sivukartasta englanninkieliset `persons.xml`-osat ja syötä ne skriptille `python3 scripts/build_profile_index.py <tiedosto> ...`. Hakemistoon tallentuvat vain profiiliosoitteiden viimeiset polkuosat. Säilytä nimihakuun tehdyt rajaukset antamalla sivukartan poikkeukset `--exclude`-valitsimella.

## Työajan arviot, kielet ja video

Kuluvalle vuodelle lasketaan ma–pe-päivät vuoden alusta tähän päivään Suomen ajassa. Lomaviikko vähentää viisi työpäivää. Opetus-, valmistelu-, kirjoitus- ja kokoustunnit annetaan tavallista työviikkoa kohti. Katsausjakson arvio saadaan kertomalla viikkotunnit lomien jälkeisillä viisipäiväisillä työviikoilla. Aiemmin tallennettu kokonaistuntimäärä pysyy korteissa, kunnes vastaavaa viikkotuntikenttää muokataan. Sähköposti-, kahvi-, hallinto- ja PDF-jahtiarviot perustuvat jäljellä oleviin työpäiviin. Rahoitushakemusten kokonaisaika on lähetettyjen hakemusten määrä kerrottuna ajalla per hakemus. Kokouksen keskipituus ja opetustuntikohtainen valmisteluaika lasketaan, kun molemmat luvut on annettu ja jakaja on positiivinen.

Voit valita sivuston kieleksi suomen, ruotsin tai englannin. Kortit voivat seurata sivuston kieltä, käyttää omaa kieltään tai vaihdella valittuja kieliä. Uusi arvonta vaihtaa vitsejä, tuntivertailuja sekä kielijärjestystä sekoitetussa pakassa. Jokainen tuntivertailu näyttää oman laskuoletuksensa.

Kortit voi viedä yksitellen tai yhdessä 1080 × 1920 -videona. Sovellus käyttää MP4-vientiä, kun selain tarjoaa MP4-tallennuksen, ja muuten WebM-vientiä. Sivu on pidettävä näkyvissä tallennuksen ajan. Tiedostojen jakoa tukevassa selaimessa voi valmistella MP4:n ja avata puhelimen jakovalikon erillisellä napautuksella. Jos Instagram näkyy valikossa, videon voi antaa sovellukselle siitä. Ladatun MP4:n voi myös lisätä Instagram-sovelluksessa.
