import { useState, useEffect } from "react";

// ─── PERSISTENT STORAGE HOOK ─────────────────────────────────────────────────
function useStorage(key, defaultValue) {
  const [value, setValue] = useState(() => {
    try {
      const stored = localStorage.getItem("deutschpro_" + key);
      return stored !== null ? JSON.parse(stored) : defaultValue;
    } catch { return defaultValue; }
  });
  const set = (val) => {
    setValue(prev => {
      const next = typeof val === "function" ? val(prev) : val;
      try { localStorage.setItem("deutschpro_" + key, JSON.stringify(next)); } catch {}
      return next;
    });
  };
  return [value, set];
}

// ─── SPEECH ENGINE ────────────────────────────────────────────────────────────
const SpeechEngine = {
  voices: [],
  init() {
    const load = () => { this.voices = window.speechSynthesis?.getVoices() || []; };
    load();
    window.speechSynthesis?.addEventListener("voiceschanged", load);
  },
  getVoice() {
    for (const lang of ["de-DE","de-AT","de-CH","de"]) {
      const v = this.voices.find(v => v.lang === lang);
      if (v) return v;
    }
    return this.voices.find(v => v.lang.startsWith("de")) || null;
  },
  speak(text, rate = 0.82, onEnd = null) {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    utt.lang = "de-DE"; utt.rate = rate; utt.pitch = 1; utt.volume = 1;
    const voice = this.getVoice();
    if (voice) utt.voice = voice;
    if (onEnd) utt.onend = onEnd;
    window.speechSynthesis.speak(utt);
  }
};

// ─── ALPHABET DATA ────────────────────────────────────────────────────────────
const ALPHABET = [
  { letter:"A a", sound:"ah", ipa:"/aː/", word:"Apfel", meaning:"Apple" },
  { letter:"B b", sound:"beh", ipa:"/beː/", word:"Ball", meaning:"Ball" },
  { letter:"C c", sound:"tseh", ipa:"/tseː/", word:"Computer", meaning:"Computer" },
  { letter:"D d", sound:"deh", ipa:"/deː/", word:"Deutsch", meaning:"German" },
  { letter:"E e", sound:"eh", ipa:"/eː/", word:"Essen", meaning:"Food" },
  { letter:"F f", sound:"eff", ipa:"/ɛf/", word:"Freund", meaning:"Friend" },
  { letter:"G g", sound:"geh", ipa:"/ɡeː/", word:"Garten", meaning:"Garden" },
  { letter:"H h", sound:"hah", ipa:"/haː/", word:"Haus", meaning:"House" },
  { letter:"I i", sound:"ee", ipa:"/iː/", word:"Insel", meaning:"Island" },
  { letter:"J j", sound:"yot", ipa:"/jɔt/", word:"Jahr", meaning:"Year" },
  { letter:"K k", sound:"kah", ipa:"/kaː/", word:"Kind", meaning:"Child" },
  { letter:"L l", sound:"ell", ipa:"/ɛl/", word:"Licht", meaning:"Light" },
  { letter:"M m", sound:"emm", ipa:"/ɛm/", word:"Mutter", meaning:"Mother" },
  { letter:"N n", sound:"enn", ipa:"/ɛn/", word:"Nacht", meaning:"Night" },
  { letter:"O o", sound:"oh", ipa:"/oː/", word:"Ort", meaning:"Place" },
  { letter:"P p", sound:"peh", ipa:"/peː/", word:"Park", meaning:"Park" },
  { letter:"Q q", sound:"koo", ipa:"/kuː/", word:"Quelle", meaning:"Source" },
  { letter:"R r", sound:"err", ipa:"/ɛʁ/", word:"Rot", meaning:"Red" },
  { letter:"S s", sound:"ess", ipa:"/ɛs/", word:"Sonne", meaning:"Sun" },
  { letter:"T t", sound:"teh", ipa:"/teː/", word:"Tisch", meaning:"Table" },
  { letter:"U u", sound:"oo", ipa:"/uː/", word:"Uhr", meaning:"Clock" },
  { letter:"V v", sound:"fow", ipa:"/faʊ/", word:"Vogel", meaning:"Bird" },
  { letter:"W w", sound:"veh", ipa:"/veː/", word:"Wasser", meaning:"Water" },
  { letter:"X x", sound:"iks", ipa:"/ɪks/", word:"Xylophon", meaning:"Xylophone" },
  { letter:"Y y", sound:"üpsilon", ipa:"/ʏpsɪlɔn/", word:"Yoga", meaning:"Yoga" },
  { letter:"Z z", sound:"tset", ipa:"/tsɛt/", word:"Zeit", meaning:"Time" },
  { letter:"Ä ä", sound:"ae", ipa:"/ɛː/", word:"Äpfel", meaning:"Apples" },
  { letter:"Ö ö", sound:"oe", ipa:"/øː/", word:"Öl", meaning:"Oil" },
  { letter:"Ü ü", sound:"ue", ipa:"/yː/", word:"Über", meaning:"Over" },
  { letter:"ß", sound:"ess-tset", ipa:"/ɛsˈtsɛt/", word:"Straße", meaning:"Street" },
];

const PHONICS = [
  { pattern:"ei", pronunciation:"eye", tip:"Like 'eye' in English. NEVER 'ee'!", words:[{de:"ein",en:"a/one"},{de:"zwei",en:"two"},{de:"mein",en:"my"},{de:"nein",en:"no"}] },
  { pattern:"ie", pronunciation:"ee", tip:"Always 'ee'. The order is reversed from English!", words:[{de:"sie",en:"she/they"},{de:"wie",en:"how"},{de:"nie",en:"never"},{de:"viel",en:"much"}] },
  { pattern:"eu / äu", pronunciation:"oy", tip:"Like 'boy' or 'toy'. Never 'oo'.", words:[{de:"heute",en:"today"},{de:"neu",en:"new"},{de:"Freund",en:"friend"},{de:"Bäume",en:"trees"}] },
  { pattern:"au", pronunciation:"ow", tip:"Like 'how' or 'cow'. Never 'aw'.", words:[{de:"auch",en:"also"},{de:"Haus",en:"house"},{de:"laut",en:"loud"},{de:"Frau",en:"woman"}] },
  { pattern:"ch (after a,o,u)", pronunciation:"kh (guttural)", tip:"Back of throat — like Scottish 'loch'. NOT 'ch' as in 'church'!", words:[{de:"Bach",en:"stream"},{de:"noch",en:"still"},{de:"Buch",en:"book"},{de:"ach",en:"oh!"}] },
  { pattern:"ch (after e,i)", pronunciation:"hy (soft)", tip:"Soft hiss from front of mouth — like the h in 'hue'. Very different from above!", words:[{de:"ich",en:"I"},{de:"nicht",en:"not"},{de:"mich",en:"me"},{de:"echt",en:"real"}] },
  { pattern:"sch", pronunciation:"sh", tip:"Always 'sh' like 'shoe'. Three letters, one sound. Never separate.", words:[{de:"Schule",en:"school"},{de:"schön",en:"beautiful"},{de:"Fisch",en:"fish"},{de:"waschen",en:"to wash"}] },
  { pattern:"sp / st (word start)", pronunciation:"shp / sht", tip:"ONLY at word start: sp=shp, st=sht. In middle of word: normal s+p or s+t.", words:[{de:"sprechen",en:"to speak"},{de:"Stadt",en:"city"},{de:"Spiel",en:"game"},{de:"Stein",en:"stone"}] },
  { pattern:"w", pronunciation:"v (as in van)", tip:"German W always sounds like English V. No exceptions!", words:[{de:"Wasser",en:"water"},{de:"wir",en:"we"},{de:"was",en:"what"},{de:"Wort",en:"word"}] },
  { pattern:"v", pronunciation:"f (as in fan)", tip:"German V usually sounds like English F. Some foreign words keep the v sound.", words:[{de:"Vogel",en:"bird"},{de:"vor",en:"before"},{de:"von",en:"from"},{de:"Vater",en:"father"}] },
  { pattern:"z", pronunciation:"ts (as in cats)", tip:"Always 'ts'. Never the English z/buzz sound. EVER.", words:[{de:"Zeit",en:"time"},{de:"zwei",en:"two"},{de:"zehn",en:"ten"},{de:"Zug",en:"train"}] },
  { pattern:"ü", pronunciation:"ew (rounded)", tip:"Say 'ee' then push your lips forward into an 'oo' shape. Unique to German!", words:[{de:"über",en:"over"},{de:"müde",en:"tired"},{de:"fünf",en:"five"},{de:"grün",en:"green"}] },
  { pattern:"ö", pronunciation:"er (rounded)", tip:"Say 'ay' then round your lips. Like French 'eu'. No English equivalent.", words:[{de:"schön",en:"beautiful"},{de:"hören",en:"to hear"},{de:"Öl",en:"oil"},{de:"möchte",en:"would like"}] },
  { pattern:"ä", pronunciation:"eh (open)", tip:"Like 'air' without the r. Similar to 'bed' or 'head' in English.", words:[{de:"Äpfel",en:"apples"},{de:"Mädchen",en:"girl"},{de:"spät",en:"late"},{de:"wählen",en:"to choose"}] },
];

// ─── FOUNDATIONS ──────────────────────────────────────────────────────────────
const FOUNDATIONS = [
  {
    id:"alphabet", title:"The German Alphabet", emoji:"🔤", level:"Foundation", color:"#00d4aa", xp:30,
    desc:"30 letters including special German characters Ä Ö Ü ß. Master these sounds before anything else.",
    items: ALPHABET.map(a => ({
      de: a.letter, en: `${a.sound} · ${a.ipa}`,
      extra: `Example word: ${a.word} = ${a.meaning}`,
      example: `The letter ${a.letter} sounds like "${a.sound}". Word: ${a.word} (${a.meaning})`,
      speak: a.word, speakSlow: a.word
    }))
  },
  {
    id:"phonics", title:"German Sound Rules", emoji:"🎵", level:"Foundation", color:"#a78bfa", xp:40,
    desc:"14 rules that make German pronunciation consistent. Learn these and you can read anything aloud.",
    items: PHONICS.map(p => ({
      de: p.pattern, en: `sounds like "${p.pronunciation}"`,
      extra: p.tip,
      example: p.words.map(w => `${w.de} = ${w.en}`).join("  ·  "),
      speak: p.words[0].de, speakSlow: p.words[0].de
    }))
  },
  {
    id:"articles", title:"Der, Die, Das — Articles & Gender", emoji:"📌", level:"Foundation", color:"#f59e0b", xp:45,
    desc:"Every German noun has a grammatical gender. This is the most critical foundation concept.",
    items:[
      { de:"der", en:"the (masculine nouns)", extra:"der Mann, der Tisch, der Hund, der Tag", example:"Der Mann ist groß. (The man is tall.)", speak:"Der Mann ist groß", speakSlow:"der" },
      { de:"die", en:"the (feminine nouns)", extra:"die Frau, die Lampe, die Katze, die Zeit", example:"Die Frau ist klug. (The woman is smart.)", speak:"Die Frau ist klug", speakSlow:"die" },
      { de:"das", en:"the (neuter nouns)", extra:"das Kind, das Buch, das Auto, das Haus", example:"Das Kind lacht. (The child laughs.)", speak:"Das Kind lacht", speakSlow:"das" },
      { de:"die (plural)", en:"the — ALL plurals use die", extra:"No matter the gender, all plurals = die", example:"die Männer, die Frauen, die Kinder, die Bücher", speak:"die Männer, die Frauen, die Kinder", speakSlow:"die Männer" },
      { de:"ein / eine", en:"a / an (indefinite article)", extra:"ein = masc+neuter · eine = feminine", example:"ein Mann, ein Kind, eine Frau, eine Lampe", speak:"ein Mann, ein Kind, eine Frau", speakSlow:"ein, eine" },
      { de:"kein / keine", en:"no / not a (negation)", extra:"Negates nouns — mirrors ein/eine", example:"Kein Problem! Keine Zeit! Kein Geld!", speak:"Kein Problem, keine Zeit, kein Geld", speakSlow:"kein, keine" },
      { de:"mein / meine", en:"my (possessive)", extra:"mein = masc+neuter · meine = fem+plural", example:"mein Vater, mein Kind, meine Mutter, meine Eltern", speak:"mein Vater, meine Mutter", speakSlow:"mein, meine" },
      { de:"RULE: Always learn gender with the word!", en:"Never learn 'Tisch' — learn 'DER Tisch'", extra:"Gender must be memorised with each noun", example:"DER Tisch · DIE Lampe · DAS Buch — always together!", speak:"der Tisch, die Lampe, das Buch", speakSlow:"der Tisch" },
    ]
  },
  {
    id:"numbers", title:"Numbers 0–1000", emoji:"🔢", level:"Foundation", color:"#ff6b6b", xp:35,
    desc:"German numbers follow logical patterns. Key trick: 21 = einundzwanzig (one-and-twenty — unit first!).",
    items:[
      { de:"null — eins — zwei — drei", en:"0 — 1 — 2 — 3", extra:"eins alone; ein/eine before nouns", example:"eins, zwei, drei — los! (ready, set, go!)", speak:"eins, zwei, drei, los", speakSlow:"null, eins, zwei, drei" },
      { de:"vier — fünf — sechs", en:"4 — 5 — 6", extra:"fünf has umlaut ü — pronounce it!", example:"Ich habe fünf Euro.", speak:"Ich habe fünf Euro", speakSlow:"vier, fünf, sechs" },
      { de:"sieben — acht — neun — zehn", en:"7 — 8 — 9 — 10", extra:"acht is very short — just one syllable", example:"Der Zug kommt um acht Uhr.", speak:"Der Zug kommt um acht Uhr", speakSlow:"sieben, acht, neun, zehn" },
      { de:"elf — zwölf", en:"11 — 12", extra:"Completely irregular — must memorise!", example:"Es ist elf Uhr. (It's eleven o'clock.)", speak:"Es ist elf Uhr", speakSlow:"elf, zwölf" },
      { de:"dreizehn bis neunzehn", en:"13 to 19 (add -zehn)", extra:"zehn=ten · dreizehn=three-ten etc.", example:"Sie ist dreizehn Jahre alt.", speak:"Sie ist dreizehn Jahre alt", speakSlow:"dreizehn, vierzehn, fünfzehn, sechzehn" },
      { de:"zwanzig — dreißig — vierzig", en:"20 — 30 — 40", extra:"dreißig is irregular (NOT zweizig!)", example:"Er ist dreißig Jahre alt.", speak:"Er ist dreißig Jahre alt", speakSlow:"zwanzig, dreißig, vierzig, fünfzig" },
      { de:"⚠️ einundzwanzig = 21", en:"Unit FIRST then decade — reversed from English!", extra:"siebenundzwanzig = 7-and-20 = 27", example:"dreiunddreißig=33 · siebenundvierzig=47", speak:"einundzwanzig, siebenundzwanzig, dreiunddreißig", speakSlow:"einundzwanzig" },
      { de:"hundert — tausend", en:"100 — 1000", extra:"zweihundert=200 · dreitausend=3000", example:"tausend Dank! (a thousand thanks!)", speak:"tausend Dank", speakSlow:"hundert, tausend" },
    ]
  },
];

