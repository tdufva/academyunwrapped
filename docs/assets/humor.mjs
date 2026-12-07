export const humorGroups = [
  {
    id: "findings", theme: "seminar",
    questions: ["emailMeetings", "paperIdeas", "commentQuestions", "wrongScreen", "reviewSurprises",
      "finalFiles", "reopened", "pdfMinutes", "lastSlide", "reviewerTwo"],
  },
  {
    id: "digital", theme: "tech",
    questions: ["wordFrustrations", "oneDriveLosses", "teamsMissing", "verifiedSignIns", "muted", "updates"],
  },
];

export const humorChoices = [1, 2, 3];
export const humorQuestions = humorGroups.flatMap(group => group.questions);

export function humorAnswer(work, question) {
  const choice = work.humor?.[question];
  return humorChoices.includes(choice) ? choice : undefined;
}

export const humorStrings = {
  "humor-findings": ["Akateemisen arjen sivulöydökset", "Bifynd från den akademiska vardagen", "Findings from the academic everyday"],
  "humor-findings-joke": ["Aineisto kerättiin käytävillä ja kahvitauoilla.", "Materialet samlades in i korridorer och under fikapauser.", "Data collected in corridors and over coffee."],
  "humor-digital": ["Digiarjen klassikot", "Den digitala vardagens klassiker", "Digital work-life classics"],
  "humor-digital-joke": ["IT-tuki pyysi käynnistämään vuoden uudelleen.", "IT-supporten bad dig starta om året.", "IT asked you to try restarting the year."],

  "humor-emailMeetings": ["Olisiko kokous voinut olla sähköposti?", "Kunde mötet ha varit ett mejl?", "Could that meeting have been an email?"],
  "humor-emailMeetings-card": ["Kokous vai sähköposti", "Möte eller mejl", "Meeting or email"],
  "humor-emailMeetings-1": ["Kokous kannatti", "Mötet var värt det", "Worth a meeting"],
  "humor-emailMeetings-2": ["Viesti olisi riittänyt", "Ett mejl hade räckt", "An email would do"],
  "humor-emailMeetings-3": ["Olisipa ollut edes viesti", "Om det ändå varit ett mejl", "If only it had been an email"],

  "humor-paperIdeas": ["Mitä tapahtui, kun sanoit ”tästä saisi artikkelin”?", "Vad hände när du sa ”det här kan bli en artikel”?", "What happened after you said “there’s a paper in that”?"],
  "humor-paperIdeas-card": ["Tästä saisi artikkelin", "Det här kan bli en artikel", "There’s a paper in that"],
  "humor-paperIdeas-1": ["Idea jäi kahvipöytään", "Idén stannade vid fikabordet", "It stayed at the coffee table"],
  "humor-paperIdeas-2": ["Avasin jo tiedoston", "Jag öppnade redan en fil", "I opened a file"],
  "humor-paperIdeas-3": ["Sillä on jo työryhmä", "Den har redan en arbetsgrupp", "It already has a working group"],

  "humor-commentQuestions": ["Miten ”tämä on enemmän kommentti kuin kysymys” eteni?", "Hur gick det efter ”det här är mer en kommentar än en fråga”?", "What followed “this is more of a comment than a question”?"],
  "humor-commentQuestions-card": ["Enemmän kommentti", "Mer en kommentar", "More of a comment"],
  "humor-commentQuestions-1": ["Siitä tuli kysymys", "Det blev en fråga", "An actual question"],
  "humor-commentQuestions-2": ["Johdanto ja metodi", "Inledning och metod", "Introduction and methods"],
  "humor-commentQuestions-3": ["Oma keynote", "Ett eget huvudanförande", "A keynote of its own"],

  "humor-wrongScreen": ["Mitä näytönjaossa näkyi?", "Vad syntes när du delade skärmen?", "What showed up when you shared your screen?"],
  "humor-wrongScreen-card": ["Näytönjako", "Skärmdelning", "Screen sharing"],
  "humor-wrongScreen-1": ["Juuri oikea ikkuna", "Precis rätt fönster", "Exactly the right window"],
  "humor-wrongScreen-2": ["Hetki, väärä välilehti", "Vänta, fel flik", "Hang on, wrong tab"],
  "humor-wrongScreen-3": ["Koko digitaalinen elämä", "Hela mitt digitala liv", "My entire digital life"],

  "humor-reviewSurprises": ["Luulit olevasi valmis. Mitä kommenteissa odotti?", "Du trodde att du var klar. Vad väntade i kommentarerna?", "You thought you were done. What was waiting in the comments?"],
  "humor-reviewSurprises-card": ["Luulin olevani valmis", "Jag trodde jag var klar", "I thought I was done"],
  "humor-reviewSurprises-1": ["Yksi puuttuva pilkku", "Ett saknat kommatecken", "One missing comma"],
  "humor-reviewSurprises-2": ["Pieni uudelleenkirjoitus", "En liten omskrivning", "A small rewrite"],
  "humor-reviewSurprises-3": ["Kokonaan uusi projekti", "Ett helt nytt projekt", "An entirely new project"],

  "humor-finalFiles": ["Millä nimellä tallensit oikeasti viimeisen version?", "Vad hette den faktiskt sista versionen?", "What did you call the actual final version?"],
  "humor-finalFiles-card": ["Viimeisin versio", "Sista versionen", "The final version"],
  "humor-finalFiles-1": ["final", "final", "final"],
  "humor-finalFiles-2": ["final_uusi", "final_ny", "final_new"],
  "humor-finalFiles-3": ["final_FINAL_oikeasti", "final_FINAL_påriktigt", "final_FINAL_for_real"],

  "humor-reopened": ["Mitä kävi välilehdelle, jonka juuri suljit?", "Vad hände med fliken du precis stängde?", "What happened to the tab you just closed?"],
  "humor-reopened-card": ["Suljettu välilehti", "Den stängda fliken", "The closed tab"],
  "humor-reopened-1": ["Se sai levätä", "Den fick vila", "It got to rest"],
  "humor-reopened-2": ["Avasin sen heti uudelleen", "Jag öppnade den direkt igen", "I reopened it immediately"],
  "humor-reopened-3": ["Se ilmestyi uuteen ikkunaan", "Den dök upp i ett nytt fönster", "It came back in a new window"],

  "humor-pdfMinutes": ["Mistä kadonnut PDF lopulta löytyi?", "Var hittade du den försvunna PDF-filen till slut?", "Where did the missing PDF finally turn up?"],
  "humor-pdfMinutes-card": ["Kadonnut PDF", "Den försvunna PDF-filen", "The missing PDF"],
  "humor-pdfMinutes-1": ["Oikeasta kansiosta", "I rätt mapp", "In the right folder"],
  "humor-pdfMinutes-2": ["Se oli jo auki", "Den var redan öppen", "It was already open"],
  "humor-pdfMinutes-3": ["Siitä tuli arkistotutkimus", "Det blev arkivforskning", "It became archival research"],

  "humor-lastSlide": ["Mihin ”vielä yksi dia” päättyi?", "Hur slutade ”bara en bild till”?", "How did “just one more slide” end?"],
  "humor-lastSlide-card": ["Vielä yksi dia", "Bara en bild till", "Just one more slide"],
  "humor-lastSlide-1": ["Viimeiseen diaan", "Med sista bilden", "With the last slide"],
  "humor-lastSlide-2": ["Pieneen lisäkierrokseen", "Med en liten extrarunda", "With a little encore"],
  "humor-lastSlide-3": ["Jatko-osaan", "Med en uppföljare", "With a sequel"],

  "humor-reviewerTwo": ["Millä tuulella arvioija 2 oli?", "På vilket humör var granskare 2?", "What mood was Reviewer 2 in?"],
  "humor-reviewerTwo-card": ["Arvioija 2", "Granskare 2", "Reviewer 2"],
  "humor-reviewerTwo-1": ["Yllättävän lempeä", "Förvånansvärt vänlig", "Surprisingly kind"],
  "humor-reviewerTwo-2": ["Toivoi vielä yhtä viitettä", "Ville ha en referens till", "Wanted one more citation"],
  "humor-reviewerTwo-3": ["Ehdotti kokonaan uutta alaa", "Föreslog ett helt nytt forskningsfält", "Suggested a whole new field"],

  "humor-wordFrustrations": ["Miten yhteiselämä Wordin kanssa sujui?", "Hur fungerade samlivet med Word?", "How was your relationship with Word?"],
  "humor-wordFrustrations-card": ["Word ja hermot", "Word och tålamodet", "Word and my patience"],
  "humor-wordFrustrations-1": ["Rauhanomainen rinnakkaiselo", "Fredlig samexistens", "Peaceful coexistence"],
  "humor-wordFrustrations-2": ["Kuva muutti omilleen", "Bilden flyttade hemifrån", "The figure moved out"],
  "humor-wordFrustrations-3": ["Sivunumerot irtisanoutuivat", "Sidnumren sa upp sig", "The page numbers resigned"],

  "humor-oneDriveLosses": ["Minne OneDrive jemmasi tiedoston?", "Var gömde OneDrive filen?", "Where did OneDrive hide your file?"],
  "humor-oneDriveLosses-card": ["OneDrive ja tiedostot", "OneDrive och filerna", "OneDrive and the files"],
  "humor-oneDriveLosses-1": ["Se pysyi tallessa", "Filen låg kvar", "It stayed put"],
  "humor-oneDriveLosses-2": ["Ihan toiseen kansioon", "I en helt annan mapp", "A totally different folder"],
  "humor-oneDriveLosses-3": ["Pilvien tuolle puolen", "Någonstans bortom molnen", "Somewhere beyond the cloud"],

  "humor-teamsMissing": ["Mitkä olivat Teams-kanavan viimeiset tunnetut liikkeet?", "Var sågs Teams-kanalen senast?", "Where was the Teams channel last seen?"],
  "humor-teamsMissing-card": ["Teams-kanava", "Teams-kanalen", "The Teams channel"],
  "humor-teamsMissing-1": ["Omalla paikallaan", "På sin vanliga plats", "Right where it belonged"],
  "humor-teamsMissing-2": ["Väärän tiimin alla", "Under fel team", "Under the wrong team"],
  "humor-teamsMissing-3": ["Siitä tuli katoamistapaus", "Det blev ett försvinnande", "It went officially missing"],

  "humor-verifiedSignIns": ["Miten kirjautumisen lisävahvistukset kohtelivat sinua?", "Hur gick det med de extra inloggningskontrollerna?", "How did the extra sign-in checks go?"],
  "humor-verifiedSignIns-card": ["Kirjautumisen lisävahvistukset", "Extra inloggningskontroller", "Extra sign-in checks"],
  "humor-verifiedSignIns-1": ["Minut tunnistettiin", "Jag blev igenkänd", "It recognized me"],
  "humor-verifiedSignIns-2": ["Puhelin sai töitä", "Telefonen fick jobba", "My phone got a workout"],
  "humor-verifiedSignIns-3": ["Vahvistin myös vahvistuksen", "Jag bekräftade bekräftelsen", "I verified the verification"],

  "humor-muted": ["Miten mikrofoni käyttäytyi etäkokouksessa?", "Hur betedde sig mikrofonen under distansmötet?", "How did your microphone behave on calls?"],
  "humor-muted-card": ["Olet mykistetty", "Din mikrofon är av", "You’re on mute"],
  "humor-muted-1": ["Tiesin, milloin kuului", "Jag visste när jag hördes", "I knew when I was audible"],
  "humor-muted-2": ["Puhe alkoi kahdesti", "Anförandet började om", "I gave the opening twice"],
  "humor-muted-3": ["Hiljainen keynote", "Ett tyst huvudanförande", "A silent keynote"],

  "humor-updates": ["Milloin pakollinen päivitys ilmestyi?", "När dök den obligatoriska uppdateringen upp?", "When did the mandatory update appear?"],
  "humor-updates-card": ["Pakollinen päivitys", "Obligatorisk uppdatering", "Mandatory update"],
  "humor-updates-1": ["Sopivassa välissä", "När det passade", "At a convenient time"],
  "humor-updates-2": ["Juuri ennen opetusta", "Precis före undervisningen", "Right before class"],
  "humor-updates-3": ["Kesken näytönjaon", "Mitt under skärmdelningen", "Midway through screen sharing"],
};
