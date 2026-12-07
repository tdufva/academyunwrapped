import { formatNumber, languages, t } from "./i18n.mjs?v=16";
import { humorAnswer, humorGroups } from "./humor.mjs?v=15";
import { dealLanguages, seededRandom, shuffle, totalsFor, workLevel, workSummary } from "./model.mjs?v=10";

const copy = {
  cover: ["Akateeminen vuoteni", "Mitt akademiska år", "My academic year"],
  output: ["Kirjoitit sen.", "Du skrev det.", "You wrote it."],
  outputAside: ["Ja oi, montako litraa hikeä, kahvia ja vertaisarvioitua epätoivoa tähän meni?", "Och åh, hur många liter svett, kaffe och sakkunniggranskad förtvivlan gick det åt?", "And oh, how many litres of sweat, coffee and peer-reviewed despair went into this?"],
  outputList: ["Nostot julkaisuista", "Publikationer i fokus", "Publication highlights"],
  publication: ["julkaisua", "publikationer", "publications"],
  art: ["taiteellista tuotosta", "konstnärliga arbeten", "artistic outputs"],
  talks: ["Annoit mikrofonin palaa.", "Du tog mikrofonen.", "You took the mic."],
  talksList: ["Nostot esiintymisistä", "Framträdanden i fokus", "Appearance highlights"],
  conference: ["konferenssi- ja seminaarimerkintää", "konferens- och seminarieposter", "conference and seminar records"],
  talk: ["muuta puheenvuoroa", "övriga framträdanden", "other appearances"],
  other: ["Vielä tämäkin.", "Och allt detta också.", "And somehow, this too."],
  otherCount: ["muuta merkintää", "övriga poster", "other records"],
  teaching: ["Luokkahuoneessa", "I klassrummet", "In the classroom"],
  supervision: ["Vielä yksi luonnos", "Ett utkast till", "One more draft"],
  courses: ["opetettua kurssia", "undervisade kurser", "courses taught"],
  teachingHours: ["opetusta, arvio", "undervisning, uppskattning", "of teaching, estimated"],
  backstage: ["Akateemiset kulissit", "Bakom akademins kulisser", "Behind the academic scenes"],
  writingHours: ["tutkimustekstien työstämistä, arvio", "med forskningstexter, uppskattning", "of research writing, estimated"],
  prepHours: ["opetuksen valmistelua, arvio", "undervisningsförberedelser, uppskattning", "of teaching prep, estimated"],
  prepAverage: ["valmistelua per opetustunti", "förberedelse per undervisningstimme", "of prep per teaching hour"],
  masters: ["maisterin opinnäytettä", "magisterarbeten", "master’s theses"],
  doctoral: ["tohtoriopiskelijaa", "doktorander", "doctoral researchers"],
  service: ["Kalenteri vei voiton.", "Kalendern vann.", "The calendar won."],
  meetingMood: ["Sillä välin kalenterissa", "Under tiden i kalendern", "Meanwhile, in the calendar"],
  meetings: ["kokouksia, arvio", "möten, uppskattning", "of meetings, estimated"],
  meetingStats: ["Olisiko riittänyt viesti?", "Hade ett mejl räckt?", "Could it have been an email?"],
  meetingCount: ["kokousta", "möten", "meetings"],
  meetingAverage: ["keskimäärin per kokous", "i genomsnitt per möte", "on average per meeting"],
  emailMeetings: ["kokousta, joihin olisi riittänyt viesti", "möten som kunde ha varit mejl", "meetings that could have been emails"],
  boardMeetings: ["yhdistyksen hallituksen kokousta", "styrelsemöten i föreningar", "association board meetings"],
  reviews: ["vertaisarviota", "sakkunniggranskningar", "peer reviews"],
  email: ["sähköpostia, arvio", "e-post, uppskattning", "of email, estimated"],
  admin: ["Lomake poiki lomakkeen.", "En blankett födde en blankett.", "The form spawned a form."],
  adminMood: ["Hallinnon syövereissä", "I administrationens djup", "Deep in the admin"],
  adminTotal: ["hallintotyötä, arvio", "administration, uppskattning", "of admin, estimated"],
  adminDay: ["hallintoa per työpäivä", "administration per arbetsdag", "of admin per workday"],
  forms: ["täytettyä lomaketta", "ifyllda blanketter", "forms completed"],
  funding: ["Hakemus lähetetty.", "Ansökan inskickad.", "Proposal submitted."],
  proposals: ["lähetettyä rahoitushakemusta", "inskickade finansieringsansökningar", "funding proposals submitted"],
  proposalHours: ["keskimäärin per hakemus", "i genomsnitt per ansökan", "on average per proposal"],
  proposalTotal: ["hakemuksiin yhteensä", "totalt på ansökningar", "spent on proposals"],
  reading: ["Lukupino elää.", "Läshögen lever.", "The reading pile lives."],
  read: ["loppuun luettua artikkelia", "färdiglästa artiklar", "papers read to the end"],
  skimmed: ["puoliksi selattua artikkelia", "halvvägs skummade artiklar", "papers skimmed halfway"],
  coffee: ["Kofeiinia ja vertaisarviointia", "Koffein och sakkunniggranskning", "Caffeine and peer review"],
  coffeeTotal: ["kahvikuppia, arvio", "koppar kaffe, uppskattning", "cups of coffee, estimated"],
  coffeeDay: ["kuppia per työpäivä", "koppar per arbetsdag", "cups per workday"],
  officeDays: ["työpäivää lomien jälkeen", "arbetsdagar efter ledighet", "workdays after leave"],
  files: ["final_FINAL_oikeasti", "final_FINAL_påriktigt", "final_FINAL_for_real"],
  finalFiles: ["”final”-nimistä tiedostoa", "filer döpta till ”final”", "files named “final”"],
  reopened: ["uudelleen avattua välilehteä", "flikar öppnade på nytt", "tabs reopened"],
  pdfTotal: ["PDF-jahtia, arvio", "PDF-jakt, uppskattning", "hunting for PDFs, estimated"],
  seminar: ["Enemmän kommentti.", "Mer en kommentar.", "More of a comment."],
  commentQuestions: ["”enemmän kommentti” -puheenvuoroa", "”mer en kommentar”-inlägg", "comments disguised as questions"],
  wrongScreen: ["kertaa jaoit väärän ikkunan", "gånger delades fel fönster", "times you shared the wrong window"],
  ideas: ["Tästä saisi artikkelin.", "Det här kunde bli en artikel.", "There’s a paper in that."],
  paperIdeas: ["”tästä saisi artikkelin” -hetkeä", "”det här kunde bli en artikel”-ögonblick", "“there’s a paper in that” moments"],
  reviewSurprises: ["”luulin olevani valmis” -hetkeä", "”jag trodde jag var klar”-ögonblick", "“I thought I was done” moments"],
  tech: ["Digiarjen klassikot", "Den digitala vardagens klassiker", "Digital work-life classics"],
  wordFrustrations: ["hermostumista Wordiin", "gånger Word gick dig på nerverna", "times Word got on your nerves"],
  oneDriveLosses: ["kertaa OneDrive hukkasi tiedoston", "gånger OneDrive tappade bort en fil", "times OneDrive lost a file"],
  teamsMissing: ["kadonnutta Teams-kanavaa", "försvunna Teams-kanaler", "missing Teams channels"],
  verifiedSignIns: ["uudelleenkirjautumista lisävahvistuksella", "nya inloggningar med extra verifiering", "repeat sign-ins with extra verification"],
  days: ["Kalenterin välissä", "Mellan kalenderbladen", "Between calendar pages"],
  leave: ["lomaviikkoa", "semesterveckor", "weeks of leave"],
  emailDay: ["sähköpostia per työpäivä", "e-post per arbetsdag", "of email per workday"],
  comparison: ["Rinnakkaistodellisuudessa", "I ett parallellt universum", "In a parallel universe"],
  meetsBasis: ["Kokouksiin käytetty aika", "Tid lagd på möten", "Time spent in meetings"],
  emailBasis: ["Sähköpostiarvio", "Uppskattad e-posttid", "Estimated email time"],
  proposalsBasis: ["Hakemuksiin käytetty aika", "Tid lagd på ansökningar", "Time spent on proposals"],
  teachingBasis: ["Opetukseen käytetty aika", "Tid lagd på undervisning", "Time spent teaching"],
  prepBasis: ["Opetuksen valmisteluaika", "Tid lagd på undervisningsförberedelser", "Time spent preparing to teach"],
  writingBasis: ["Tutkimustekstien työstöaika", "Tid lagd på forskningstexter", "Time spent on research writing"],
  adminBasis: ["Hallintotyön aika-arvio", "Uppskattad administrationstid", "Estimated admin time"],
  pdfBasis: ["PDF-jahtiin kulunut aika, arvio", "Uppskattad tid för PDF-jakt", "Estimated time hunting for PDFs"],
  walk: ["kävelyä", "promenad", "of walking"],
  walkAssumption: ["Oletus 4,5 km tunnissa", "Antagande: 4,5 km i timmen", "Assumption: 4.5 km per hour"],
  knit: ["neulottua villapaitaa", "stickade ylletröjor", "knitted sweaters"],
  knitAssumption: ["Oletus 40 tuntia per villapaita", "Antagande: 40 timmar per tröja", "Assumption: 40 hours per sweater"],
  ceiling: ["Sikstuksen kappelin katosta", "av Sixtinska kapellets tak", "of the Sistine Chapel ceiling"],
  ceilingAssumption: ["Kuvitteellinen urakka: 10 000 tuntia", "Tänkt arbetsinsats: 10 000 timmar", "Imaginary project: 10,000 hours"],
  films: ["90 minuutin elokuvaa", "90-minutersfilmer", "90-minute films"],
  filmsAssumption: ["Oletus 1,5 tuntia per elokuva", "Antagande: 1,5 timmar per film", "Assumption: 1.5 hours per film"],
  buns: ["pellillistä korvapuusteja", "plåtar med kanelbullar", "trays of cinnamon buns"],
  bunsAssumption: ["Oletus 45 minuuttia pellilliseen", "Antagande: 45 minuter per plåt", "Assumption: 45 minutes per tray"],
  puzzles: ["tuhannen palan palapeliä", "pussel med 1 000 bitar", "1,000-piece puzzles"],
  puzzlesAssumption: ["Oletus 6 tuntia per palapeli", "Antagande: 6 timmar per pussel", "Assumption: 6 hours per puzzle"],
  museums: ["museokäyntiä", "museibesök", "museum visits"],
  museumsAssumption: ["Oletus 2,5 tuntia museokäyntiin", "Antagande: 2,5 timmar per museibesök", "Assumption: 2.5 hours per museum visit"],
  seedlings: ["istutettua tainta", "planterade plantor", "seedlings planted"],
  seedlingsAssumption: ["Oletus 8 minuuttia taimen istuttamiseen", "Antagande: 8 minuter per planta", "Assumption: 8 minutes per seedling"],
  songs: ["kuunneltua kappaletta", "låtar du hann lyssna på", "songs listened to"],
  songsAssumption: ["Oletus 4 minuuttia per kappale", "Antagande: 4 minuter per låt", "Assumption: 4 minutes per song"],
};