// ─── LESSONS ──────────────────────────────────────────────────────────────────
const LESSONS = [
  {
    id:"greetings", title:"Greetings & Introductions", emoji:"👋", level:"A1", color:"#06b6d4", xp:50,
    desc:"Hello, goodbye, and how to introduce yourself. Formal vs informal.",
    items:[
      { de:"Hallo!", en:"Hello! (casual)", extra:"Everyday — friends, colleagues, shops", example:"Hallo! Wie geht es dir?", speak:"Hallo! Wie geht es dir?", speakSlow:"Hallo" },
      { de:"Guten Morgen", en:"Good Morning", extra:"Used until about noon", example:"Guten Morgen! Gut geschlafen?", speak:"Guten Morgen! Gut geschlafen?", speakSlow:"Guten Morgen" },
      { de:"Guten Tag", en:"Good Day (formal)", extra:"Polite daytime — strangers, offices", example:"Guten Tag, Herr Müller!", speak:"Guten Tag, Herr Müller!", speakSlow:"Guten Tag" },
      { de:"Guten Abend", en:"Good Evening", extra:"After about 6pm", example:"Guten Abend! Willkommen.", speak:"Guten Abend! Willkommen.", speakSlow:"Guten Abend" },
      { de:"Auf Wiedersehen", en:"Goodbye (formal)", extra:"Literally: until we see each other again", example:"Auf Wiedersehen! Bis morgen.", speak:"Auf Wiedersehen! Bis morgen.", speakSlow:"Auf Wiedersehen" },
      { de:"Tschüss!", en:"Bye! (casual)", extra:"Most common informal goodbye in Germany", example:"Tschüss! Bis später!", speak:"Tschüss! Bis später!", speakSlow:"Tschüss" },
      { de:"Wie heißen Sie? / Wie heißt du?", en:"What's your name? (formal / informal)", extra:"heißen = to be called. Sie=formal, du=casual", example:"Wie heißen Sie? — Ich heiße Anna.", speak:"Wie heißen Sie? Ich heiße Anna.", speakSlow:"Wie heißen Sie?" },
      { de:"Ich heiße...", en:"My name is... (literally: I am called...)", extra:"Always use heiße — never 'Mein Name ist' in speech", example:"Ich heiße Deric. Und Sie?", speak:"Ich heiße Deric. Und Sie?", speakSlow:"Ich heiße" },
      { de:"Woher kommen Sie?", en:"Where are you from? (formal)", extra:"kommen = to come. aus = from (a country)", example:"Woher kommen Sie? — Ich komme aus Kenia.", speak:"Woher kommen Sie? Ich komme aus Kenia.", speakSlow:"Woher kommen Sie?" },
      { de:"Wie geht es Ihnen? / Wie geht es dir?", en:"How are you? (formal / informal)", extra:"Ihnen = formal dative you. dir = informal", example:"Wie geht es Ihnen? — Danke, gut!", speak:"Wie geht es Ihnen? Danke, gut!", speakSlow:"Wie geht es Ihnen?" },
      { de:"Mir geht es gut / nicht so gut / sehr gut", en:"I am well / not so well / very well", extra:"Mir = to me (dative case)", example:"Mir geht es sehr gut, danke!", speak:"Mir geht es sehr gut, danke!", speakSlow:"Mir geht es gut" },
      { de:"Freut mich! / Angenehm!", en:"Nice to meet you! / Pleasure!", extra:"Both used when meeting someone new", example:"Ich heiße Thomas. — Freut mich!", speak:"Freut mich! Ich heiße Thomas.", speakSlow:"Freut mich" },
    ]
  },
  {
    id:"pronouns", title:"Pronouns & Verb sein (to be)", emoji:"👤", level:"A1", color:"#ec4899", xp:60,
    desc:"I, you, he, she, we... and the verb sein (to be). The single most important verb in German.",
    items:[
      { de:"ich / du / er / sie / es", en:"I / you / he / she / it", extra:"er/sie/es match grammatical gender of noun!", example:"Ich bin Deric. Du bist nett. Er ist groß.", speak:"Ich bin Deric. Du bist nett. Er ist groß.", speakSlow:"ich, du, er, sie, es" },
      { de:"wir / ihr / sie / Sie", en:"we / you-all / they / You (formal)", extra:"Sie (capital S) = formal — same as they!", example:"Wir sind Freunde. Ihr seid toll. Sie sind nett.", speak:"Wir sind Freunde. Ihr seid toll. Sie sind nett.", speakSlow:"wir, ihr, sie, Sie" },
      { de:"ich bin", en:"I am", extra:"sein conjugation — most irregular verb!", example:"Ich bin Student. Ich bin aus Kenia.", speak:"Ich bin Student. Ich bin aus Kenia.", speakSlow:"ich bin" },
      { de:"du bist", en:"you are (informal)", extra:"Use with friends, family, children", example:"Du bist mein bester Freund.", speak:"Du bist mein bester Freund.", speakSlow:"du bist" },
      { de:"er ist / sie ist / es ist", en:"he is / she is / it is", extra:"All three share the same form: ist", example:"Er ist müde. Sie ist glücklich. Es ist kalt.", speak:"Er ist müde. Sie ist glücklich. Es ist kalt.", speakSlow:"er ist, sie ist, es ist" },
      { de:"wir sind / ihr seid / sie sind", en:"we are / you all are / they are", extra:"Complete sein table — memorise all forms!", example:"Wir sind in Berlin. Ihr seid laut. Sie sind nett.", speak:"Wir sind in Berlin. Ihr seid laut. Sie sind nett.", speakSlow:"wir sind, ihr seid, sie sind" },
      { de:"Das ist... / Das sind...", en:"This is... / These are...", extra:"Das used for all genders when pointing", example:"Das ist mein Freund Max. Das sind meine Eltern.", speak:"Das ist mein Freund Max. Das sind meine Eltern.", speakSlow:"Das ist, Das sind" },
      { de:"Ich bin nicht...", en:"I am not...", extra:"nicht negates verbs and adjectives", example:"Ich bin nicht müde. Ich bin nicht allein.", speak:"Ich bin nicht müde. Ich bin nicht allein.", speakSlow:"Ich bin nicht" },
    ]
  },
  {
    id:"verbs", title:"Core Verbs & Conjugation", emoji:"⚡", level:"A1", color:"#84cc16", xp:70,
    desc:"The most essential German verbs. Golden rule: the VERB is always in position 2 in a sentence.",
    items:[
      { de:"haben (to have)", en:"ich habe · du hast · er hat · wir haben", extra:"2nd most important verb after sein", example:"Ich habe Hunger. Hast du Zeit?", speak:"Ich habe Hunger. Hast du Zeit?", speakSlow:"haben, ich habe, du hast, er hat" },
      { de:"machen (to do / make)", en:"ich mache · du machst · er macht", extra:"Regular verb — perfect pattern to memorise", example:"Was machst du? Ich mache Hausaufgaben.", speak:"Was machst du? Ich mache Hausaufgaben.", speakSlow:"machen, ich mache, du machst" },
      { de:"gehen (to go / walk)", en:"ich gehe · du gehst · er geht", extra:"Also means: to be going (in progress)", example:"Ich gehe in die Schule. Wohin gehst du?", speak:"Ich gehe in die Schule. Wohin gehst du?", speakSlow:"gehen, ich gehe, du gehst" },
      { de:"kommen (to come)", en:"ich komme · du kommst · er kommt", extra:"kommen aus = to come from a place", example:"Ich komme aus Kenia. Woher kommst du?", speak:"Ich komme aus Kenia. Woher kommst du?", speakSlow:"kommen, ich komme, du kommst" },
      { de:"sprechen (to speak)", en:"ich spreche · du sprichst · er spricht", extra:"⚠️ Vowel change e→i for du and er!", example:"Ich spreche Deutsch. Sprichst du Englisch?", speak:"Ich spreche Deutsch. Sprichst du Englisch?", speakSlow:"sprechen, ich spreche, du sprichst" },
      { de:"essen (to eat)", en:"ich esse · du isst · er isst", extra:"⚠️ Vowel change e→i. du and er share same form!", example:"Was isst du gern? Ich esse gern Pizza.", speak:"Was isst du gern? Ich esse gern Pizza.", speakSlow:"essen, ich esse, du isst" },
      { de:"trinken (to drink)", en:"ich trinke · du trinkst · er trinkt", extra:"Regular verb pattern", example:"Ich trinke Kaffee. Was trinkst du?", speak:"Ich trinke Kaffee. Was trinkst du?", speakSlow:"trinken, ich trinke, du trinkst" },
      { de:"wohnen (to live / reside)", en:"ich wohne · du wohnst · er wohnt", extra:"Where you live (use wohnen, not sein)", example:"Ich wohne in Nairobi. Wo wohnst du?", speak:"Ich wohne in Nairobi. Wo wohnst du?", speakSlow:"wohnen, ich wohne, du wohnst" },
      { de:"lernen (to learn)", en:"ich lerne · du lernst · er lernt", extra:"That's exactly what you're doing!", example:"Ich lerne Deutsch. Lernst du auch?", speak:"Ich lerne Deutsch. Lernst du auch?", speakSlow:"lernen, ich lerne, du lernst" },
      { de:"schlafen (to sleep)", en:"ich schlafe · du schläfst · er schläft", extra:"⚠️ Vowel change a→ä for du and er!", example:"Ich schlafe gut. Schläfst du genug?", speak:"Ich schlafe gut. Schläfst du genug?", speakSlow:"schlafen, ich schlafe, du schläfst" },
    ]
  },
  {
    id:"sentences", title:"Sentence Structure", emoji:"🏗️", level:"A1", color:"#f97316", xp:65,
    desc:"German word order. The verb ALWAYS stays in position 2 — this is the golden rule of German grammar.",
    items:[
      { de:"THE GOLDEN RULE: Verb = Position 2", en:"Always. No matter what comes first.", extra:"Subject · VERB · rest... or Time · VERB · Subject · rest", example:"Ich lerne Deutsch. / Heute lerne ich Deutsch. Both correct!", speak:"Ich lerne Deutsch. Heute lerne ich Deutsch.", speakSlow:"Ich lerne Deutsch" },
      { de:"Ich lerne Deutsch.", en:"I am learning German.", extra:"Standard S-V-O order", example:"Subject=ich · Verb=lerne · Object=Deutsch", speak:"Ich lerne jeden Tag Deutsch.", speakSlow:"Ich lerne Deutsch" },
      { de:"Heute lerne ich Deutsch.", en:"Today I am learning German.", extra:"Time word first → verb still 2nd → subject moves after verb!", example:"Heute [VERB] [SUBJECT] [REST] — verb never moves!", speak:"Heute lerne ich Deutsch.", speakSlow:"Heute lerne ich" },
      { de:"nicht (negation)", en:"not — goes after verb, before adjective", extra:"Ich bin nicht müde. / Das ist nicht gut.", example:"Ich spreche nicht Spanisch. Ich bin nicht krank.", speak:"Ich spreche nicht Spanisch. Ich bin nicht krank.", speakSlow:"nicht" },
      { de:"W-Fragen: Wo / Was / Wer / Wie / Warum / Wann", en:"Where / What / Who / How / Why / When", extra:"Question word always first, then verb second", example:"Wo wohnst du? Was machst du? Warum lernst du Deutsch?", speak:"Wo wohnst du? Was machst du? Warum lernst du Deutsch?", speakSlow:"Wo, Was, Wer, Wie, Warum, Wann" },
      { de:"Ja-Nein Fragen: Verb first!", en:"Yes-No questions start with the verb", extra:"Completely reverse the word order!", example:"Sprichst du Deutsch? Bist du müde? Hast du Zeit?", speak:"Sprichst du Deutsch? Bist du müde? Hast du Zeit?", speakSlow:"Sprichst du Deutsch?" },
      { de:"Ich verstehe nicht. / Können Sie das wiederholen?", en:"I don't understand. / Can you repeat that?", extra:"Essential survival phrases for learners!", example:"Langsamer bitte! = Slower please!", speak:"Ich verstehe nicht. Können Sie das bitte wiederholen?", speakSlow:"Ich verstehe nicht" },
      { de:"Bitte / Danke sehr / Gern geschehen / Entschuldigung", en:"Please / Thank you / You're welcome / Excuse me", extra:"Core politeness — always use these!", example:"Danke sehr! — Gern geschehen! Kein Problem!", speak:"Danke sehr! Gern geschehen! Kein Problem!", speakSlow:"Bitte, Danke, Gern geschehen" },
    ]
  },
  {
    id:"family", title:"Family & Relationships", emoji:"👨‍👩‍👧", level:"A1", color:"#a78bfa", xp:55,
    desc:"Family vocabulary. Pay attention to genders — and how plurals change!",
    items:[
      { de:"die Mutter / der Vater", en:"Mother / Father", extra:"die=fem · der=masc — classic pairing", example:"Meine Mutter heißt Maria. Mein Vater heißt Peter.", speak:"Meine Mutter heißt Maria. Mein Vater heißt Peter.", speakSlow:"die Mutter, der Vater" },
      { de:"die Schwester / der Bruder", en:"Sister / Brother", extra:"Learn both together as a pair", example:"Ich habe eine Schwester und zwei Brüder.", speak:"Ich habe eine Schwester und zwei Brüder.", speakSlow:"die Schwester, der Bruder" },
      { de:"die Eltern (always plural)", en:"Parents — no singular form exists!", extra:"Elternteil = one parent (rare)", example:"Meine Eltern wohnen in Nairobi.", speak:"Meine Eltern wohnen in Nairobi.", speakSlow:"die Eltern" },
      { de:"die Großmutter / der Großvater", en:"Grandmother / Grandfather", extra:"Informal: Oma / Opa (very common!)", example:"Meine Oma ist fünfundsiebzig Jahre alt.", speak:"Meine Oma ist fünfundsiebzig Jahre alt.", speakSlow:"die Großmutter, der Großvater, Oma, Opa" },
      { de:"das Kind / die Kinder", en:"Child / Children (neuter — das)", extra:"Plural: die Kinder (changes to die!)", example:"Das Kind spielt im Garten.", speak:"Das Kind spielt im Garten.", speakSlow:"das Kind, die Kinder" },
      { de:"der Sohn / die Tochter", en:"Son / Daughter", extra:"der=masc · die=fem — note gender change!", example:"Mein Sohn heißt Kevin. Meine Tochter heißt Amina.", speak:"Mein Sohn heißt Kevin. Meine Tochter heißt Amina.", speakSlow:"der Sohn, die Tochter" },
      { de:"Ich habe... Brüder/Schwestern", en:"I have... brothers/sisters", extra:"haben = to have — use for family", example:"Ich habe zwei Brüder und eine Schwester.", speak:"Ich habe zwei Brüder und eine Schwester.", speakSlow:"Ich habe" },
    ]
  },
  {
    id:"food", title:"Food & Eating Out", emoji:"🍽️", level:"A2", color:"#f59e0b", xp:70,
    desc:"Order food, read menus, express what you like and any dietary needs.",
    items:[
      { de:"Ich möchte...", en:"I would like... (polite order)", extra:"Always use möchte — never 'ich will' (rude!)", example:"Ich möchte einen Kaffee, bitte.", speak:"Ich möchte einen Kaffee, bitte.", speakSlow:"Ich möchte" },
      { de:"Haben Sie...?", en:"Do you have...?", extra:"Asking if something is available", example:"Haben Sie vegetarische Gerichte?", speak:"Haben Sie vegetarische Gerichte?", speakSlow:"Haben Sie?" },
      { de:"Die Rechnung, bitte!", en:"The bill, please!", extra:"Most important restaurant phrase!", example:"Entschuldigung! Die Rechnung bitte!", speak:"Entschuldigung! Die Rechnung bitte!", speakSlow:"Die Rechnung, bitte" },
      { de:"Das schmeckt lecker! / eklig!", en:"That tastes delicious! / disgusting!", extra:"schmecken = to taste", example:"Mmm, das schmeckt wirklich sehr lecker!", speak:"Das schmeckt wirklich sehr lecker!", speakSlow:"lecker, eklig" },
      { de:"mit / ohne", en:"with / without", extra:"Essential for customising orders", example:"Einen Kaffee mit Milch, ohne Zucker, bitte.", speak:"Einen Kaffee mit Milch, ohne Zucker, bitte.", speakSlow:"mit, ohne" },
      { de:"Ich esse kein Fleisch. / Ich bin Vegetarier.", en:"I don't eat meat. / I'm vegetarian.", extra:"kein = no/not a before nouns", example:"Haben Sie etwas ohne Fleisch?", speak:"Ich esse kein Fleisch. Haben Sie etwas ohne Fleisch?", speakSlow:"Ich esse kein Fleisch" },
      { de:"Ich bin allergisch gegen Nüsse.", en:"I am allergic to nuts.", extra:"gegen = against/to (for allergies)", example:"Vorsicht! Ich bin allergisch gegen Erdnüsse.", speak:"Ich bin allergisch gegen Erdnüsse. Vorsicht!", speakSlow:"Ich bin allergisch gegen" },
      { de:"Prost! / Zum Wohl!", en:"Cheers! / To your health!", extra:"Both common — Prost more casual", example:"Prost! Auf gute Freundschaft!", speak:"Prost! Auf gute Freundschaft!", speakSlow:"Prost! Zum Wohl!" },
    ]
  },
  {
    id:"time", title:"Time, Days & Dates", emoji:"🕐", level:"A2", color:"#06b6d4", xp:60,
    desc:"Tell the time, say days and months. Warning: German time is different — halb drei = 2:30 not 3:30!",
    items:[
      { de:"Wie spät ist es?", en:"What time is it? (literally: how late is it?)", extra:"wie spät = how late — always this phrase", example:"Wie spät ist es? — Es ist drei Uhr.", speak:"Wie spät ist es? Es ist drei Uhr.", speakSlow:"Wie spät ist es?" },
      { de:"Es ist ... Uhr", en:"It is ... o'clock", extra:"Uhr comes AFTER the number", example:"Es ist acht Uhr. Es ist zwölf Uhr.", speak:"Es ist acht Uhr. Es ist zwölf Uhr.", speakSlow:"Es ist acht Uhr" },
      { de:"⚠️ halb drei = 2:30!", en:"Half three = HALF past TWO — not three!", extra:"halb refers to the COMING hour. Very different from English!", example:"halb sieben = 6:30 · halb zwölf = 11:30", speak:"Halb sieben ist sechs Uhr dreißig. Nicht sieben Uhr dreißig!", speakSlow:"halb drei, halb sieben" },
      { de:"Viertel nach / Viertel vor", en:"Quarter past / Quarter to", extra:"nach=after · vor=before", example:"Viertel nach acht = 8:15 · Viertel vor neun = 8:45", speak:"Viertel nach acht. Viertel vor neun.", speakSlow:"Viertel nach, Viertel vor" },
      { de:"Montag Di Mi Do Freitag Sa Sonntag", en:"Monday Tue Wed Thu Friday Sat Sunday", extra:"All days are masculine (der Montag etc.)", example:"Am Montag arbeite ich. Am Sonntag schlafe ich lange.", speak:"Montag, Dienstag, Mittwoch, Donnerstag, Freitag, Samstag, Sonntag.", speakSlow:"Montag, Dienstag, Mittwoch" },
      { de:"heute / morgen / gestern / übermorgen", en:"today / tomorrow / yesterday / day after tomorrow", extra:"übermorgen = very useful German word!", example:"Heute lerne ich. Morgen lerne ich auch!", speak:"Heute lerne ich Deutsch. Morgen auch!", speakSlow:"heute, morgen, gestern, übermorgen" },
      { de:"um ... Uhr / am ... (Tag) / im ... (Monat)", en:"at (time) / on (day) / in (month+season)", extra:"Three different prepositions — um, am, im", example:"um acht Uhr · am Montag · im Januar · im Winter", speak:"um acht Uhr, am Montag, im Januar, im Winter.", speakSlow:"um acht Uhr, am Montag, im Januar" },
    ]
  },
  {
    id:"travel", title:"Travel & Directions", emoji:"✈️", level:"A2", color:"#84cc16", xp:75,
    desc:"Get around Germany. Transport, asking directions and essential travel phrases.",
    items:[
      { de:"Entschuldigung! Wo ist...?", en:"Excuse me! Where is...?", extra:"Always start with Entschuldigung when approaching strangers!", example:"Entschuldigung! Wo ist der Hauptbahnhof?", speak:"Entschuldigung! Wo ist der Hauptbahnhof?", speakSlow:"Entschuldigung! Wo ist?" },
      { de:"links / rechts / geradeaus", en:"left / right / straight ahead", extra:"The three navigation essentials", example:"Gehen Sie geradeaus, dann rechts!", speak:"Gehen Sie geradeaus, dann rechts!", speakSlow:"links, rechts, geradeaus" },
      { de:"Wie komme ich zum/zur...?", en:"How do I get to...?", extra:"zum = to the (masc/neut) · zur = to the (fem)", example:"Wie komme ich zum Bahnhof? Zur Post?", speak:"Wie komme ich zum Bahnhof? Zur Post?", speakSlow:"Wie komme ich zum Bahnhof?" },
      { de:"der Zug / das Flugzeug / der Bus / die U-Bahn", en:"train / airplane / bus / underground/metro", extra:"Learn genders with each!", example:"Der Zug fährt um zehn Uhr ab.", speak:"Der Zug fährt um zehn Uhr ab.", speakSlow:"der Zug, das Flugzeug, der Bus, die U-Bahn" },
      { de:"Eine Fahrkarte nach..., bitte.", en:"A ticket to..., please.", extra:"Fahrkarte = travel ticket (Fahr=travel, Karte=card)", example:"Eine Fahrkarte nach Berlin, einfach bitte.", speak:"Eine Fahrkarte nach Berlin, einfach bitte.", speakSlow:"Eine Fahrkarte nach Berlin, bitte" },
      { de:"einfach / hin und zurück", en:"one-way / return (round trip)", extra:"Always specify which when buying tickets!", example:"Einmal nach München, hin und zurück bitte.", speak:"Einmal nach München, hin und zurück bitte.", speakSlow:"einfach, hin und zurück" },
      { de:"Ist hier noch frei?", en:"Is this seat free?", extra:"Use on trains, buses, restaurants", example:"Entschuldigung, ist hier noch frei?", speak:"Entschuldigung, ist hier noch frei?", speakSlow:"Ist hier noch frei?" },
    ]
  },
  {
    id:"adjectives", title:"Adjectives & Descriptions", emoji:"🎨", level:"B1", color:"#ff6b6b", xp:80,
    desc:"Describe people and things. Key: adjectives change their endings based on gender — a core German feature.",
    items:[
      { de:"groß / klein", en:"big, tall / small, short", extra:"Most common opposite pair in German", example:"Der Mann ist groß. Das Kind ist sehr klein.", speak:"Der Mann ist groß. Das Kind ist sehr klein.", speakSlow:"groß, klein" },
      { de:"schön / hässlich", en:"beautiful, nice / ugly", extra:"schön also means nice, lovely, good (weather)", example:"Das Wetter ist heute sehr schön!", speak:"Das Wetter ist heute sehr schön!", speakSlow:"schön, hässlich" },
      { de:"neu / alt", en:"new / old", extra:"Works for people and objects equally", example:"Mein Auto ist neu. Das ist ein altes Haus.", speak:"Mein Auto ist neu. Das ist ein altes Haus.", speakSlow:"neu, alt" },
      { de:"teuer / billig / kostenlos", en:"expensive / cheap / free (no cost)", extra:"Three essential shopping words", example:"Das ist zu teuer! Haben Sie etwas Billigeres?", speak:"Das ist zu teuer! Haben Sie etwas Billigeres?", speakSlow:"teuer, billig, kostenlos" },
      { de:"gut / schlecht / okay", en:"good / bad / okay", extra:"Most used quality adjectives", example:"Das Essen war gut. Der Film war schlecht.", speak:"Das Essen war gut. Der Film war schlecht.", speakSlow:"gut, schlecht, okay" },
      { de:"Adjektivendungen! ein großer Mann / eine große Frau / ein großes Kind", en:"Adjective endings change with gender!", extra:"-er (masc) · -e (fem) · -es (neut) after ein/eine", example:"Ich sehe einen großen Mann und eine kleine Frau.", speak:"ein großer Mann, eine große Frau, ein großes Kind.", speakSlow:"großer, große, großes" },
      { de:"sehr / ein bisschen / zu / wirklich", en:"very / a little / too (much) / really", extra:"Intensity words — use them with all adjectives", example:"sehr gut! ein bisschen müde. zu teuer! wirklich schön!", speak:"sehr gut! Ein bisschen müde. Zu teuer! Wirklich schön!", speakSlow:"sehr, ein bisschen, zu, wirklich" },
    ]
  },
  {
    id:"business", title:"Business German", emoji:"💼", level:"B2", color:"#f97316", xp:120,
    desc:"Professional German. Formal register, polite forms and business vocabulary.",
    items:[
      { de:"Ich würde gerne einen Termin vereinbaren.", en:"I would like to arrange an appointment.", extra:"würde gerne = polite conditional form", example:"Könnten wir einen Termin für nächste Woche vereinbaren?", speak:"Ich würde gerne einen Termin vereinbaren.", speakSlow:"Ich würde gerne" },
      { de:"Könnten Sie...? / Würden Sie bitte...?", en:"Could you...? / Would you please...?", extra:"Konjunktiv II = the polite request form", example:"Könnten Sie das bitte wiederholen?", speak:"Könnten Sie das bitte wiederholen?", speakSlow:"Könnten Sie?" },
      { de:"die Besprechung / das Meeting", en:"Meeting / Meeting (both used in Germany)", extra:"English 'Meeting' is very common in German offices!", example:"Die Besprechung beginnt um neun Uhr.", speak:"Die Besprechung beginnt um neun Uhr.", speakSlow:"die Besprechung" },
      { de:"Mit freundlichen Grüßen", en:"Kind regards (email sign-off)", extra:"Used to close EVERY German business email — non-negotiable!", example:"...und freue mich auf Ihre Antwort. Mit freundlichen Grüßen, Deric", speak:"Mit freundlichen Grüßen.", speakSlow:"Mit freundlichen Grüßen" },
      { de:"Bitte unterschreiben Sie hier.", en:"Please sign here.", extra:"unterschreiben = to sign (under + write)", example:"Könnten Sie bitte hier unterschreiben?", speak:"Könnten Sie bitte hier unterschreiben?", speakSlow:"unterschreiben" },
      { de:"selbstverständlich", en:"Of course / Certainly / Naturally", extra:"selbst=self · verständlich=understandable → naturally!", example:"Selbstverständlich helfe ich Ihnen gerne!", speak:"Selbstverständlich helfe ich Ihnen gerne!", speakSlow:"selbstverständlich" },
      { de:"erfolgreich / professionell / zuverlässig", en:"successful / professional / reliable", extra:"Key qualities in German business culture", example:"Wir sind ein erfolgreiches und zuverlässiges Unternehmen.", speak:"Wir sind ein erfolgreiches und zuverlässiges Unternehmen.", speakSlow:"erfolgreich, professionell, zuverlässig" },
    ]
  },
];

