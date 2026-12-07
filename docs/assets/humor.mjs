export const humorGroups = [
  {
    id: "findings", theme: "seminar",
    questions: ["paperIdeas", "commentQuestions", "finalFiles", "lastSlide", "reviewerTwo"],
  },
  {
    id: "digital", theme: "tech",
    questions: ["wordFrustrations", "oneDriveLosses", "verifiedSignIns"],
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
  "humor-findings-progress": ["Kenttämuistiinpanoja {count}/{total}", "Fältanteckningar {count}/{total}", "Field notes {count}/{total}"],
  "humor-findings-joke": ["Aineisto perustuu muistiin. Muisti on jäävi.", "Underlaget bygger på minnet. Minnet är jävigt.", "Data provided by memory. Memory has a conflict of interest."],
  "humor-digital": ["Digiarjen klassikot", "Den digitala vardagens klassiker", "Digital work-life classics"],
  "humor-digital-progress": ["Tukipyyntöjä {count}/{total}", "Supportärenden {count}/{total}", "Support tickets {count}/{total}"],
  "humor-digital-joke": ["IT sulki tukipyynnön. Ongelma jäi auki.", "IT stängde ärendet. Problemet är kvar.", "IT closed the ticket. The issue remains open."],

  "humor-paperIdeas": ["”Tästä saisi artikkelin.” Miten tilanne karkasi käsistä?", "”Det här kan bli en artikel.” Hur spårade det ur?", "“There’s a paper in that.” How did it get out of hand?"],
  "humor-paperIdeas-card": ["Tästä saisi artikkelin", "Det här kan bli en artikel", "There’s a paper in that"],
  "humor-paperIdeas-1": ["Idea jäi kahvipöytään vertaisarvioitavaksi.", "Idén blev kvar vid fikabordet för granskning.", "Left it at the coffee table for peer review."],
  "humor-paperIdeas-2": ["Avasin tiedoston. Tutkimus käynnissä.", "Jag öppnade en fil. Forskning pågår.", "Opened a file. Research underway."],
  "humor-paperIdeas-3": ["Työryhmä perusti jo alatyöryhmän.", "Arbetsgruppen har redan tillsatt en undergrupp.", "The working group formed a subgroup."],

  "humor-commentQuestions": ["Kun joku sanoi ”tämä on enemmän kommentti kuin kysymys”, mitä seurasi?", "När någon sa ”det här är mer en kommentar än en fråga”, vad följde?", "What followed “this is more of a comment than a question”?"],
  "humor-commentQuestions-card": ["Enemmän kommentti", "Mer en kommentar", "More of a comment"],
  "humor-commentQuestions-1": ["Yllättäen ihan oikea kysymys.", "Förvånande nog en riktig fråga.", "An actual question. Astonishing."],
  "humor-commentQuestions-2": ["Johdanto, metodi ja alustavat tulokset.", "Inledning, metod och preliminära resultat.", "Introduction, methods and preliminary findings."],
  "humor-commentQuestions-3": ["Keynote, johon kukaan ei ilmoittautunut.", "Ett huvudanförande som ingen anmält sig till.", "A keynote nobody signed up for."],

  "humor-finalFiles": ["Millä nimellä tallensit viimeisen version? Tiedät kyllä, sen viimeisen.", "Vad hette den sista versionen? Du vet, den allra sista.", "What did you call the final version? You know, the final one."],
  "humor-finalFiles-card": ["Viimeisin versio", "Sista versionen", "The final version"],
  "humor-finalFiles-1": ["final.docx (rohkea oletus)", "final.docx (djärvt antagande)", "final.docx (bold assumption)"],
  "humor-finalFiles-2": ["final_uusi.docx (tietenkin)", "final_ny.docx (så klart)", "final_new.docx (of course)"],
  "humor-finalFiles-3": ["final_FINAL_oikeasti_v7.docx", "final_FINAL_påriktigt_v7.docx", "final_FINAL_for_real_v7.docx"],

  "humor-lastSlide": ["”Vielä yksi dia.” Pitikö tutkimushypoteesi?", "”Bara en bild till.” Höll hypotesen?", "“Just one more slide.” Did the hypothesis hold?"],
  "humor-lastSlide-card": ["Vielä yksi dia", "Bara en bild till", "Just one more slide"],
  "humor-lastSlide-1": ["Piti. Tulos kaipaa replikaatiota.", "Ja. Resultatet måste replikeras.", "Yes. This needs replication."],
  "humor-lastSlide-2": ["Kunhan liitteitä ei lasketa mukaan.", "Om man bortser från bilagorna.", "If you exclude the appendices."],
  "humor-lastSlide-3": ["Tuli jatko-osa. Kahvitauko peruttiin.", "Det blev en uppföljare. Fikat ställdes in.", "It got a sequel. Coffee break cancelled."],

  "humor-reviewerTwo": ["Millaisen lahjan arvioija 2 jätti?", "Vilken present lämnade granskare 2?", "What gift did Reviewer 2 leave you?"],
  "humor-reviewerTwo-card": ["Arvioija 2", "Granskare 2", "Reviewer 2"],
  "humor-reviewerTwo-1": ["Kehui. Tarkistin lähettäjän.", "Gav beröm. Jag kollade avsändaren.", "Praise. I checked the sender."],
  "humor-reviewerTwo-2": ["Suositteli lähteeksi itseään.", "Rekommenderade sig själv som källa.", "A citation recommendation. To their own paper."],
  "humor-reviewerTwo-3": ["Tilasi kokonaan uuden tieteenalan.", "Beställde ett helt nytt forskningsfält.", "Commissioned a whole new discipline."],

  "humor-wordFrustrations": ["Kuka oikeasti päätti Word-dokumenttisi taitosta?", "Vem bestämde egentligen hur Word-dokumentet skulle se ut?", "Who was actually in charge of your Word document’s layout?"],
  "humor-wordFrustrations-card": ["Word ja hermot", "Word och tålamodet", "Word and my patience"],
  "humor-wordFrustrations-1": ["Minä, sopimuskauden ajan.", "Jag, så länge avtalet gällde.", "Me, for the duration of the contract."],
  "humor-wordFrustrations-2": ["Kuva valitsi itse asuinpaikkansa.", "Bilden valde själv var den ville bo.", "The figure picked where to live."],
  "humor-wordFrustrations-3": ["Sivunumerot irtautuivat tekijäryhmästä.", "Sidnumren lämnade författargruppen.", "The page numbers quit the author team."],

  "humor-oneDriveLosses": ["Jäikö OneDriveen tai Teamsiin jälkiä siitä, mitä etsit?", "Fanns det några spår av det du letade efter i OneDrive eller Teams?", "Did OneDrive or Teams leave any trace of what you were looking for?"],
  "humor-oneDriveLosses-card": ["OneDrive ja Teams", "OneDrive och Teams", "OneDrive and Teams"],
  "humor-oneDriveLosses-1": ["Kaikki löytyi. Raportoin poikkeaman.", "Allt dök upp. Jag rapporterade avvikelsen.", "Everything turned up. I reported the anomaly."],
  "humor-oneDriveLosses-2": ["Löytyi väärästä kansiosta. Tietysti.", "Det låg i fel mapp. Så klart.", "It was in the wrong folder. Of course."],
  "humor-oneDriveLosses-3": ["Teams-kanava lähti tiedoston perään.", "Teams-kanalen försvann efter filen.", "The Teams channel went after the file."],

  "humor-verifiedSignIns": ["Miten kaksivaiheinen tunnistautuminen (2FA) sujui? Uskoiko järjestelmä puhelinvahvistuksen tai koodin jälkeen, että olet sinä?", "Hur gick tvåfaktorsautentiseringen (2FA)? Trodde systemet att det var du efter att du bekräftat inloggningen i mobilen eller med en kod?", "How did two-factor authentication (2FA) go? After you confirmed the sign-in on your phone or with a code, did the system believe it was you?"],
  "humor-verifiedSignIns-card": ["Kaksivaiheinen tunnistautuminen (2FA)", "Tvåfaktorsautentisering (2FA)", "Two-factor authentication (2FA)"],
  "humor-verifiedSignIns-1": ["Uskoi kerrasta. Epäilyttävää.", "Trodde mig direkt. Misstänkt.", "Believed me first time. Suspicious."],
  "humor-verifiedSignIns-2": ["Puhelin nimitettiin rinnakkaisohjaajaksi.", "Telefonen utsågs till bihandledare.", "My phone was appointed co-supervisor."],
  "humor-verifiedSignIns-3": ["Vahvistin vahvistuksen. Olin yhä epäilyttävä.", "Jag bekräftade bekräftelsen. Fortfarande suspekt.", "Verified the verification. Still a suspect."],
};