const singularCounts = {
  publication: ["julkaisu", "publikation", "publication"],
  art: ["taiteellinen tuotos", "konstnärligt arbete", "artistic output"],
  wordFrustrations: ["hermostuminen Wordiin", "gång Word gick dig på nerverna", "time Word got on your nerves"],
  oneDriveLosses: ["kerta, jolloin OneDrive hukkasi tiedoston", "gång OneDrive tappade bort en fil", "time OneDrive lost a file"],
  teamsMissing: ["kadonnut Teams-kanava", "försvunnen Teams-kanal", "missing Teams channel"],
  verifiedSignIns: ["uudelleenkirjautuminen lisävahvistuksella", "ny inloggning med extra verifiering", "repeat sign-in with extra verification"],
};

const jokes = {
  cover: [
    ["Hyväksytty pienin korjauksin.", "Godkänd med små ändringar.", "Accepted with minor revisions."],
    ["Julkaisulupa myönnetty. Vielä yksi viite.", "Godkänd för publicering. Bara en referens till.", "Cleared for publication. Just one more citation."],
  ],
  output: [
    ["Lähdeluettelo selvisi vertaisarvioinnista.", "Referenslistan överlevde granskningen.", "The reference list survived peer review."],
    ["Arvioija 2 kaipaa vielä viitettä. Omaan artikkeliinsa.", "Granskare 2 önskar en referens till. Till sin egen artikel.", "Reviewer 2 wants one more citation. To their own paper."],
  ],
  outputList: [
    ["”Aivan lyhyt johdanto”, sanoi 38. viite.", "”En kort inledning”, sa referens nummer 38.", "“A brief introduction,” said reference 38."],
    ["Lisämateriaali alkoi viattomasti yhdestä taulukosta.", "Extramaterialet började oskyldigt med en tabell.", "The supplement started innocently enough with one table."],
  ],
  talks: [
    ["”Kuuluuko ääni?” lasketaan alkusoitoksi.", "”Hörs jag?” räknas som öppningsreplik.", "“Can everyone hear me?” counts as the opening act."],
    ["”Vielä yksi dia”, sanoi dia 64.", "”En bild till”, sa bild 64.", "“One last slide,” said slide 64."],
  ],
  talksList: [
    ["Esitys kesti 20 minuuttia. Adapteria etsittiin 25.", "Föredraget tog 20 minuter. Adapterjakten tog 25.", "The talk took 20 minutes. The adapter hunt took 25."],
    ["”Otan vain yhden kysymyksen”, sanoi ajanottaja.", "”Vi tar bara en fråga”, sa tidtagaren.", "“Just one question,” said the timekeeper."],
  ],
  other: [
    ["Laatikko ”muut tehtävät” osoittautui aika tilavaksi.", "Rutan ”övriga uppgifter” var överraskande rymlig.", "The box marked “other duties” was surprisingly roomy."],
    ["Työnkuvaan lisättiin yksi pieni alaviite. Kolme sivua.", "Arbetsbeskrivningen fick en liten fotnot. Tre sidor.", "The job description gained a tiny footnote. Three pages."],
  ],
  teaching: [
    ["Arviointikriteerit oli luettu. Palautteen jälkeen.", "Bedömningskriterierna lästes. Efter responsen.", "The rubric was read. After the feedback."],
    ["”Näkyykö tämä tentissä?” kysyi fiksuin kuulija.", "”Kommer det här på tentan?” frågade den skarpaste lyssnaren.", "“Will this be on the exam?” asked the sharpest listener."],
  ],
  teachingEstimate: [
    ["Tavallinen opetusviikko tunnetaan lähinnä teoreettisena mallina.", "En vanlig undervisningsvecka är mest en teoretisk modell.", "A typical teaching week is largely a theoretical model."],
    ["Kalenteri antoi aineiston. Muisti teki vertaisarvioinnin.", "Kalendern gav underlaget. Minnet stod för granskningen.", "The calendar provided the data. Memory did the peer review."],
  ],
  backstage: [
    ["Kirjoitit kappaleen. Siirsit pilkun. Palautit pilkun.", "Du skrev ett stycke. Flyttade kommat. Flyttade tillbaka det.", "You wrote a paragraph. Moved a comma. Moved it back."],
    ["Ensimmäinen luonnos oli valmis. Sitten syntyi uusi tiedosto.", "Det första utkastet blev klart. Sedan fick det en ny fil.", "The first draft was done. Then it got a new file."],
  ],
  backstageEstimate: [
    ["Aineistona muisti, kalenteri ja kaksi puolikasta kahvia.", "Underlaget var minnet, kalendern och två halva kaffekoppar.", "Data sources included memory, the calendar and two half-finished coffees."],
    ["Virhemarginaali on yksi ”korjaan vain tämän lauseen” -iltapäivä.", "Felmarginalen är en eftermiddag med ”jag fixar bara den här meningen”.", "The margin of error is one “I’ll just fix this sentence” afternoon."],
  ],
  service: [
    ["Seuraava kokous päättää, tarvitaanko tästä kokous.", "Nästa möte avgör om frågan behöver ett möte.", "The next meeting will decide whether this needs a meeting."],
    ["Päätettiin palata asiaan. Asia ei ilahtunut.", "Vi beslöt att återkomma. Frågan blev inte glad.", "We agreed to revisit the matter. The matter was unimpressed."],
  ],
  serviceEstimate: [
    ["Tarkkuus on plus miinus yksi ”tämä vie vain viisi minuuttia”.", "Noggrannheten är plus minus ett ”det tar bara fem minuter”.", "Accurate to plus or minus one “this will only take five minutes.”"],
    ["Muisti pyysi siirtämään arvion seuraavaan kokoukseen.", "Minnet bad att få flytta uppskattningen till nästa möte.", "Memory asked to defer the estimate to the next meeting."],
  ],
  meetingStats: [
    ["Pöytäkirjaan kirjattiin, että pidetään tämä lyhyenä.", "Protokollet säger att vi håller det kort.", "The minutes record that we agreed to keep it brief."],
    ["Asialista oli lyhyt. Kohta ”muut asiat” voitti.", "Dagordningen var kort. ”Övriga frågor” vann.", "The agenda was short. “Any other business” won."],
  ],
  admin: [
    ["Liitteen liite toimitettiin alkuperäisenä liitteenä.", "Bilagans bilaga lämnades in som originalbilaga.", "The attachment’s attachment was filed as the original attachment."],
    ["Portaali muisti istunnon. Tallennukset jäivät historiaan.", "Portalen mindes sessionen. Det sparade blev historia.", "The portal remembered the session. The draft became history."],
  ],
  funding: [
    ["Budjetti pyöristettiin. Deadline ei pyöristynyt.", "Budgeten avrundades. Deadline var desto skarpare.", "The budget was rounded. The deadline was sharp."],
    ["Viimeiselle välilyönnille anottiin lisäaikaa.", "Det sista mellanslaget ansökte om förlängning.", "The last space applied for an extension."],
  ],
  reading: [
    ["Tiivistelmän mukaan palaat tähän huomenna.", "Enligt abstraktet återkommer du till det här i morgon.", "The abstract says you’ll get back to this tomorrow."],
    ["PDF:n avaaminen oli lupaava ensimmäinen askel.", "Att öppna PDF-filen var ett lovande första steg.", "Opening the PDF was a promising first step."],
  ],
  coffee: [
    ["Kahvikone voisi jo saada yhteiskirjoittajuuden.", "Kaffemaskinen förtjänar snart ett medförfattarskap.", "The coffee machine is getting close to co-author status."],
    ["Kahvi kuului menetelmiin. Kiitoksiin pääsi kuppi.", "Kaffet stod i metoden. Koppen hamnade i tackordet.", "Coffee made the methods section. The mug got acknowledged."],
  ],
  files: [
    ["Liite ”final” lähetettiin tutkimatta liitettä ”final 2”.", "Bilagan ”final” skickades innan någon öppnade ”final 2”.", "The “final” attachment went out before anyone opened “final 2”."],
    ["Löysit PDF:n. Se oli auki välilehdessä 47.", "Du hittade PDF-filen. Den var öppen i flik 47.", "You found the PDF. It was open in tab 47."],
  ],
  seminar: [
    ["Kysymys sisälsi johdannon, metodin ja kaksi jatkokysymystä.", "Frågan hade en inledning, en metod och två följdfrågor.", "The question had an introduction, a methods section and two follow-ups."],
    ["Näytönjaossa saatiin vierailijaksi oma postilaatikko.", "Inkorgen gjorde ett oväntat gästspel i skärmdelningen.", "Your inbox made an unplanned guest appearance during screen sharing."],
  ],
  ideas: [
    ["Siitä tuli artikkeli. Tai ainakin tiedosto nimeltä article.docx.", "Det blev en artikel. Eller åtminstone en fil som hette article.docx.", "It became a paper. Or at least a file called paper.docx."],
    ["’Pienet korjaukset’ muuttui artikkelin työnimeksi.", "”Små ändringar” blev artikelns arbetsnamn.", "“Minor revisions” became the paper’s working title."],
  ],
  tech: [
    ["Word siirsi kuvan sivulle 8. Se oli sivun 2 kuva.", "Word flyttade bilden till sidan 8. Den hörde till sidan 2.", "Word moved the figure to page 8. It belonged on page 2."],
    ["Vahvista, että olet sinä. Sitten vahvista, että vahvistit.", "Bekräfta att det är du. Bekräfta sedan din bekräftelse.", "Verify that it’s you. Then verify that you verified."],
    ["Jaettu tiedosto oli yhteisesti hukassa.", "Alla hjälptes åt att tappa bort den delade filen.", "The whole team worked together to lose the shared file."],
  ],
  days: [
    ["Automaattivastaaja sai oman rauhoitetun tutkimusjakson.", "Autosvaret fick en egen ostörd forskningsperiod.", "The out-of-office reply got its own research leave."],
    ["Poissaoloviesti ehti julkaista ennen käsikirjoitusta.", "Frånvaromeddelandet hann publiceras före manuset.", "The out-of-office reply got published before the manuscript."],
  ],
  walk: [["Kävelyn asialistalla vuorottelivat vasen ja oikea.", "Vänster och höger turades om på promenadens dagordning.", "Left and right took turns on the agenda."]],
  knit: [["Villapaidassa oli purkamisvaraa. Käsikirjoituksessa myös.", "Tröjan gick att repa upp. Detsamma gällde manuset.", "The sweater could be unravelled. So could the manuscript."]],
  ceiling: [["Arvioija 2 suosittelee vielä yhtä pilveä.", "Granskare 2 föreslår ett moln till.", "Reviewer 2 recommends one more cloud."]],
  films: [["Kokouksen jälkitekstit olivat pöytäkirja.", "Mötets eftertexter var protokollet.", "Meeting minutes are the academic version of end credits."]],
  buns: [["Pullat kohosivat. Hyväksymisprosentti sai odottaa.", "Bullarna jäste. Acceptansgraden fick vänta.", "The buns rose. The acceptance rate could wait."]],
  puzzles: [["Yksi pala puuttui. Vertaisarvioija ehti mainita sen.", "En bit saknades. Granskaren hann påpeka det.", "One piece was missing. The reviewer spotted it."]],
  museums: [["Museon diat olivat valmiiksi seinillä.", "Museets bilder satt redan på väggarna.", "The museum’s slides were already on the walls."]],
  seedlings: [["Kastelukannu toimi taimien päärahoittajana.", "Vattenkannan var plantornas huvudfinansiär.", "The watering can was the seedlings’ principal funder."]],
  songs: [["”Kuuluuko ääni?” sai vihdoin oman soittolistan.", "”Hörs jag?” fick äntligen en egen spellista.", "“Can everyone hear me?” finally got its own playlist."]],
  supervision: [
    ["Kommentti ”lyhennä” kasvoi omaksi kappaleekseen.", "Kommentaren ”korta ner” blev ett eget stycke.", "The comment “make this shorter” became a paragraph of its own."],
    ["Tiedosto final_ihan_oikeasti odottaa vielä kommentteja.", "Filen final_påriktigt väntar fortfarande på kommentarer.", "The file final_for_real is still awaiting comments."],
  ],
  teachAlways: [["Projektori pyysi merkitsemään sinut lähiomaiseksi.", "Projektorn ville ange dig som närmast anhörig.", "The projector listed you as its emergency contact."]],
  meetHome: [["Kokousten vähentämisestä keskustellaan seuraavassa kokouksessa.", "Nästa möte handlar om att minska antalet möten.", "The next meeting will cover how to cut down on meetings."]],
  adminSystem: [["Vastaväittäjä pyysi täyttämään uuden lomakkeen.", "Opponenten bad mig fylla i en ny blankett.", "The examiner asked me to fill out another form."]],
};