const ALL_LESSONS = [...FOUNDATIONS, ...LESSONS];
const ALL_ITEMS = ALL_LESSONS.flatMap(l => l.items.map(i => ({ ...i, level:l.level, color:l.color })));

function shuffle(arr) { return [...arr].sort(() => Math.random() - 0.5); }

function buildQuiz(count) {
  const pool = shuffle(ALL_ITEMS).slice(0, count);
  return pool.map(q => {
    const wrongs = shuffle(ALL_ITEMS.filter(x => x.en !== q.en)).slice(0, 3).map(x => x.en);
    return { question:q.de, correct:q.en, options:shuffle([q.en,...wrongs]), speak:q.speak, level:q.level, extra:q.extra||"", example:q.example||"" };
  });
}

function getLvlColor(l) {
  return { Foundation:"#00d4aa", A1:"#06b6d4", A2:"#84cc16", B1:"#a78bfa", B2:"#f97316" }[l] || "#888";
}

function getProfLabel(score) {
  if (score >= 88) return { label:"C1 – Advanced", color:"#ec4899" };
  if (score >= 72) return { label:"B2 – Upper Intermediate", color:"#f97316" };
  if (score >= 56) return { label:"B1 – Intermediate", color:"#a78bfa" };
  if (score >= 40) return { label:"A2 – Elementary", color:"#84cc16" };
  if (score >= 20) return { label:"A1 – Beginner", color:"#06b6d4" };
  return { label:"Foundation – Just Starting", color:"#00d4aa" };
}

