# Academy Unwrapped

Tomi Slotte Dufvan akateeminen vuosikatsaus. Sovellus on staattinen ja julkaistaan GitHub Pagesissa `main`-haaran `docs/`-kansiosta. Lomaketiedot, omat lisäykset ja merkintöjen valinnat tallennetaan selaimeen vuosittain. Videot luodaan selaimessa.

## Käynnistys

Aja projektin juuresta `python3 -m http.server 4173 --directory docs` ja avaa http://localhost:4173.

## Tutkimusmerkinnät

`docs/data/aalto.json` sisältää vuodelle 2026 tarkistetut merkinnät. Tarkistimme [Aallon julkisen tutkimusprofiilin](https://research.aalto.fi/en/persons/tomi-slotte-dufva/) julkaisujen, taiteellisten tuotosten, aktiviteettien, median ja palkintojen listaukset 4.12.2026. Poiminta sisältää vuodelle 2026 päivätyt merkinnät. ECERin ohjelma, TAKUn tapahtumasivu ja opetus- ja kulttuuriministeriön julkaisu täydentävät poimintaa. Sovelluksessa voi lisätä puuttuvan merkinnän ja valita, mitkä merkinnät sisältyvät kortteihin.

Päivitä JSON-tiedosto, kun Aallon tietoihin tulee lisäyksiä tai uusi katsausvuosi vaihtuu. Jokaisella merkinnällä on pysyvä `id`, otsikko, lähde-URL, luokka ja lähteen tarkkuudella annettu päivämäärä (`YYYY`, `YYYY-MM` tai `YYYY-MM-DD`). Säädä vuoden `checked` ja `complete` tarkistuksen mukaan. Julkiseen JSON-tiedostoon kuuluvat vain jaettavaksi tarkoitetut tiedot.

## Työajan arvio ja video

Kuluvalle vuodelle lasketaan ma–pe-päivät vuoden alusta tähän päivään Suomen ajassa. Menneille vuosille käytetään koko kalenterivuotta. Lomaviikko vähentää viisi työpäivää. Sähköpostitunnit saadaan kertomalla minuutit työpäivässä jäljellä olevilla työpäivillä ja jakamalla 60:llä.

Tarinoita voi viedä yksitellen tai yhdessä 1080 × 1920 -videona. Sovellus käyttää MP4-vientiä, kun selain tarjoaa MP4-tallennuksen, ja muuten WebM-vientiä. Sivu on pidettävä näkyvissä tallennuksen ajan.