function word(key, language, count) {
  const translation = count === 1 ? singularCounts[key] ?? copy[key] : copy[key];
  return translation[languages.indexOf(language)];
}

function setupCards(records, work, period, seed) {
  const counts = totalsFor(records);
  const { coffeeTotal, emailHours, officeDays, proposalTotal, adminHours, pdfHours, meetingMinutes, prepMinutes, periodHours } = workSummary(period, work);
  const { teachingHours, writingHours, prepHours, meetings } = periodHours;
  const teachingEstimate = work.teachingHoursPerWeek != null;
  const preparationEstimate = work.prepHoursPerWeek != null;
  const writingEstimate = work.writingHoursPerWeek != null;
  const meetingEstimate = work.meetingHoursPerWeek != null;
  const teachingLevel = workLevel(work, "teachingLevel");
  const supervisionLevel = workLevel(work, "supervisionLevel");
  const meetingLevel = workLevel(work, "meetingLevel");
  const adminLevel = workLevel(work, "adminLevel");
  const legacyHumor = question => humorAnswer(work, question) ? null : work[question];
  const legacyPdfHours = humorAnswer(work, "pdfMinutes") ? null : pdfHours;
  const sortedPublications = records.filter(record => record.category === "publication")
    .sort((a, b) => Number(b.kind === "article" || /artikkeli|article/i.test(b.type ?? "")) -
      Number(a.kind === "article" || /artikkeli|article/i.test(a.type ?? "")));
  const appearances = [
    ...records.filter(record => record.category === "talk"),
    ...records.filter(record => record.category === "conference"),
  ];
  const cards = [{ id: "cover", theme: "cover", heading: "cover", style: "cover" }];
  const addStats = (id, metrics) => {
    const available = metrics.filter(([, value]) => value != null);
    if (available.length) cards.push({ id, heading: id, theme: id, metrics: available, style: "stats" });
  };
  const addPicks = (id, picks) => {
    if (picks.length) cards.push({ id, heading: id, theme: id, entries: picks.slice(0, 2), style: "picks" });
  };
  const addLevel = (id, level, heading = id) => {
    cards.push({ id, heading, theme: id, level, style: "level" });
  };
  addStats("output", [
    ["publication", counts.publication || null], ["art", counts.art || null],
  ]);
  addPicks("outputList", sortedPublications);
  addStats("talks", [
    ["conference", counts.conference || null], ["talk", counts.talk || null],
  ]);
  addPicks("talksList", appearances);
  addStats("other", [["otherCount", counts.other || null]]);
  const legacyTeaching = [["courses", work.courses], ["teachingHours", teachingHours, "h", teachingEstimate]];
  const legacySupervision = [["masters", work.masters], ["doctoral", work.doctoral]];
  if (teachingLevel) addLevel("teaching", teachingLevel);
  else addStats("teaching", [...legacyTeaching, ...(supervisionLevel ? [] : legacySupervision)]);
  if (supervisionLevel) addLevel("supervision", supervisionLevel);
  else if (teachingLevel) addStats("supervision", legacySupervision);

  addStats("backstage", [
    ["writingHours", writingHours, "h", writingEstimate], ["prepHours", teachingLevel ? null : prepHours, "h", preparationEstimate],
    ["prepAverage", teachingLevel ? null : prepMinutes, "min", teachingEstimate || preparationEstimate],
  ]);
  if (meetingLevel) addLevel("service", meetingLevel, "meetingMood");
  else {
    addStats("service", [
      ["meetings", meetings, "h", meetingEstimate], ["boardMeetings", work.boardMeetings],
      ["reviews", work.reviews], ["email", adminLevel ? null : emailHours, "h"],
    ]);
    addStats("meetingStats", [
      ["meetingCount", work.meetingCount], ["meetingAverage", meetingMinutes, "min", meetingEstimate], ["emailMeetings", legacyHumor("emailMeetings")],
    ]);
  }
  if (adminLevel) addLevel("admin", adminLevel, "adminMood");
  else {
    addStats("admin", [
      ["adminTotal", adminHours, "h"], ["forms", work.forms], ["adminDay", work.adminMinutes, "min"],
    ]);
  }
  addStats("funding", [
    ["proposals", work.proposals], ["proposalTotal", proposalTotal, "h"], ["proposalHours", work.proposalHours, "h"],
  ]);
  addStats("reading", [
    ["read", work.read], ["skimmed", work.skimmed],
  ]);
  addStats("coffee", [
    ["coffeeTotal", coffeeTotal], ["coffeeDay", work.coffee], ["officeDays", work.coffee != null ? officeDays : null],
  ]);
  if (!adminLevel) addStats("files", [
    ["finalFiles", legacyHumor("finalFiles")], ["reopened", legacyHumor("reopened")], ["pdfTotal", legacyPdfHours, "h"],
  ]);
  addStats("seminar", [
    ["commentQuestions", legacyHumor("commentQuestions")], ["wrongScreen", legacyHumor("wrongScreen")],
  ]);
  addStats("ideas", [
    ["paperIdeas", legacyHumor("paperIdeas")], ["reviewSurprises", legacyHumor("reviewSurprises")],
  ]);
  if (!adminLevel) addStats("tech", [
    ["wordFrustrations", legacyHumor("wordFrustrations")],
    ["oneDriveLosses", humorAnswer(work, "oneDriveFrequency") ? null : legacyHumor("oneDriveLosses")],
    ["teamsMissing", legacyHumor("teamsMissing")], ["verifiedSignIns", legacyHumor("verifiedSignIns")],
  ]);
  const legacyEmail = adminLevel ? null : work.emailMinutes;
  if (work.vacation || legacyEmail != null) {
    addStats("days", [
      ["officeDays", officeDays], ["leave", work.vacation ? work.weeks : null], ["emailDay", legacyEmail, "min"],
    ]);
  }

  const bases = [
    ["meetsBasis", meetingLevel ? null : meetings, meetingEstimate], ["emailBasis", adminLevel ? null : emailHours],
    ["proposalsBasis", proposalTotal], ["teachingBasis", teachingLevel ? null : teachingHours, teachingEstimate],
    ["prepBasis", teachingLevel ? null : prepHours, preparationEstimate], ["writingBasis", writingHours, writingEstimate],
    ["adminBasis", adminLevel ? null : adminHours], ["pdfBasis", adminLevel ? null : legacyPdfHours],
  ].filter(([, hours]) => hours > 0);
  if (bases.length) {
    const random = seededRandom(seed ^ 0xB34A16);
    const regular = [["walk", 4.5, "km"], ["knit", 1 / 40, ""], ["ceiling", 100 / 10000, "%"]];
    const rotating = [
      ["films", 60 / 90, ""], ["buns", 60 / 45, ""], ["puzzles", 1 / 6, ""],
      ["museums", 1 / 2.5, ""], ["seedlings", 60 / 8, ""], ["songs", 60 / 4, ""],
    ];
    const comparisons = [...regular, ...shuffle(rotating, random).slice(0, 2)];
    const variants = shuffle(comparisons, random);
    const basisOrder = [bases[0], ...shuffle(bases.slice(1), random)];
    for (const [index, [kind, rate, unit]] of variants.entries()) {
      const [basis, hours, estimated] = basisOrder[index % basisOrder.length];
      cards.push({
        id: kind, heading: "comparison", style: "comparison", theme: kind, assumption: `${kind}Assumption`,
        metrics: [[kind, hours * rate, unit, estimated], [basis, hours, "h", estimated]],
      });
    }
  }
  const rowsPerCard = 4;
  for (const group of humorGroups) {
    const answers = group.questions.flatMap(question => {
      const choice = humorAnswer(work, question);
      return choice ? [[question, choice]] : [];
    });
    const total = Math.ceil(answers.length / rowsPerCard);
    for (let part = 1; part <= total; part++) {
      const heading = `humor-${group.id}`;
      cards.push({
        id: `${heading}-${part}`, heading, theme: group.theme, style: "humor", part, total,
        answers: answers.slice((part - 1) * rowsPerCard, part * rowsPerCard),
      });
    }
  }
  return cards;
}