// ─── SPEAK BUTTON ─────────────────────────────────────────────────────────────
function SpeakBtn({ text, slow=false, size="md" }) {
  const [active, setActive] = useState(false);
  const handle = (e) => {
    e.stopPropagation();
    if (active) { window.speechSynthesis?.cancel(); setActive(false); return; }
    setActive(true);
    SpeechEngine.speak(text, slow ? 0.55 : 0.82, () => setActive(false));
  };
  const sm = size === "sm";
  return (
    <button onClick={handle} style={{ padding: sm?"4px 9px":"7px 13px", background: active?"rgba(0,212,170,0.22)":"rgba(0,212,170,0.07)", border:`1.5px solid ${active?"#00d4aa":"rgba(0,212,170,0.28)"}`, borderRadius:9, cursor:"pointer", display:"inline-flex", alignItems:"center", gap:4, color:"#00d4aa", fontFamily:"inherit", fontSize: sm?11:13, transition:"all .2s", flexShrink:0 }}>
      <span style={{ fontSize: sm?12:15 }}>{active?"⏹":"🔊"}</span>
      <span>{active?"Stop": slow?"Slow":"Listen"}</span>
    </button>
  );
}

// ─── LESSON CARD ──────────────────────────────────────────────────────────────
function LessonCard({ lesson, done, onClick }) {
  return (
    <div onClick={onClick}
      style={{ background:"#0d0d1b", border:`1px solid ${done?lesson.color+"55":"rgba(255,255,255,0.065)"}`, borderRadius:17, padding:15, marginBottom:9, cursor:"pointer", position:"relative", overflow:"hidden", transition:"border-color .2s,transform .18s,box-shadow .18s" }}
      onMouseEnter={e=>{ e.currentTarget.style.transform="translateY(-2px)"; e.currentTarget.style.borderColor=lesson.color+"66"; e.currentTarget.style.boxShadow=`0 6px 22px ${lesson.color}16`; }}
      onMouseLeave={e=>{ e.currentTarget.style.transform=""; e.currentTarget.style.borderColor=done?lesson.color+"55":"rgba(255,255,255,0.065)"; e.currentTarget.style.boxShadow="none"; }}>
      <div style={{ position:"absolute", top:0, left:0, width:"100%", height:"2.5px", borderRadius:"17px 17px 0 0", background:done?lesson.color:"transparent" }} />
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div style={{ display:"flex", alignItems:"center", gap:12 }}>
          <div style={{ width:45, height:45, background:lesson.color+"18", borderRadius:13, display:"flex", alignItems:"center", justifyContent:"center", fontSize:23, flexShrink:0 }}>{lesson.emoji}</div>
          <div>
            <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:14 }}>{lesson.title}</div>
            {lesson.desc && <div style={{ fontSize:11, color:"rgba(255,255,255,.36)", marginTop:2, lineHeight:1.4 }}>{lesson.desc.length>65?lesson.desc.slice(0,65)+"...":lesson.desc}</div>}
            <div style={{ display:"flex", gap:6, marginTop:6, flexWrap:"wrap", alignItems:"center" }}>
              <span style={{ borderRadius:20, padding:"2px 9px", fontSize:10, fontWeight:600, color:getLvlColor(lesson.level), background:getLvlColor(lesson.level)+"22" }}>{lesson.level}</span>
              <span style={{ background:"linear-gradient(135deg,#f59e0b,#f97316)", color:"#060610", fontWeight:700, borderRadius:20, padding:"2px 9px", fontSize:10, fontFamily:"'Syne',sans-serif" }}>+{lesson.xp} XP</span>
              <span style={{ fontSize:10, color:"rgba(255,255,255,.3)" }}>{lesson.items.length} items</span>
            </div>
          </div>
        </div>
        <div style={{ fontSize:done?20:16, color:done?"#00d4aa":"rgba(255,255,255,.22)", flexShrink:0, marginLeft:8 }}>{done?"✅":"→"}</div>
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [userName, setUserName]             = useStorage("userName","");
  const [completedLessons, setCompleted]    = useStorage("completedLessons",{});
  const [xpTotal, setXP]                    = useStorage("xpTotal",0);
  const [quizHistory, setQuizHistory]       = useStorage("quizHistory",[]);
  const [streak, setStreak]                 = useStorage("streak",0);
  const [lastActive, setLastActive]         = useStorage("lastActive","");

  const [screen, setScreen]     = useState(userName?"app":"onboard");
  const [nameInput, setName]    = useState("");
  const [tab, setTab]           = useState("learn");
  const [lessonId, setLessonId] = useState(null);
  const [step, setStep]         = useState(0);
  const [mode, setMode]         = useState("learn");
  const [flipped, setFlipped]   = useState(false);
  const [quizSet, setQuizSet]   = useState([]);
  const [qIdx, setQIdx]         = useState(0);
  const [qSel, setQSel]         = useState(null);
  const [qScore, setQScore]     = useState(0);
  const [qAnswers, setQAnswers] = useState([]);
  const [qDone, setQDone]       = useState(false);
  const [qType, setQType]       = useState("standard");
  const [resetOK, setResetOK]   = useState(false);

  useEffect(() => { SpeechEngine.init(); }, []);

  useEffect(() => {
    if (!userName) return;
    const today = new Date().toDateString();
    if (lastActive !== today) {
      const yesterday = new Date(Date.now()-86400000).toDateString();
      if (lastActive && lastActive !== yesterday) setStreak(0);
      setLastActive(today);
    }
  }, [userName]);

  const activeLesson = ALL_LESSONS.find(l => l.id === lessonId);
  const completedCount = Object.keys(completedLessons).length;
  const avgScore = quizHistory.length ? Math.round(quizHistory.reduce((a,q)=>a+q.pct,0)/quizHistory.length) : 0;
  const prof = getProfLabel(avgScore || Math.round((completedCount/ALL_LESSONS.length)*50));

  function openLesson(id) { setLessonId(id); setStep(0); setMode("learn"); setFlipped(false); setTab("lesson"); }

  function nextStep() {
    if (!activeLesson) return;
    if (mode==="learn") {
      if (step<activeLesson.items.length-1) { setStep(s=>s+1); setFlipped(false); }
      else { setMode("review"); setStep(0); setFlipped(false); }
    } else {
      if (step<activeLesson.items.length-1) { setStep(s=>s+1); setFlipped(false); }
      else {
        setMode("done");
        if (!completedLessons[lessonId]) {
          setCompleted(prev=>({...prev,[lessonId]:true}));
          setXP(prev=>prev+activeLesson.xp);
          setStreak(s=>s+1);
        }
      }
    }
  }

  function startQuiz(type) {
    const count = type==="exam"?25:12;
    setQuizSet(buildQuiz(Math.min(count,ALL_ITEMS.length)));
    setQIdx(0); setQSel(null); setQScore(0); setQAnswers([]); setQDone(false); setQType(type); setTab("quiz");
  }

  function answerQuiz(opt) {
    if (qSel!==null) return;
    setQSel(opt);
    const correct = opt===quizSet[qIdx].correct;
    const newScore = qScore+(correct?1:0);
    if (correct) SpeechEngine.speak(quizSet[qIdx].speak||quizSet[qIdx].question, 0.82);
    setQAnswers(prev=>[...prev,{q:quizSet[qIdx].question,selected:opt,correct:quizSet[qIdx].correct,isCorrect:correct}]);
    setTimeout(()=>{
      if (qIdx<quizSet.length-1) { setQIdx(i=>i+1); setQSel(null); }
      else {
        setQDone(true);
        const pct = Math.round((newScore/quizSet.length)*100);
        setQuizHistory(prev=>[...prev,{date:new Date().toLocaleDateString(),score:newScore,total:quizSet.length,pct,type}]);
      }
    },1100);
  }

  function resetAll() {
    setCompleted({}); setXP(0); setQuizHistory([]); setStreak(0); setLastActive(""); setResetOK(false);
  }

  const CSS = `
    @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@400;500;600&display=swap');
    *{box-sizing:border-box;margin:0;padding:0}
    body{background:#07070f;overscroll-behavior:none;-webkit-tap-highlight-color:transparent}
    ::-webkit-scrollbar{width:4px}::-webkit-scrollbar-track{background:#07070f}::-webkit-scrollbar-thumb{background:#1a1a28;border-radius:4px}
    @keyframes fadeUp{from{opacity:0;transform:translateY(28px)}to{opacity:1;transform:translateY(0)}}
    @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-11px)}}
    @keyframes slideUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
    @keyframes bounceIn{from{opacity:0;transform:scale(.88)}to{opacity:1;transform:scale(1)}}
    .slide{animation:slideUp .3s ease both}
    .bounce{animation:bounceIn .38s cubic-bezier(.34,1.56,.64,1) both}
    .topbar{background:rgba(7,7,15,.97);backdrop-filter:blur(28px);border-bottom:1px solid rgba(255,255,255,0.055);padding:11px 16px;display:flex;align-items:center;justify-content:space-between;position:sticky;top:0;z-index:100}
    .logo{font-family:'Syne',sans-serif;font-size:18px;font-weight:800;color:#00d4aa}.logo span{color:white}
    .bottom-nav{position:fixed;bottom:0;left:0;right:0;background:rgba(7,7,15,.97);backdrop-filter:blur(28px);border-top:1px solid rgba(255,255,255,0.055);display:flex;justify-content:space-around;padding:7px 0 env(safe-area-inset-bottom,12px);z-index:200}
    .nav-btn{background:none;border:none;color:rgba(255,255,255,.32);cursor:pointer;padding:7px 10px;border-radius:10px;display:flex;flex-direction:column;align-items:center;gap:3px;transition:color .2s,background .2s;min-width:56px;font-family:inherit;font-size:10px}
    .nav-btn.active{color:#00d4aa;background:rgba(0,212,170,.09)}
    .content{max-width:700px;margin:0 auto;padding:18px 14px 100px}
    .pbar{height:7px;background:rgba(255,255,255,.065);border-radius:4px;overflow:hidden}
    .pfill{height:100%;border-radius:4px;transition:width .85s ease}
    .flash-wrap{width:100%;max-width:420px;height:240px;perspective:1100px;cursor:pointer;margin:10px auto 0}
    .flash-inner{position:relative;width:100%;height:100%;transition:transform .52s cubic-bezier(.4,0,.2,1);transform-style:preserve-3d}
    .flash-inner.flipped{transform:rotateY(180deg)}
    .flash-face{position:absolute;width:100%;height:100%;backface-visibility:hidden;border-radius:20px;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:22px;text-align:center}
    .flash-front{background:linear-gradient(145deg,#0d0d1b,#141428);border:1.5px solid rgba(255,255,255,.08)}
    .flash-back{background:linear-gradient(145deg,#091f18,#071520);border:1.5px solid rgba(0,212,170,.28);transform:rotateY(180deg)}
    .qopt{background:rgba(255,255,255,.03);border:2px solid rgba(255,255,255,.08);border-radius:13px;padding:14px 16px;cursor:pointer;font-size:15px;color:white;font-family:inherit;text-align:left;transition:all .15s;width:100%;margin-bottom:9px;display:block}
    .qopt:hover:not(.correct):not(.wrong){border-color:rgba(0,212,170,.45);background:rgba(0,212,170,.06);transform:translateX(4px)}
    .qopt.correct{border-color:#00d4aa;background:rgba(0,212,170,.12)}
    .qopt.wrong{border-color:#ff6b6b;background:rgba(255,107,107,.1)}
    .kpi{background:#0d0d1b;border:1px solid rgba(255,255,255,.065);border-radius:15px;padding:16px}
    .dash{background:#0d0d1b;border:1px solid rgba(255,255,255,.065);border-radius:16px;padding:17px;margin-bottom:11px}
    .dash-t{font-family:'Syne',sans-serif;font-weight:700;font-size:14px;margin-bottom:13px}
    .btn-p{background:linear-gradient(135deg,#00d4aa,#06b6d4);border:none;color:#060610;border-radius:13px;padding:13px 22px;cursor:pointer;font-size:15px;font-weight:700;font-family:'Syne',sans-serif;transition:transform .15s,box-shadow .15s}
    .btn-p:hover{transform:translateY(-2px);box-shadow:0 7px 22px rgba(0,212,170,.28)}
    .btn-g{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);color:white;border-radius:13px;padding:13px 22px;cursor:pointer;font-size:15px;font-family:inherit;transition:background .2s}
    .btn-g:hover{background:rgba(255,255,255,.1)}
    .alpha-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:8px}
    .alpha-item{background:#0d0d1b;border:1px solid rgba(255,255,255,.065);border-radius:13px;padding:12px 8px;text-align:center;cursor:pointer;transition:border-color .2s,transform .15s}
    .alpha-item:hover{border-color:rgba(0,212,170,.4);transform:scale(1.06)}
    .phonics-card{background:#0d0d1b;border:1px solid rgba(255,255,255,.065);border-radius:15px;padding:16px;margin-bottom:10px}
    .word-chip{background:rgba(167,139,250,.1);border:1px solid rgba(167,139,250,.25);border-radius:8px;padding:4px 11px;color:#a78bfa;font-size:13px;cursor:pointer;font-family:'Syne',sans-serif;font-weight:700;transition:background .2s;display:inline-block}
    .word-chip:hover{background:rgba(167,139,250,.22)}
    .empty{background:#0d0d1b;border:1px solid rgba(255,255,255,.055);border-radius:13px;padding:20px;text-align:center;color:rgba(255,255,255,.33);font-size:14px;margin-bottom:9px}
    .divider{display:flex;align-items:center;gap:10px;margin:18px 0 11px}
    .divline{flex:1;height:1px;background:rgba(255,255,255,.055)}
    .rec{border:1px solid;border-radius:12px;padding:12px 15px;margin-bottom:9px}
    .save-pill{display:inline-flex;align-items:center;gap:5px;font-size:11px;color:#00d4aa;background:rgba(0,212,170,.09);border:1px solid rgba(0,212,170,.2);border-radius:20px;padding:3px 10px}
    .ob-input{background:rgba(255,255,255,.04);border:2px solid rgba(0,212,170,.2);border-radius:14px;color:white;font-size:18px;padding:14px 18px;width:100%;outline:none;font-family:inherit;transition:border-color .2s;margin-bottom:12px}
    .ob-input:focus{border-color:#00d4aa}
    .ob-input::placeholder{color:rgba(255,255,255,.2)}
  `;

  // ── ONBOARD ────────────────────────────────────────────────────────────────
  if (screen==="onboard") return (
    <div style={{ minHeight:"100vh", background:"#07070f", display:"flex", alignItems:"center", justifyContent:"center", padding:20, fontFamily:"'DM Sans',sans-serif", color:"white", position:"relative", overflow:"hidden" }}>
      <style>{CSS}</style>
      <div style={{ position:"absolute", width:420, height:420, borderRadius:"50%", background:"radial-gradient(circle,rgba(0,212,170,.07) 0%,transparent 70%)", top:"-8%", left:"-8%", pointerEvents:"none" }}/>
      <div style={{ position:"absolute", width:300, height:300, borderRadius:"50%", background:"radial-gradient(circle,rgba(167,139,250,.06) 0%,transparent 70%)", bottom:"5%", right:"5%", pointerEvents:"none" }}/>
      <div style={{ maxWidth:460, width:"100%", textAlign:"center", animation:"fadeUp .65s ease both" }}>
        <div style={{ fontSize:78, animation:"float 4s ease-in-out infinite", display:"inline-block", marginBottom:18 }}>🇩🇪</div>
        <h1 style={{ fontFamily:"'Syne',sans-serif", fontSize:"clamp(38px,8vw,58px)", fontWeight:800, lineHeight:1.05, background:"linear-gradient(135deg,#00d4aa 0%,#06b6d4 50%,#a78bfa 100%)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", marginBottom:8 }}>DeutschPro</h1>
        <p style={{ color:"#00d4aa", fontSize:16, marginBottom:7 }}>Your complete German tutor — from absolute zero</p>
        <p style={{ color:"rgba(255,255,255,.38)", fontSize:13, lineHeight:1.7, marginBottom:34 }}>
          Alphabet · Phonics · Grammar · Vocabulary · Pronunciation<br/>
          <strong style={{ color:"#00d4aa" }}>💾 Everything saves automatically — your progress is permanent.</strong>
        </p>
        <label style={{ display:"block", textAlign:"left", color:"rgba(255,255,255,.4)", fontSize:11, textTransform:"uppercase", letterSpacing:1.2, marginBottom:8 }}>Your name</label>
        <input className="ob-input" placeholder="e.g. Deric" autoFocus value={nameInput} onChange={e=>setName(e.target.value)}
          onFocus={e=>e.target.style.borderColor="#00d4aa"} onBlur={e=>e.target.style.borderColor="rgba(0,212,170,.2)"}
          onKeyDown={e=>{ if(e.key==="Enter"&&nameInput.trim()){setUserName(nameInput.trim());setScreen("app");}}} />
        <button className="btn-p" style={{ width:"100%", fontSize:17 }} disabled={!nameInput.trim()} onClick={()=>{if(nameInput.trim()){setUserName(nameInput.trim());setScreen("app");}}}>
          Lass uns beginnen! 🚀
        </button>
        <div style={{ display:"flex", flexWrap:"wrap", gap:7, justifyContent:"center", marginTop:24 }}>
          {["Alphabet & Sounds","Phonics Rules","Grammar Basics","Vocabulary","Audio Pronunciation","Quizzes & Exams","Progress Saved Forever"].map(f=>(
            <span key={f} style={{ background:"rgba(255,255,255,.04)", border:"1px solid rgba(255,255,255,.08)", borderRadius:20, padding:"4px 11px", fontSize:11, color:"rgba(255,255,255,.38)" }}>{f}</span>
          ))}
        </div>
      </div>
    </div>
  );

  // ── MAIN APP ───────────────────────────────────────────────────────────────
  return (
    <div style={{ minHeight:"100vh", background:"#07070f", fontFamily:"'DM Sans',sans-serif", color:"white" }}>
      <style>{CSS}</style>

      {/* TOPBAR */}
      <header className="topbar">
        <div>
          <div className="logo">Deutsch<span>Pro</span></div>
          <div style={{ fontSize:11, color:"rgba(255,255,255,.32)", marginTop:1 }}>Guten Tag, {userName}! 👋</div>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:12 }}>
          <div className="save-pill">💾 Saved</div>
          <div style={{ textAlign:"center" }}>
            <div style={{ fontSize:9, color:"rgba(255,255,255,.28)", textTransform:"uppercase", letterSpacing:.5 }}>XP</div>
            <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:15, color:"#f59e0b" }}>⭐{xpTotal}</div>
          </div>
          <div style={{ textAlign:"center" }}>
            <div style={{ fontSize:9, color:"rgba(255,255,255,.28)", textTransform:"uppercase", letterSpacing:.5 }}>Streak</div>
            <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:15, color:"#f97316" }}>🔥{streak}</div>
          </div>
        </div>
      </header>

      <div className="content">

        {/* ── LESSON VIEW ────────────────────────────────────────────────── */}
        {tab==="lesson" && activeLesson && (
          <div className="slide">
            <button className="btn-g" style={{ padding:"7px 14px", fontSize:13, marginBottom:16 }} onClick={()=>setTab("learn")}>← Back</button>
            <div style={{ display:"flex", gap:13, alignItems:"flex-start", marginBottom:6 }}>
              <span style={{ fontSize:34 }}>{activeLesson.emoji}</span>
              <div>
                <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:19 }}>{activeLesson.title}</div>
                <div style={{ fontSize:12, color:"rgba(255,255,255,.4)", marginTop:3, lineHeight:1.5 }}>{activeLesson.desc}</div>
                <div style={{ display:"flex", gap:8, marginTop:7, flexWrap:"wrap", alignItems:"center" }}>
                  <span style={{ borderRadius:20, padding:"3px 10px", fontSize:11, fontWeight:600, color:getLvlColor(activeLesson.level), background:getLvlColor(activeLesson.level)+"22" }}>{activeLesson.level}</span>
                  <span style={{ background:"linear-gradient(135deg,#f59e0b,#f97316)", color:"#060610", fontWeight:700, borderRadius:20, padding:"3px 10px", fontSize:11, fontFamily:"'Syne',sans-serif" }}>+{activeLesson.xp} XP</span>
                  {completedLessons[lessonId] && <span style={{ fontSize:11, color:"#00d4aa" }}>✅ Done</span>}
                </div>
              </div>
            </div>

            {mode!=="done" && (
              <div style={{ margin:"14px 0" }}>
                <div style={{ display:"flex", justifyContent:"space-between", fontSize:12, color:"rgba(255,255,255,.38)", marginBottom:7 }}>
                  <span>{mode==="learn"?"📖 Learn":"🔄 Review"}</span>
                  <span>{step+1} / {activeLesson.items.length}</span>
                </div>
                <div className="pbar"><div className="pfill" style={{ width:`${((step+1)/activeLesson.items.length)*100}%`, background:activeLesson.color }}/></div>
              </div>
            )}

            {mode==="done" ? (
              <div style={{ textAlign:"center", padding:"40px 0" }} className="bounce">
                <div style={{ fontSize:70, marginBottom:14 }}>🎉</div>
                <div style={{ fontFamily:"'Syne',sans-serif", fontSize:24, fontWeight:800 }}>Ausgezeichnet, {userName}!</div>
                <div style={{ color:"rgba(255,255,255,.42)", margin:"9px 0 4px" }}>Lesson complete!</div>
                <div style={{ fontSize:42, fontWeight:800, fontFamily:"'Syne',sans-serif", color:"#f59e0b", marginBottom:24 }}>+{activeLesson.xp} XP 🏆</div>
                <div style={{ display:"flex", gap:11, justifyContent:"center", flexWrap:"wrap" }}>
                  <button className="btn-g" onClick={()=>setTab("learn")}>More Lessons</button>
                  <button className="btn-p" onClick={()=>startQuiz("standard")}>Take Quiz 🧠</button>
                </div>
              </div>
            ):(
              <>
                <div className="flash-wrap" onClick={()=>setFlipped(f=>!f)}>
                  <div className={`flash-inner ${flipped?"flipped":""}`}>
                    <div className="flash-face flash-front">
                      <div style={{ fontSize:10, color:"rgba(255,255,255,.26)", textTransform:"uppercase", letterSpacing:1, marginBottom:12 }}>German</div>
                      <div style={{ fontFamily:"'Syne',sans-serif", fontSize:Math.min(26, Math.max(16, 400/activeLesson.items[step].de.length))+"px", fontWeight:800, color:activeLesson.color, lineHeight:1.25, marginBottom:10 }}>
                        {activeLesson.items[step].de}
                      </div>
                      {activeLesson.items[step].extra && (
                        <div style={{ fontSize:11, color:"rgba(255,255,255,.26)", marginBottom:12, fontStyle:"italic", lineHeight:1.4 }}>{activeLesson.items[step].extra}</div>
                      )}
                      <div style={{ display:"flex", gap:8, flexWrap:"wrap", justifyContent:"center" }}>
                        <SpeakBtn text={activeLesson.items[step].speak} />
                        <SpeakBtn text={activeLesson.items[step].speakSlow} slow />
                      </div>
                      <div style={{ marginTop:13, color:"rgba(255,255,255,.16)", fontSize:11 }}>Tap to flip ✨</div>
                    </div>
                    <div className="flash-face flash-back">
                      <div style={{ fontSize:10, color:"rgba(0,212,170,.55)", textTransform:"uppercase", letterSpacing:1, marginBottom:10 }}>English</div>
                      <div style={{ fontFamily:"'Syne',sans-serif", fontSize:18, fontWeight:700, lineHeight:1.4, marginBottom:12 }}>{activeLesson.items[step].en}</div>
                      <div style={{ fontSize:12, color:"rgba(255,255,255,.45)", fontStyle:"italic", lineHeight:1.6 }}>{activeLesson.items[step].example}</div>
                    </div>
                  </div>
                </div>

                <div style={{ background:"rgba(255,255,255,.025)", border:"1px solid rgba(255,255,255,.05)", borderRadius:13, padding:"12px 15px", marginTop:14 }}>
                  <div style={{ fontSize:10, color:"rgba(255,255,255,.26)", textTransform:"uppercase", letterSpacing:.8, marginBottom:5 }}>Example sentence</div>
                  <div style={{ fontSize:14, color:"rgba(255,255,255,.62)", fontStyle:"italic", marginBottom:9, lineHeight:1.55 }}>{activeLesson.items[step].example}</div>
                  <div style={{ display:"flex", gap:8 }}>
                    <SpeakBtn text={activeLesson.items[step].speak} size="sm" />
                    <SpeakBtn text={activeLesson.items[step].speakSlow} slow size="sm" />
                  </div>
                </div>

                <div style={{ display:"flex", gap:11, marginTop:16, justifyContent:"center" }}>
                  {step>0 && <button className="btn-g" onClick={()=>{setStep(s=>s-1);setFlipped(false);}}>← Prev</button>}
                  <button className="btn-p" style={{ flex:1, maxWidth:210 }} onClick={nextStep}>
                    {step<activeLesson.items.length-1?"Next →":mode==="learn"?"Review 🔄":"Complete ✅"}
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {/* ── LEARN TAB ──────────────────────────────────────────────────── */}
        {tab==="learn" && (
          <div className="slide">
            <div style={{ marginBottom:20 }}>
              <div style={{ fontFamily:"'Syne',sans-serif", fontSize:22, fontWeight:800 }}>Hallo, {userName}! 🇩🇪</div>
              <div style={{ color:"rgba(255,255,255,.38)", fontSize:13, marginTop:3 }}>{completedCount}/{ALL_LESSONS.length} lessons · {xpTotal} XP · 💾 auto-saved</div>
              <div className="pbar" style={{ marginTop:10 }}><div className="pfill" style={{ width:`${(completedCount/ALL_LESSONS.length)*100}%`, background:"linear-gradient(90deg,#00d4aa,#06b6d4)" }}/></div>
            </div>

            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:22 }}>
              {[{label:"Quick Quiz",sub:"12 questions",emoji:"🧠",action:()=>startQuiz("standard"),c:"#a78bfa"},
                {label:"Full Exam",sub:"25 questions · Graded",emoji:"📝",action:()=>startQuiz("exam"),c:"#f97316"}].map(a=>(
                <button key={a.label} onClick={a.action}
                  style={{ background:a.c+"12", border:`1px solid ${a.c}44`, borderRadius:15, padding:"15px 13px", cursor:"pointer", textAlign:"left", transition:"transform .15s" }}
                  onMouseEnter={e=>e.currentTarget.style.transform="scale(1.02)"} onMouseLeave={e=>e.currentTarget.style.transform="scale(1)"}>
                  <span style={{ fontSize:24, display:"block", marginBottom:7 }}>{a.emoji}</span>
                  <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, color:"white", fontSize:14 }}>{a.label}</div>
                  <div style={{ color:"rgba(255,255,255,.36)", fontSize:12, marginTop:2 }}>{a.sub}</div>
                </button>
              ))}
            </div>

            <div className="divider">
              <span style={{ borderRadius:20, padding:"3px 11px", fontSize:12, fontWeight:600, color:"#00d4aa", background:"#00d4aa22" }}>Foundation</span>
              <div className="divline"/>
              <span style={{ fontSize:11, color:"rgba(255,255,255,.26)", whiteSpace:"nowrap" }}>Start here</span>
            </div>
            <div style={{ background:"rgba(0,212,170,.05)", border:"1px solid rgba(0,212,170,.13)", borderRadius:13, padding:"11px 14px", marginBottom:13, fontSize:13, color:"rgba(255,255,255,.52)", lineHeight:1.6 }}>
              🎓 <strong style={{ color:"#00d4aa" }}>Brand new to German? Start here.</strong> Alphabet → Phonics → Articles → Numbers, before any vocabulary.
            </div>
            {FOUNDATIONS.map(l=><LessonCard key={l.id} lesson={l} done={!!completedLessons[l.id]} onClick={()=>openLesson(l.id)}/>)}

            {["A1","A2","B1","B2"].map(lvl=>{
              const lvlL = LESSONS.filter(l=>l.level===lvl);
              if (!lvlL.length) return null;
              return (
                <div key={lvl}>
                  <div className="divider">
                    <span style={{ borderRadius:20, padding:"3px 11px", fontSize:12, fontWeight:600, color:getLvlColor(lvl), background:getLvlColor(lvl)+"22" }}>{lvl}</span>
                    <div className="divline"/>
                  </div>
                  {lvlL.map(l=><LessonCard key={l.id} lesson={l} done={!!completedLessons[l.id]} onClick={()=>openLesson(l.id)}/>)}
                </div>
              );
            })}
          </div>
        )}

        {/* ── SOUNDS TAB ─────────────────────────────────────────────────── */}
        {tab==="sounds" && (
          <div className="slide">
            <div style={{ fontFamily:"'Syne',sans-serif", fontSize:22, fontWeight:800, marginBottom:4 }}>Pronunciation Studio 🔊</div>
            <div style={{ color:"rgba(255,255,255,.38)", fontSize:13, marginBottom:20, lineHeight:1.65 }}>
              Tap any tile or word to hear it. Use Slow for careful pronunciation. German is phonetically consistent — learn the rules once and you can read everything.
            </div>

            <div className="dash" style={{ marginBottom:13 }}>
              <div className="dash-t">🔤 The German Alphabet — 30 Letters</div>
              <div className="alpha-grid">
                {ALPHABET.map(a=>(
                  <div key={a.letter} className="alpha-item" onClick={()=>SpeechEngine.speak(a.word,0.75)}>
                    <div style={{ fontFamily:"'Syne',sans-serif", fontSize:18, fontWeight:800, color:"#00d4aa" }}>{a.letter}</div>
                    <div style={{ fontSize:10, color:"rgba(255,255,255,.4)", marginTop:3 }}>{a.sound}</div>
                    <div style={{ fontSize:9, color:"rgba(255,255,255,.2)", marginTop:1 }}>{a.ipa}</div>
                    <div style={{ fontSize:10, color:"rgba(255,255,255,.32)", marginTop:4 }}>{a.word}</div>
                  </div>
                ))}
              </div>
              <div style={{ textAlign:"center", fontSize:11, color:"rgba(255,255,255,.22)", marginTop:9 }}>Tap any tile to hear the example word 🔊</div>
            </div>

            <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:15, marginBottom:12 }}>🎵 Pronunciation Rules (14 rules)</div>
            {PHONICS.map(p=>(
              <div key={p.pattern} className="phonics-card">
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:9 }}>
                  <div>
                    <div style={{ fontFamily:"'Syne',sans-serif", fontSize:22, fontWeight:800, color:"#a78bfa" }}>{p.pattern}</div>
                    <div style={{ fontSize:13, color:"#00d4aa", marginTop:2 }}>→ sounds like <strong>"{p.pronunciation}"</strong></div>
                  </div>
                  <SpeakBtn text={p.words[0].de} />
                </div>
                <div style={{ fontSize:12, color:"rgba(255,255,255,.4)", fontStyle:"italic", marginBottom:10, lineHeight:1.5 }}>💡 {p.tip}</div>
                <div style={{ display:"flex", gap:7, flexWrap:"wrap" }}>
                  {p.words.map(w=>(
                    <button key={w.de} className="word-chip" onClick={()=>SpeechEngine.speak(w.de,0.75)}>
                      {w.de} <span style={{ fontSize:10, color:"rgba(255,255,255,.38)", fontFamily:"inherit", fontWeight:400 }}>= {w.en}</span> 🔊
                    </button>
                  ))}
                </div>
              </div>
            ))}

            <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:15, margin:"18px 0 12px" }}>🗣️ Practice Sentences — Listen & Repeat</div>
            {[
              { de:"Ich spreche ein bisschen Deutsch.", en:"I speak a little German." },
              { de:"Wie heißen Sie? Ich heiße Deric.", en:"What is your name? My name is Deric." },
              { de:"Der Zug kommt um acht Uhr an.", en:"The train arrives at eight o'clock." },
              { de:"Heute ist das Wetter sehr schön.", en:"Today the weather is very beautiful." },
              { de:"Können Sie das bitte wiederholen?", en:"Can you please repeat that?" },
              { de:"Ich lerne jeden Tag ein bisschen Deutsch.", en:"I learn a little German every day." },
              { de:"Entschuldigung, wo ist die nächste U-Bahn?", en:"Excuse me, where is the nearest metro?" },
              { de:"Das schmeckt wirklich sehr lecker!", en:"That really tastes very delicious!" },
              { de:"Ich verstehe das nicht. Können Sie langsamer sprechen?", en:"I don't understand that. Can you speak slower?" },
              { de:"Mit freundlichen Grüßen, Deric.", en:"Kind regards, Deric. (email closing)" },
            ].map((s,i)=>(
              <div key={i} style={{ background:"rgba(255,255,255,.025)", border:"1px solid rgba(255,255,255,.055)", borderRadius:13, padding:"13px 15px", marginBottom:9 }}>
                <div style={{ fontFamily:"'Syne',sans-serif", fontSize:14, fontWeight:700, color:"#06b6d4", marginBottom:4 }}>{s.de}</div>
                <div style={{ fontSize:12, color:"rgba(255,255,255,.36)", marginBottom:9 }}>{s.en}</div>
                <div style={{ display:"flex", gap:8 }}>
                  <SpeakBtn text={s.de} size="sm" />
                  <SpeakBtn text={s.de} slow size="sm" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── QUIZ TAB ───────────────────────────────────────────────────── */}
        {tab==="quiz" && (
          <div className="slide">
            {qDone?(
              <div>
                <div style={{ textAlign:"center", paddingBottom:22 }}>
                  <div style={{ fontSize:60, marginBottom:12 }}>{qScore/quizSet.length>=.8?"🏆":qScore/quizSet.length>=.5?"👍":"📚"}</div>
                  <div style={{ fontFamily:"'Syne',sans-serif", fontSize:24, fontWeight:800 }}>{qType==="exam"?"Exam Results":"Quiz Complete!"}</div>
                  <div style={{ fontSize:50, fontWeight:800, fontFamily:"'Syne',sans-serif", marginTop:9, color:qScore/quizSet.length>=.8?"#00d4aa":qScore/quizSet.length>=.5?"#f59e0b":"#ff6b6b" }}>
                    {Math.round((qScore/quizSet.length)*100)}%
                  </div>
                  <div style={{ color:"rgba(255,255,255,.42)", marginTop:4 }}>{qScore} / {quizSet.length} correct</div>
                  {qType==="exam" && <div style={{ marginTop:13 }}><span style={{ background:prof.color+"22", color:prof.color, padding:"7px 17px", borderRadius:20, fontSize:13, fontWeight:600 }}>{prof.label}</span></div>}
                  <div style={{ marginTop:10, fontSize:11, color:"rgba(255,255,255,.28)" }}>💾 Result saved to your history</div>
                </div>
                <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:15, marginBottom:11 }}>Answer Review</div>
                {qAnswers.map((a,i)=>(
                  <div key={i} style={{ background:a.isCorrect?"rgba(0,212,170,.07)":"rgba(255,107,107,.07)", border:`1px solid ${a.isCorrect?"#00d4aa33":"#ff6b6b33"}`, borderRadius:13, padding:"12px 15px", marginBottom:8, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                    <div>
                      <div style={{ fontWeight:600, fontSize:14 }}>{a.q}</div>
                      {!a.isCorrect && <div style={{ color:"rgba(255,255,255,.36)", fontSize:12, marginTop:2 }}>You: {a.selected}</div>}
                      <div style={{ color:"#00d4aa", fontSize:12, marginTop:2 }}>✓ {a.correct}</div>
                    </div>
                    <span style={{ fontSize:20 }}>{a.isCorrect?"✅":"❌"}</span>
                  </div>
                ))}
                <div style={{ display:"flex", gap:11, marginTop:16 }}>
                  <button className="btn-g" style={{ flex:1 }} onClick={()=>setTab("learn")}>Lessons</button>
                  <button className="btn-p" style={{ flex:1 }} onClick={()=>startQuiz(qType)}>Try Again</button>
                </div>
              </div>
            ):quizSet.length>0?(
              <div>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
                  <div>
                    <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:18 }}>{qType==="exam"?"📝 Full Exam":"🧠 Quick Quiz"}</div>
                    <div style={{ color:"rgba(255,255,255,.36)", fontSize:12, marginTop:2 }}>Q {qIdx+1} of {quizSet.length}</div>
                  </div>
                  <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:22, color:"#00d4aa" }}>{qScore}pts</div>
                </div>
                <div className="pbar" style={{ marginBottom:22 }}><div className="pfill" style={{ width:`${(qIdx/quizSet.length)*100}%`, background:"linear-gradient(90deg,#00d4aa,#a78bfa)" }}/></div>

                <div style={{ background:"#0d0d1b", border:"2px solid rgba(0,212,170,.18)", borderRadius:20, padding:"22px 18px", marginBottom:18, textAlign:"center" }}>
                  <div style={{ fontSize:11, color:"rgba(255,255,255,.28)", textTransform:"uppercase", letterSpacing:1, marginBottom:10 }}>What does this mean in English?</div>
                  <div style={{ fontFamily:"'Syne',sans-serif", fontSize:28, fontWeight:800, color:"#00d4aa", marginBottom:10, lineHeight:1.3 }}>{quizSet[qIdx].question}</div>
                  <div style={{ display:"flex", gap:8, justifyContent:"center" }}>
                    <span style={{ fontSize:11, color:"rgba(255,255,255,.26)", background:"rgba(255,255,255,.05)", borderRadius:8, padding:"3px 9px" }}>{quizSet[qIdx].level}</span>
                    <SpeakBtn text={quizSet[qIdx].speak||quizSet[qIdx].question} size="sm" />
                  </div>
                </div>

                {quizSet[qIdx].options.map(opt=>{
                  let cls="qopt";
                  if (qSel!==null){ if(opt===quizSet[qIdx].correct)cls+=" correct"; else if(opt===qSel)cls+=" wrong"; }
                  return(
                    <button key={opt} className={cls} onClick={()=>answerQuiz(opt)}>
                      {qSel!==null&&opt===quizSet[qIdx].correct&&"✓ "}
                      {qSel!==null&&opt===qSel&&opt!==quizSet[qIdx].correct&&"✗ "}
                      {opt}
                    </button>
                  );
                })}

                {qSel!==null&&quizSet[qIdx].example&&(
                  <div style={{ marginTop:9, padding:"12px 14px", background:"rgba(255,255,255,.025)", borderRadius:12, border:"1px solid rgba(255,255,255,.05)", color:"rgba(255,255,255,.52)", fontSize:13, fontStyle:"italic" }}>
                    💡 {quizSet[qIdx].example}
                  </div>
                )}
              </div>
            ):(
              <div style={{ textAlign:"center", padding:"55px 16px" }}>
                <div style={{ fontSize:58, marginBottom:14 }}>🧠</div>
                <div style={{ fontFamily:"'Syne',sans-serif", fontSize:22, fontWeight:700 }}>Test Your German</div>
                <div style={{ color:"rgba(255,255,255,.36)", marginTop:7, marginBottom:26 }}>All results are saved to your history permanently</div>
                <div style={{ display:"flex", gap:11, justifyContent:"center", flexWrap:"wrap" }}>
                  <button onClick={()=>startQuiz("standard")} style={{ background:"rgba(167,139,250,.1)", border:"1px solid rgba(167,139,250,.28)", color:"white", borderRadius:13, padding:"14px 22px", cursor:"pointer", fontSize:14, fontFamily:"inherit" }}>🧠 Quick Quiz (12Q)</button>
                  <button onClick={()=>startQuiz("exam")} style={{ background:"rgba(249,115,22,.1)", border:"1px solid rgba(249,115,22,.28)", color:"white", borderRadius:13, padding:"14px 22px", cursor:"pointer", fontSize:14, fontFamily:"inherit" }}>📝 Full Exam (25Q)</button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── PORTFOLIO TAB ──────────────────────────────────────────────── */}
        {tab==="portfolio" && (
          <div className="slide">
            <div style={{ fontFamily:"'Syne',sans-serif", fontSize:22, fontWeight:800, marginBottom:3 }}>{userName}'s Portfolio 🏅</div>
            <div style={{ color:"rgba(255,255,255,.36)", fontSize:13, marginBottom:18 }}>Permanently saved · Never resets unless you choose</div>

            <div style={{ background:"linear-gradient(135deg,#091f18,#071520)", border:"1px solid rgba(0,212,170,.28)", borderRadius:20, padding:20, marginBottom:16, position:"relative", overflow:"hidden" }}>
              <div style={{ position:"absolute", top:-16, right:-16, fontSize:88, opacity:.055, pointerEvents:"none" }}>🇩🇪</div>
              <div style={{ fontSize:11, color:"rgba(0,212,170,.62)", textTransform:"uppercase", letterSpacing:1, marginBottom:5 }}>Your Level</div>
              <div style={{ fontFamily:"'Syne',sans-serif", fontSize:22, fontWeight:800, color:prof.color }}>{prof.label}</div>
              <div style={{ color:"rgba(255,255,255,.36)", fontSize:12, marginTop:3 }}>{quizHistory.length} quizzes · {completedCount} lessons done</div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:9, marginTop:14 }}>
                {[{l:"Avg Score",v:avgScore+"%",c:"#00d4aa"},{l:"Total XP",v:xpTotal,c:"#f59e0b"},{l:"Streak",v:"🔥"+streak,c:"#f97316"}].map(s=>(
                  <div key={s.l} style={{ background:"rgba(0,0,0,.35)", borderRadius:11, padding:10, textAlign:"center" }}>
                    <div style={{ fontSize:10, color:"rgba(255,255,255,.3)", textTransform:"uppercase", letterSpacing:.4, marginBottom:3 }}>{s.l}</div>
                    <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:18, color:s.c }}>{s.v}</div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:15, marginBottom:11 }}>Completed Lessons</div>
            {Object.keys(completedLessons).length===0
              ?<div className="empty">Complete your first lesson to build your portfolio! 🎯</div>
              :ALL_LESSONS.filter(l=>completedLessons[l.id]).map(l=>(
                <div key={l.id} style={{ background:"#0d0d1b", border:`1px solid ${l.color}44`, borderRadius:13, padding:"12px 16px", marginBottom:8, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <div style={{ display:"flex", alignItems:"center", gap:11 }}>
                    <span style={{ fontSize:21 }}>{l.emoji}</span>
                    <div>
                      <div style={{ fontWeight:600, fontSize:14 }}>{l.title}</div>
                      <div style={{ fontSize:11, color:"rgba(255,255,255,.36)", marginTop:2 }}>{l.items.length} items · {l.level}</div>
                    </div>
                  </div>
                  <div style={{ display:"flex", gap:7, alignItems:"center" }}>
                    <span style={{ background:"linear-gradient(135deg,#f59e0b,#f97316)", color:"#060610", fontWeight:700, borderRadius:20, padding:"2px 9px", fontSize:11, fontFamily:"'Syne',sans-serif" }}>+{l.xp} XP</span>
                    <span style={{ fontSize:18 }}>✅</span>
                  </div>
                </div>
              ))
            }

            <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:15, margin:"18px 0 11px" }}>Quiz History</div>
            {quizHistory.length===0
              ?<div className="empty">No quizzes yet — go test yourself! 🧠</div>
              :[...quizHistory].reverse().map((q,i)=>(
                <div key={i} style={{ background:"#0d0d1b", border:"1px solid rgba(255,255,255,.065)", borderRadius:13, padding:"12px 16px", marginBottom:8, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <div>
                    <div style={{ fontWeight:600, fontSize:14 }}>{q.type==="exam"?"📝 Exam":"🧠 Quiz"} · {q.date}</div>
                    <div style={{ fontSize:11, color:"rgba(255,255,255,.36)", marginTop:2 }}>{q.score}/{q.total} correct</div>
                  </div>
                  <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:21, color:q.pct>=80?"#00d4aa":q.pct>=50?"#f59e0b":"#ff6b6b" }}>{q.pct}%</div>
                </div>
              ))
            }

            <div style={{ marginTop:28, background:"rgba(255,107,107,.05)", border:"1px solid rgba(255,107,107,.17)", borderRadius:14, padding:16 }}>
              <div style={{ fontWeight:600, color:"#ff6b6b", marginBottom:5, fontSize:14 }}>⚠️ Reset Progress</div>
              <div style={{ fontSize:12, color:"rgba(255,255,255,.38)", marginBottom:12, lineHeight:1.5 }}>Erases ALL progress: lessons, XP, streak, quiz history. Cannot be undone.</div>
              {!resetOK
                ?<button onClick={()=>setResetOK(true)} style={{ background:"rgba(255,107,107,.1)", border:"1px solid rgba(255,107,107,.28)", color:"#ff6b6b", borderRadius:10, padding:"9px 18px", cursor:"pointer", fontSize:13, fontFamily:"inherit" }}>Reset All Progress</button>
                :<div style={{ display:"flex", gap:10 }}>
                  <button onClick={resetAll} style={{ background:"#ff6b6b", border:"none", color:"white", borderRadius:10, padding:"9px 18px", cursor:"pointer", fontSize:13, fontWeight:700, fontFamily:"inherit" }}>Yes, Reset Everything</button>
                  <button onClick={()=>setResetOK(false)} className="btn-g" style={{ padding:"9px 18px", fontSize:13 }}>Cancel</button>
                </div>
              }
            </div>
          </div>
        )}

        {/* ── DASHBOARD TAB ──────────────────────────────────────────────── */}
        {tab==="dashboard" && (
          <div className="slide">
            <div style={{ fontFamily:"'Syne',sans-serif", fontSize:22, fontWeight:800, marginBottom:3 }}>Intelligence Panel 📊</div>
            <div style={{ color:"rgba(255,255,255,.36)", fontSize:13, marginBottom:18 }}>{userName}'s analytics · all data persisted locally</div>

            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:12 }}>
              {[
                {l:"Proficiency",v:avgScore||Math.round((completedCount/ALL_LESSONS.length)*55),u:"%",c:"#00d4aa",i:"🎯"},
                {l:"Total XP",v:xpTotal,u:"",c:"#f59e0b",i:"⭐"},
                {l:"Lessons Done",v:`${completedCount}/${ALL_LESSONS.length}`,u:"",c:"#06b6d4",i:"✅"},
                {l:"Quizzes Taken",v:quizHistory.length,u:"",c:"#a78bfa",i:"🧠"},
              ].map(k=>(
                <div key={k.l} className="kpi">
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:7, fontSize:19 }}>{k.i}<span style={{ fontSize:9, color:"rgba(255,255,255,.2)", alignSelf:"center", textTransform:"uppercase", letterSpacing:.5 }}>KPI</span></div>
                  <div style={{ fontFamily:"'Syne',sans-serif", fontSize:26, fontWeight:800, color:k.c }}>{k.v}<span style={{ fontSize:14, color:"rgba(255,255,255,.26)" }}>{k.u}</span></div>
                  <div style={{ fontSize:11, color:"rgba(255,255,255,.36)", marginTop:3 }}>{k.l}</div>
                </div>
              ))}
            </div>

            <div className="dash">
              <div className="dash-t">🏆 CEFR Level Tracker</div>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:9 }}>
                {[["Foundation","#00d4aa"],["A1","#06b6d4"],["A2","#84cc16"],["B1","#a78bfa"],["B2","#f97316"],["C1","#ec4899"]].map(([l,c])=>{
                  const isActive = prof.label.startsWith(l)||(l==="Foundation"&&prof.label.includes("Foundation"));
                  return(
                    <div key={l} style={{ flex:1, textAlign:"center" }}>
                      <div style={{ height:7, borderRadius:4, margin:"0 2px", background:isActive?c:"rgba(255,255,255,.07)", transition:"background .5s" }}/>
                      <div style={{ fontSize:l==="Foundation"?8:9, marginTop:5, color:isActive?c:"rgba(255,255,255,.2)", fontWeight:isActive?700:400 }}>{l==="Foundation"?"Fund.":l}</div>
                    </div>
                  );
                })}
              </div>
              <div style={{ textAlign:"center", fontFamily:"'Syne',sans-serif", fontWeight:700, color:prof.color, fontSize:15 }}>{prof.label}</div>
            </div>

            <div className="dash">
              <div className="dash-t">📚 Lesson Mastery</div>
              {ALL_LESSONS.map(l=>(
                <div key={l.id} style={{ marginBottom:11 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5, fontSize:12, color:"rgba(255,255,255,.52)" }}>
                    <span>{l.emoji} {l.title}</span>
                    <span style={{ color:completedLessons[l.id]?l.color:"rgba(255,255,255,.2)", fontWeight:600 }}>{completedLessons[l.id]?"100%":"0%"}</span>
                  </div>
                  <div className="pbar"><div className="pfill" style={{ width:completedLessons[l.id]?"100%":"0%", background:l.color }}/></div>
                </div>
              ))}
            </div>

            <div className="dash">
              <div className="dash-t">📈 Score Trend</div>
              {quizHistory.length===0
                ?<div style={{ textAlign:"center", padding:"18px", color:"rgba(255,255,255,.26)", fontSize:13 }}>Take quizzes to see your trend!</div>
                :<>
                  <div style={{ display:"flex", alignItems:"flex-end", gap:5, height:105, marginBottom:8, padding:"0 3px" }}>
                    {quizHistory.map((q,i)=>(
                      <div key={i} style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:3, height:"100%", justifyContent:"flex-end" }}>
                        <div style={{ fontSize:9, color:"rgba(255,255,255,.3)" }}>{q.pct}%</div>
                        <div style={{ width:"100%", minHeight:4, height:Math.max(q.pct,4)+"px", borderRadius:"4px 4px 0 0", background:q.pct>=80?"#00d4aa":q.pct>=50?"#f59e0b":"#ff6b6b", transition:"height .7s ease" }}/>
                        <div style={{ fontSize:9 }}>{q.type==="exam"?"📝":"🧠"}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{ display:"flex", justifyContent:"space-between", fontSize:10, color:"rgba(255,255,255,.26)" }}>
                    <span>Earliest</span><span>Average: {avgScore}%</span><span>Latest</span>
                  </div>
                </>
              }
            </div>

            <div className="dash">
              <div className="dash-t">⚡ Quick Stats</div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:9 }}>
                {[
                  {l:"Best Score",v:quizHistory.length?Math.max(...quizHistory.map(q=>q.pct))+"%":"—",c:"#00d4aa"},
                  {l:"Exams Done",v:quizHistory.filter(q=>q.type==="exam").length,c:"#f97316"},
                  {l:"Streak",v:streak+"d",c:"#ec4899"},
                  {l:"XP Earned",v:xpTotal,c:"#f59e0b"},
                  {l:"Completion",v:Math.round((completedCount/ALL_LESSONS.length)*100)+"%",c:"#06b6d4"},
                  {l:"Avg Quiz",v:avgScore+"%",c:"#a78bfa"},
                ].map(s=>(
                  <div key={s.l} style={{ background:"rgba(0,0,0,.3)", borderRadius:11, padding:"11px 9px", textAlign:"center" }}>
                    <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:19, color:s.c }}>{s.v}</div>
                    <div style={{ fontSize:10, color:"rgba(255,255,255,.3)", marginTop:3, lineHeight:1.3 }}>{s.l}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="dash">
              <div className="dash-t">💡 Recommendations for {userName}</div>
              {completedCount===0&&<div className="rec" style={{ borderColor:"rgba(0,212,170,.18)",background:"rgba(0,212,170,.05)" }}><div style={{ fontWeight:600,color:"#00d4aa",marginBottom:4,fontSize:13 }}>🔤 Start with the Alphabet</div><div style={{ fontSize:12,color:"rgba(255,255,255,.42)",lineHeight:1.5 }}>Go to Foundation → German Alphabet. Sounds first, words second.</div></div>}
              {completedCount>0&&completedCount<ALL_LESSONS.length&&<div className="rec" style={{ borderColor:"rgba(6,182,212,.18)",background:"rgba(6,182,212,.05)" }}><div style={{ fontWeight:600,color:"#06b6d4",marginBottom:4,fontSize:13 }}>📖 Keep Going, {userName}!</div><div style={{ fontSize:12,color:"rgba(255,255,255,.42)",lineHeight:1.5 }}>{ALL_LESSONS.length-completedCount} lessons left. Daily consistency beats long sessions!</div></div>}
              {quizHistory.length<3&&<div className="rec" style={{ borderColor:"rgba(167,139,250,.18)",background:"rgba(167,139,250,.05)" }}><div style={{ fontWeight:600,color:"#a78bfa",marginBottom:4,fontSize:13 }}>🧠 Take More Quizzes</div><div style={{ fontSize:12,color:"rgba(255,255,255,.42)",lineHeight:1.5 }}>Need at least 3 quizzes for an accurate proficiency score.</div></div>}
              {avgScore>0&&avgScore<55&&<div className="rec" style={{ borderColor:"rgba(249,115,22,.18)",background:"rgba(249,115,22,.05)" }}><div style={{ fontWeight:600,color:"#f97316",marginBottom:4,fontSize:13 }}>🔊 Use the Sounds Tab</div><div style={{ fontSize:12,color:"rgba(255,255,255,.42)",lineHeight:1.5 }}>Score is {avgScore}%. Pronunciation rules unlock your reading ability!</div></div>}
              {avgScore>=75&&<div className="rec" style={{ borderColor:"rgba(245,158,11,.18)",background:"rgba(245,158,11,.05)" }}><div style={{ fontWeight:600,color:"#f59e0b",marginBottom:4,fontSize:13 }}>🏆 Wunderbar, {userName}!</div><div style={{ fontSize:12,color:"rgba(255,255,255,.42)",lineHeight:1.5 }}>Above 75%! Try the Full Exam for your official CEFR rating.</div></div>}
              {completedCount===ALL_LESSONS.length&&<div className="rec" style={{ borderColor:"rgba(0,212,170,.22)",background:"rgba(0,212,170,.07)" }}><div style={{ fontWeight:600,color:"#00d4aa",marginBottom:4,fontSize:13 }}>🎓 All Lessons Complete!</div><div style={{ fontSize:12,color:"rgba(255,255,255,.42)",lineHeight:1.5 }}>Take the Full Exam to get your final proficiency grade!</div></div>}
            </div>
          </div>
        )}
      </div>

      {/* BOTTOM NAV */}
      <nav className="bottom-nav">
        {[{id:"learn",label:"Learn",icon:"📖"},{id:"sounds",label:"Sounds",icon:"🔊"},{id:"quiz",label:"Quiz",icon:"🧠"},{id:"portfolio",label:"Portfolio",icon:"🏅"},{id:"dashboard",label:"Dashboard",icon:"📊"}].map(n=>(
          <button key={n.id} className={`nav-btn ${tab===n.id?"active":""}`} onClick={()=>setTab(n.id)}>
            <span style={{ fontSize:21 }}>{n.icon}</span>
            <span>{n.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}