export function yearCards({ year, name, records, work, period, enabledLanguages, seed }) {
  const raw = setupCards(records, work, period, seed);
  const order = dealLanguages(raw.length, enabledLanguages, seed);
  const randomJoke = seededRandom(seed ^ 0x778452);
  const chosenJokes = Object.fromEntries(Object.entries(jokes).map(([id, options]) =>
    [id, options[Math.floor(randomJoke() * options.length)]]));
  return raw.map((card, index) => {
    const language = order[index];
    const humor = card.style === "humor";
    const heading = humor ? t(language, card.heading) : word(card.heading, language);
    let label = heading;
    if (card.style === "comparison") label = word(card.id, language);
    if (humor && card.total > 1) label = `${heading} · ${card.part}/${card.total}`;
    const estimateJoke = card.metrics?.some(([, , , estimated]) => estimated) && chosenJokes[`${card.id}Estimate`];
    const joke = chosenJokes[card.level] ?? (estimateJoke || chosenJokes[card.id]);
    return {
      id: card.id, label,
      heading, theme: card.theme, style: card.style, language,
      byline: card.style === "cover" ? name : undefined,
      value: card.style === "cover" ? String(year) : card.level ? t(language, card.level) : undefined,
      entries: card.entries,
      aside: card.id === "output" ? word("outputAside", language) : undefined,
      kicker: humor ? t(language, `${card.heading}-joke`) : joke?.[languages.indexOf(language)],
      assumption: card.assumption && word(card.assumption, language),
      rows: humor ? card.answers.map(([question, choice]) => [
        t(language, `humor-${question}-${choice}`), t(language, `humor-${question}-card`),
      ]) : (card.metrics ?? []).map(([label, number, unit, estimated]) => {
        const digits = estimated && number >= 10 ? 0 : estimated && number >= 1 ? 1 : 2;
        const smallEstimate = estimated && number > 0 && number < .01;
        const rounded = formatNumber(smallEstimate ? .01 : number, language, digits);
        const prefix = smallEstimate ? "< " : estimated && number > 0 ? "≈ " : "";
        const value = unit ? `${prefix}${rounded} ${unit}` : `${prefix}${rounded}`;
        return [value, word(label, language, number)];
      }),
    };
  });
}
