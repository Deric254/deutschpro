import { useState, useEffect, useCallback } from "react";

// ─── SPEECH SYNTHESIS ────────────────────────────────────────────────────────
function speak(text, rate = 0.8) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utt = new SpeechSynthesisUtterance(text);
  utt.lang = "de-DE";
  utt.rate = rate;
  utt.pitch = 1;
  const voices = window.speechSynthesis.getVoices();
  const german = voices.find(v => v.lang.startsWith("de"));
  if (german) utt.voice = german;
  window.speechSynthesis.speak(utt);
}

// ─── CURRICULUM DATA ─────────────────────────────────────────────────────────

const ALPHABET = [
  { letter: "A a", sound: "ah", example: "Apfel", meaning: "Apple", ipa: "/aː/" },
  { letter: "B b", sound: "beh", example: "Ball", meaning: "Ball", ipa: "/beː/" },
  { letter: "C c", sound: "tseh", example: "Computer", meaning: "Computer", ipa: "/tseː/" },
  { letter: "D d", sound: "deh", example: "Deutsch", meaning: "German", ipa: "/deː/" },
  { letter: "E e", sound: "eh", example: "Essen", meaning: "Food", ipa: "/eː/" },
  { letter: "F f", sound: "eff", example: "Freund", meaning: "Friend", ipa: "/ɛf/" },
  { letter: "G g", sound: "geh", example: "Garten", meaning: "Garden", ipa: "/ɡeː/" },
  { letter: "H h", sound: "hah", example: "Haus", meaning: "House", ipa: "/haː/" },
  { letter: "I i", sound: "ee", example: "Insel", meaning: "Island", ipa: "/iː/" },
  { letter: "J j", sound: "yot", example: "Jahr", meaning: "Year", ipa: "/jɔt/" },
  { letter: "K k", sound: "kah", example: "Kind", meaning: "Child", ipa: "/kaː/" },
  { letter: "L l", sound: "ell", example: "Licht", meaning: "Light", ipa: "/ɛl/" },
  { letter: "M m", sound: "emm", example: "Mutter", meaning: "Mother", ipa: "/ɛm/" },
  { letter: "N n", sound: "enn", example: "Nacht", meaning: "Night", ipa: "/ɛn/" },
  { letter: "O o", sound: "oh", example: "Ort", meaning: "Place", ipa: "/oː/" },
  { letter: "P p", sound: "peh", example: "Park", meaning: "Park", ipa: "/peː/" },
  { letter: "Q q", sound: "koo", example: "Quelle", meaning: "Source", ipa: "/kuː/" },
  { letter: "R r", sound: "err", example: "Rot", meaning: "Red", ipa: "/ɛʁ/" },
  { letter: "S s", sound: "ess", example: "Sonne", meaning: "Sun", ipa: "/ɛs/" },
  { letter: "T t", sound: "teh", example: "Tisch", meaning: "Table", ipa: "/teː/" },
  { letter: "U u", sound: "oo", example: "Uhr", meaning: "Clock", ipa: "/uː/" },
  { letter: "V v", sound: "fow", example: "Vogel", meaning: "Bird", ipa: "/faʊ/" },
  { letter: "W w", sound: "veh", example: "Wasser", meaning: "Water", ipa: "/veː/" },
  { letter: "X x", sound: "iks", example: "Xylophon", meaning: "Xylophone", ipa: "/ɪks/" },
  { letter: "Y y", sound: "üpsilon", example: "Yoga", meaning: "Yoga", ipa: "/ˈʏpsɪlɔn/" },
  { letter: "Z z", sound: "tset", example: "Zeit", meaning: "Time", ipa: "/tsɛt/" },
  { letter: "Ä ä", sound: "ae", example: "Äpfel", meaning: "Apples", ipa: "/ɛː/" },
  { letter: "Ö ö", sound: "oe", example: "Öl", meaning: "Oil", ipa: "/øː/" },
  { letter: "Ü ü", sound: "ue", example: "Über", meaning: "Over/About", ipa: "/yː/" },
  { letter: "ß", sound: "ess-tset", example: "Straße", meaning: "Street", ipa: "/ɛsˈtsɛt/" },
];

const PHONICS = [
  { pattern: "ei", sound: "eye (like 'eye')", examples: ["ein", "zwei", "mein"], tip: "Always sounds like English 'eye'" },
  { pattern: "ie", sound: "ee (like 'see')", examples: ["sie", "wie", "nie"], tip: "Always sounds like English 'ee'" },
  { pattern: "eu / äu", sound: "oy (like 'boy')", examples: ["heute", "neu", "Bäume"], tip: "Like 'oy' in 'boy'" },
  { pattern: "au", sound: "ow (like 'house')", examples: ["auch", "Haus", "laut"], tip: "Like 'ow' in 'how'" },
  { pattern: "ch (after a,o,u)", sound: "kh (guttural)", examples: ["Bach", "noch", "Buch"], tip: "Back of throat, like Scottish 'loch'" },
  { pattern: "ch (after e,i)", sound: "sh-y hybrid", examples: ["ich", "nicht", "mich"], tip: "Soft hiss — like 'hue' without the h" },
  { pattern: "sch", sound: "sh (like 'shoe')", examples: ["Schule", "schön", "Fisch"], tip: "Always 'sh' — never 's'+'ch'" },
  { pattern: "sp / st (start)", sound: "shp / sht", examples: ["sprechen", "Stadt", "Spiel"], tip: "At start of words: sp=shp, st=sht" },
  { pattern: "w", sound: "v (like 'van')", examples: ["Wasser", "wir", "was"], tip: "German W is always English V!" },
  { pattern: "v", sound: "f (like 'fan')", examples: ["Vogel", "vor", "von"], tip: "German V is usually English F" },
  { pattern: "z", sound: "ts (like 'cats')", examples: ["Zeit", "zwei", "zehn"], tip: "Always 'ts' sound — never 'z'" },
  { pattern: "qu", sound: "kv", examples: ["Quelle", "quer"], tip: "Like 'kv' — not English 'kw'" },
];

const FOUNDATIONS = [
  {
    id: "sounds", title: "German Sounds & Alphabet", emoji: "🔤", level: "Foundation",
    color: "#00d4aa", xp: 30,
    description: "Before words — master how German sounds. The alphabet + special characters.",
    items: ALPHABET.map(a => ({
      de: a.letter, en: a.sound, extra: a.ipa,
      example: `${a.example} = ${a.meaning}`, speak: a.example
    }))
  },
  {
    id: "phonics", title: "German Phonics Rules", emoji: "🎵", level: "Foundation",
    color: "#a78bfa", xp: 40,
    description: "The rules that make German pronunciation consistent and logical.",
    items: PHONICS.map(p => ({
      de: p.pattern, en: p.sound, extra: p.tip,
      example: p.examples.join(" · "), speak: p.examples[0]
    }))
  },
  {
    id: "articles", title: "Der, Die, Das — Articles", emoji: "📌", level: "Foundation",
    color: "#f59e0b", xp: 45,
    description: "Every German noun has a gender. This is the most important foundation rule.",
    items: [
      { de: "der", en: "the (masculine)", extra: "Used for male nouns", example: "der Mann = the man", speak: "der Mann" },
      { de: "die", en: "the (feminine)", extra: "Used for female nouns + ALL plurals", example: "die Frau = the woman", speak: "die Frau" },
      { de: "das", en: "the (neuter)", extra: "Used for neuter nouns", example: "das Kind = the child", speak: "das Kind" },
      { de: "ein", en: "a/an (masculine/neuter)", extra: "Indefinite article — masc/neuter", example: "ein Mann = a man", speak: "ein Mann" },
      { de: "eine", en: "a/an (feminine)", extra: "Indefinite article — feminine", example: "eine Frau = a woman", speak: "eine Frau" },
      { de: "kein/keine", en: "no / not a", extra: "Negation of ein/eine", example: "kein Problem = no problem", speak: "kein Problem" },
      { de: "die (plural)", en: "the (all plurals)", extra: "All genders use 'die' in plural", example: "die Männer = the men", speak: "die Männer" },
      { de: "Genus", en: "Grammatical Gender", extra: "Must be memorized with each noun", example: "Learn: der Tisch, die Lampe, das Buch", speak: "der Tisch, die Lampe, das Buch" },
    ]
  },
  {
    id: "numbers_basic", title: "Numbers 1–100", emoji: "🔢", level: "Foundation",
    color: "#ff6b6b", xp: 35,
    description: "Count in German from scratch — the building blocks of all numbers.",
    items: [
      { de: "null", en: "0", extra: "zero", example: "null Probleme = zero problems", speak: "null" },
      { de: "eins", en: "1", extra: "one", example: "eins, zwei, drei!", speak: "eins" },
      { de: "zwei", en: "2", extra: "two", example: "zwei Kaffee bitte", speak: "zwei" },
      { de: "drei", en: "3", extra: "three", example: "drei Uhr = three o'clock", speak: "drei" },
      { de: "vier", en: "4", extra: "four", example: "vier Jahreszeiten", speak: "vier" },
      { de: "fünf", en: "5", extra: "five", example: "fünf Euro", speak: "fünf" },
      { de: "sechs", en: "6", extra: "six", example: "sechs Tage", speak: "sechs" },
      { de: "sieben", en: "7", extra: "seven", example: "sieben Tage in der Woche", speak: "sieben" },
      { de: "acht", en: "8", extra: "eight", example: "acht Uhr morgens", speak: "acht" },
      { de: "neun", en: "9", extra: "nine", example: "neun Monate", speak: "neun" },
      { de: "zehn", en: "10", extra: "ten", example: "zehn Minuten", speak: "zehn" },
      { de: "zwanzig", en: "20", extra: "twenty", example: "zwanzig Euro", speak: "zwanzig" },
      { de: "dreißig", en: "30", extra: "thirty", example: "dreißig Grad", speak: "dreißig" },
      { de: "hundert", en: "100", extra: "hundred", example: "hundert Prozent", speak: "hundert" },
      { de: "einundzwanzig", en: "21", extra: "one-and-twenty (note the order!)", example: "twenty-one said as 'one-and-twenty'", speak: "einundzwanzig" },
      { de: "tausend", en: "1000", extra: "thousand", example: "tausend Dank!", speak: "tausend" },
    ]
  },
];

const LESSONS = [
  {
    id: "greetings", title: "Greetings & Introductions", emoji: "👋", level: "A1",
    color: "#06b6d4", xp: 50,
    description: "How to say hello, goodbye, and introduce yourself.",
    items: [
      { de: "Hallo!", en: "Hello!", extra: "Casual, everyday greeting", example: "Hallo! Wie geht es dir?", speak: "Hallo! Wie geht es dir?" },
      { de: "Guten Morgen", en: "Good Morning", extra: "Used until about noon", example: "Guten Morgen! Schlafen Sie gut?", speak: "Guten Morgen" },
      { de: "Guten Tag", en: "Good Day", extra: "Polite daytime greeting", example: "Guten Tag, Herr Müller.", speak: "Guten Tag" },
      { de: "Guten Abend", en: "Good Evening", extra: "Used after about 6pm", example: "Guten Abend, alle zusammen!", speak: "Guten Abend" },
      { de: "Auf Wiedersehen", en: "Goodbye (formal)", extra: "Literally 'until we see again'", example: "Auf Wiedersehen! Bis morgen.", speak: "Auf Wiedersehen" },
      { de: "Tschüss!", en: "Bye! (casual)", extra: "Very common informal goodbye", example: "Tschüss! Bis später.", speak: "Tschüss" },
      { de: "Wie heißen Sie?", en: "What is your name? (formal)", extra: "heißen = to be called", example: "Wie heißen Sie? — Ich heiße Anna.", speak: "Wie heißen Sie?" },
      { de: "Ich heiße...", en: "My name is...", extra: "Literally 'I am called...'", example: "Ich heiße Deric. Und Sie?", speak: "Ich heiße Deric" },
      { de: "Woher kommen Sie?", en: "Where are you from?", extra: "kommen = to come", example: "Woher kommen Sie? — Aus Kenya.", speak: "Woher kommen Sie?" },
      { de: "Ich komme aus...", en: "I come from...", extra: "aus = from (a country)", example: "Ich komme aus Kenia.", speak: "Ich komme aus Kenia" },
      { de: "Wie geht es Ihnen?", en: "How are you? (formal)", extra: "Very common polite question", example: "Wie geht es Ihnen? — Danke, gut.", speak: "Wie geht es Ihnen?" },
      { de: "Mir geht es gut.", en: "I am well.", extra: "Standard positive response", example: "Mir geht es gut, danke!", speak: "Mir geht es gut, danke" },
    ]
  },
  {
    id: "pronouns", title: "Pronouns & To Be (sein)", emoji: "👤", level: "A1",
    color: "#ec4899", xp: 60,
    description: "I, you, he, she... and the verb sein (to be) — the most important verb.",
    items: [
      { de: "ich", en: "I", extra: "Always lowercase unless starting sentence", example: "Ich bin Deric.", speak: "Ich bin Deric" },
      { de: "du", en: "you (singular, informal)", extra: "Use with friends, family, kids", example: "Du bist nett.", speak: "Du bist nett" },
      { de: "er", en: "he", extra: "masculine people/objects", example: "Er ist groß.", speak: "Er ist groß" },
      { de: "sie", en: "she", extra: "feminine people/objects", example: "Sie ist klug.", speak: "Sie ist klug" },
      { de: "es", en: "it", extra: "neuter nouns", example: "Es ist schön.", speak: "Es ist schön" },
      { de: "wir", en: "we", extra: "group including yourself", example: "Wir sind Freunde.", speak: "Wir sind Freunde" },
      { de: "ihr", en: "you (plural, informal)", extra: "talking to multiple friends", example: "Ihr seid toll!", speak: "Ihr seid toll" },
      { de: "sie / Sie", en: "they / You (formal)", extra: "Sie (capital) = formal you", example: "Sie sind Lehrer. / Sie sind höflich.", speak: "Sie sind Lehrer" },
      { de: "ich bin", en: "I am", extra: "sein conjugation", example: "Ich bin Schüler.", speak: "Ich bin Schüler" },
      { de: "du bist", en: "you are", extra: "sein conjugation", example: "Du bist mein Freund.", speak: "Du bist mein Freund" },
      { de: "er/sie/es ist", en: "he/she/it is", extra: "sein conjugation", example: "Er ist müde.", speak: "Er ist müde" },
      { de: "wir sind", en: "we are", extra: "sein conjugation", example: "Wir sind in Berlin.", speak: "Wir sind in Berlin" },
    ]
  },
  {
    id: "family", title: "Family & People", emoji: "👨‍👩‍👧", level: "A1",
    color: "#a78bfa", xp: 55,
    description: "Talk about your family. Note: every noun has a gender!",
    items: [
      { de: "die Mutter", en: "Mother", extra: "feminine (die)", example: "Meine Mutter heißt Maria.", speak: "die Mutter" },
      { de: "der Vater", en: "Father", extra: "masculine (der)", example: "Mein Vater heißt Peter.", speak: "der Vater" },
      { de: "die Schwester", en: "Sister", extra: "feminine (die)", example: "Meine Schwester ist jung.", speak: "die Schwester" },
      { de: "der Bruder", en: "Brother", extra: "masculine (der)", example: "Mein Bruder spielt Fußball.", speak: "der Bruder" },
      { de: "die Eltern", en: "Parents", extra: "always plural", example: "Meine Eltern wohnen in Nairobi.", speak: "die Eltern" },
      { de: "die Großmutter", en: "Grandmother", extra: "feminine (die)", example: "Meine Großmutter ist 70 Jahre alt.", speak: "die Großmutter" },
      { de: "der Großvater", en: "Grandfather", extra: "masculine (der)", example: "Mein Großvater erzählt Geschichten.", speak: "der Großvater" },
      { de: "das Kind", en: "Child", extra: "neuter (das)", example: "Das Kind lacht laut.", speak: "das Kind" },
      { de: "der Sohn", en: "Son", extra: "masculine (der)", example: "Mein Sohn ist drei Jahre alt.", speak: "der Sohn" },
      { de: "die Tochter", en: "Daughter", extra: "feminine (die)", example: "Meine Tochter lernt Deutsch.", speak: "die Tochter" },
      { de: "mein / meine", en: "my (masc+neuter / fem)", extra: "Possessive — changes with gender", example: "mein Vater, meine Mutter", speak: "mein Vater, meine Mutter" },
      { de: "Ich habe...", en: "I have...", extra: "haben = to have", example: "Ich habe zwei Brüder.", speak: "Ich habe zwei Brüder" },
    ]
  },
  {
    id: "verbs_core", title: "Core Verbs & Conjugation", emoji: "⚡", level: "A1",
    color: "#84cc16", xp: 70,
    description: "The most important verbs — and how to conjugate them for every pronoun.",
    items: [
      { de: "haben (to have)", en: "ich habe / du hast / er hat", extra: "Most essential verb after sein", example: "Ich habe Hunger. Du hast Zeit.", speak: "Ich habe Hunger" },
      { de: "sprechen (to speak)", en: "ich spreche / du sprichst / er spricht", extra: "Note the vowel change: e→i", example: "Ich spreche Deutsch.", speak: "Ich spreche Deutsch" },
      { de: "essen (to eat)", en: "ich esse / du isst / er isst", extra: "Vowel change: e→i", example: "Wir essen zusammen.", speak: "Wir essen zusammen" },
      { de: "trinken (to drink)", en: "ich trinke / du trinkst / er trinkt", extra: "Regular verb pattern", example: "Er trinkt Kaffee.", speak: "Er trinkt Kaffee" },
      { de: "gehen (to go)", en: "ich gehe / du gehst / er geht", extra: "Also means 'to walk'", example: "Wir gehen in die Schule.", speak: "Wir gehen in die Schule" },
      { de: "kommen (to come)", en: "ich komme / du kommst / er kommt", extra: "Regular pattern", example: "Sie kommt aus Berlin.", speak: "Sie kommt aus Berlin" },
      { de: "machen (to do/make)", en: "ich mache / du machst / er macht", extra: "Very common verb", example: "Was machst du?", speak: "Was machst du?" },
      { de: "wohnen (to live/reside)", en: "ich wohne / du wohnst / er wohnt", extra: "Where you live (not sein)", example: "Ich wohne in Nairobi.", speak: "Ich wohne in Nairobi" },
      { de: "lernen (to learn)", en: "ich lerne / du lernst / er lernt", extra: "Perfect for your journey!", example: "Ich lerne Deutsch.", speak: "Ich lerne Deutsch" },
      { de: "arbeiten (to work)", en: "ich arbeite / du arbeitest / er arbeitet", extra: "Extra -e- before -st/-t endings", example: "Er arbeitet viel.", speak: "Er arbeitet viel" },
      { de: "schlafen (to sleep)", en: "ich schlafe / du schläfst / er schläft", extra: "Vowel change: a→ä", example: "Das Baby schläft gut.", speak: "Das Baby schläft gut" },
      { de: "lesen (to read)", en: "ich lese / du liest / er liest", extra: "Vowel change: e→ie", example: "Ich lese gern Bücher.", speak: "Ich lese gern Bücher" },
    ]
  },
  {
    id: "sentences", title: "Building First Sentences", emoji: "🏗️", level: "A1",
    color: "#f97316", xp: 65,
    description: "German sentence structure — Subject + Verb + Object. The verb is ALWAYS second.",
    items: [
      { de: "Ich lerne Deutsch.", en: "I am learning German.", extra: "S-V-O: verb is 2nd position", example: "Standard sentence structure", speak: "Ich lerne Deutsch" },
      { de: "Er spielt Fußball.", en: "He plays football.", extra: "Simple S-V-O sentence", example: "Verb position rule: always 2nd", speak: "Er spielt Fußball" },
      { de: "Wir wohnen in Berlin.", en: "We live in Berlin.", extra: "Place comes at the end", example: "Wir wohnen in Berlin.", speak: "Wir wohnen in Berlin" },
      { de: "Heute lerne ich.", en: "Today I am learning.", extra: "When time-word is first, verb still 2nd — so subject moves after verb!", example: "Heute [verb] [subject] [rest]", speak: "Heute lerne ich Deutsch" },
      { de: "nicht", en: "not (negation)", extra: "Goes after verb, or before adjective", example: "Ich bin nicht müde. = I am not tired.", speak: "Ich bin nicht müde" },
      { de: "Wo ist...?", en: "Where is...?", extra: "Question word first, verb second", example: "Wo ist der Bahnhof?", speak: "Wo ist der Bahnhof?" },
      { de: "Was ist das?", en: "What is that?", extra: "Common question", example: "Was ist das? — Das ist ein Buch.", speak: "Was ist das?" },
      { de: "Wie viel kostet das?", en: "How much does that cost?", extra: "Useful everyday phrase", example: "Wie viel kostet das Brot?", speak: "Wie viel kostet das Brot?" },
      { de: "Können Sie das wiederholen?", en: "Can you repeat that?", extra: "Very useful for learners!", example: "Langsamer bitte! = Slower please!", speak: "Können Sie das wiederholen?" },
      { de: "Ich verstehe nicht.", en: "I don't understand.", extra: "Essential learner phrase", example: "Ich verstehe nicht. Bitte langsamer.", speak: "Ich verstehe nicht" },
      { de: "Ja / Nein / Vielleicht", en: "Yes / No / Maybe", extra: "Basic responses", example: "Ja! Nein, danke. Vielleicht morgen.", speak: "Ja, Nein, Vielleicht" },
      { de: "Bitte / Danke / Gern geschehen", en: "Please / Thank you / You're welcome", extra: "Core politeness words", example: "Danke! — Gern geschehen.", speak: "Bitte, Danke, Gern geschehen" },
    ]
  },
  {
    id: "food", title: "Food & Eating Out", emoji: "🍕", level: "A2",
    color: "#f59e0b", xp: 70,
    description: "Order food, talk about what you like, understand a German menu.",
    items: [
      { de: "das Brot", en: "Bread", extra: "Germany has 300+ bread types!", example: "Deutsches Brot ist weltberühmt.", speak: "das Brot" },
      { de: "die Wurst", en: "Sausage", extra: "A German staple", example: "Bratwurst, Currywurst, Weißwurst!", speak: "die Wurst" },
      { de: "das Wasser", en: "Water", extra: "Still=still, sparkling=mit Gas", example: "Ein Wasser bitte — mit oder ohne Gas?", speak: "Ein Wasser bitte" },
      { de: "der Kaffee", en: "Coffee", extra: "Germans love their Kaffee!", example: "Einen Kaffee, bitte.", speak: "Einen Kaffee bitte" },
      { de: "die Rechnung", en: "The bill", extra: "Ask for this in restaurants", example: "Die Rechnung, bitte!", speak: "Die Rechnung, bitte" },
      { de: "Ich möchte...", en: "I would like...", extra: "Polite way to order", example: "Ich möchte einen Tee, bitte.", speak: "Ich möchte einen Tee bitte" },
      { de: "Ich mag...", en: "I like...", extra: "For preferences", example: "Ich mag Schokolade sehr gern.", speak: "Ich mag Schokolade" },
      { de: "Ich esse kein Fleisch.", en: "I don't eat meat.", extra: "kein = not a / no", example: "Haben Sie vegetarische Gerichte?", speak: "Ich esse kein Fleisch" },
      { de: "lecker / nicht lecker", en: "delicious / not tasty", extra: "Key reaction words!", example: "Das schmeckt lecker!", speak: "Das schmeckt lecker" },
      { de: "der Tisch", en: "Table", extra: "masculine (der)", example: "Haben Sie einen Tisch für zwei?", speak: "Haben Sie einen Tisch für zwei?" },
      { de: "das Menü", en: "Menu / Set meal", extra: "die Speisekarte = menu (card)", example: "Die Speisekarte, bitte.", speak: "Die Speisekarte bitte" },
      { de: "zum Wohl! / Prost!", en: "Cheers!", extra: "zum Wohl = to health, Prost = cheers", example: "Prost! Auf Ihre Gesundheit!", speak: "Prost! Zum Wohl!" },
    ]
  },
  {
    id: "travel", title: "Travel & Directions", emoji: "✈️", level: "A2",
    color: "#06b6d4", xp: 75,
    description: "Navigate Germany — transport, directions, hotels and airports.",
    items: [
      { de: "der Bahnhof", en: "Train Station", extra: "Bahn=train, Hof=yard/court", example: "Wo ist der Hauptbahnhof?", speak: "Wo ist der Hauptbahnhof?" },
      { de: "links / rechts", en: "Left / Right", extra: "Essential navigation words", example: "Biegen Sie links ab! = Turn left!", speak: "Biegen Sie links ab" },
      { de: "geradeaus", en: "Straight ahead", extra: "gerade=straight, aus=out/ahead", example: "Gehen Sie geradeaus!", speak: "Gehen Sie geradeaus" },
      { de: "Wie komme ich zu...?", en: "How do I get to...?", extra: "kommen zu = to get to", example: "Wie komme ich zum Bahnhof?", speak: "Wie komme ich zum Bahnhof?" },
      { de: "das Flugzeug", en: "Airplane", extra: "Flug=flight, Zeug=thing/gear", example: "Das Flugzeug landet um 10 Uhr.", speak: "das Flugzeug" },
      { de: "der Zug", en: "Train", extra: "Germany has excellent trains!", example: "Der Zug fährt nach Hamburg.", speak: "der Zug fährt nach Hamburg" },
      { de: "das Hotel", en: "Hotel", extra: "Same word, different pronunciation", example: "Ich habe ein Zimmer reserviert.", speak: "Ich habe ein Zimmer reserviert" },
      { de: "die Haltestelle", en: "Bus/tram stop", extra: "halten=to stop", example: "Wo ist die nächste Haltestelle?", speak: "Wo ist die nächste Haltestelle?" },
      { de: "Einbahnstraße", en: "One-way street", extra: "ein=one, Bahn=road, Straße=street", example: "Achtung! Einbahnstraße!", speak: "Einbahnstraße" },
      { de: "Entschuldigung! Wo ist...?", en: "Excuse me! Where is...?", extra: "Always start with Entschuldigung!", example: "Entschuldigung! Wo ist die Toilette?", speak: "Entschuldigung, wo ist die Toilette?" },
      { de: "nah / weit", en: "near / far", extra: "Useful distance words", example: "Ist es weit? — Nein, es ist nah.", speak: "Ist es weit?" },
      { de: "der Fahrplan", en: "Timetable / Schedule", extra: "fahren=to drive, Plan=plan", example: "Gibt es einen Fahrplan?", speak: "Gibt es einen Fahrplan?" },
    ]
  },
  {
    id: "adjectives", title: "Adjectives & Descriptions", emoji: "🎨", level: "B1",
    color: "#ff6b6b", xp: 80,
    description: "Describe people, things and places. Learn how adjectives change with gender.",
    items: [
      { de: "groß / klein", en: "big/tall / small/short", extra: "Opposite pair — very common", example: "Der Mann ist groß. Das Kind ist klein.", speak: "Der Mann ist groß" },
      { de: "schön / hässlich", en: "beautiful / ugly", extra: "Opposite pair", example: "Das Wetter ist heute schön.", speak: "Das Wetter ist schön" },
      { de: "schnell / langsam", en: "fast / slow", extra: "Opposite pair", example: "Der Zug ist sehr schnell.", speak: "Der Zug ist sehr schnell" },
      { de: "neu / alt", en: "new / old", extra: "Opposite pair", example: "Das ist ein altes Haus.", speak: "Das ist ein altes Haus" },
      { de: "teuer / billig", en: "expensive / cheap", extra: "Shopping essentials!", example: "Das ist zu teuer! Haben Sie etwas Billigeres?", speak: "Das ist zu teuer" },
      { de: "müde / fit", en: "tired / energetic", extra: "How you feel", example: "Ich bin sehr müde heute.", speak: "Ich bin sehr müde" },
      { de: "interessant / langweilig", en: "interesting / boring", extra: "Opposite pair", example: "Deutsch ist interessant, nicht langweilig!", speak: "Deutsch ist interessant" },
      { de: "kalt / heiß / warm", en: "cold / hot / warm", extra: "Temperature trio", example: "Das Wetter ist kalt heute.", speak: "Das Wetter ist kalt" },
      { de: "Adjective endings!", en: "Adjectives change form!", extra: "ein großer Mann, eine große Frau, ein großes Kind", example: "Learn: -er (masc), -e (fem), -es (neut)", speak: "ein großer Mann, eine große Frau" },
      { de: "sehr / ein bisschen", en: "very / a little", extra: "Intensity words", example: "Ich bin sehr müde. Ein bisschen kalt.", speak: "Ich bin sehr müde" },
      { de: "zu", en: "too (excessive)", extra: "zu = too much of something", example: "Das ist zu teuer! = That's too expensive!", speak: "Das ist zu teuer" },
      { de: "wunderbar / schrecklich", en: "wonderful / terrible", extra: "Strong emotion words", example: "Das Konzert war wunderbar!", speak: "Das Konzert war wunderbar" },
    ]
  },
  {
    id: "time", title: "Time, Days & Seasons", emoji: "🕐", level: "A2",
    color: "#84cc16", xp: 60,
    description: "Tell time, days of the week, months and seasons in German.",
    items: [
      { de: "Wie spät ist es?", en: "What time is it?", extra: "Wie spät = how late", example: "Es ist drei Uhr. = It's three o'clock.", speak: "Wie spät ist es?" },
      { de: "Montag bis Sonntag", en: "Monday to Sunday", extra: "Mon, Die, Mit, Don, Fre, Sam, Son", example: "Am Montag arbeite ich.", speak: "Montag, Dienstag, Mittwoch, Donnerstag, Freitag, Samstag, Sonntag" },
      { de: "heute / morgen / gestern", en: "today / tomorrow / yesterday", extra: "Three key time words", example: "Heute lerne ich, morgen auch!", speak: "heute, morgen, gestern" },
      { de: "jetzt / später / früher", en: "now / later / earlier", extra: "Relative time", example: "Jetzt nicht, später!", speak: "jetzt, später, früher" },
      { de: "morgens / abends", en: "in the morning / in the evening", extra: "Time of day", example: "Morgens trinke ich Kaffee.", speak: "Morgens trinke ich Kaffee" },
      { de: "die Woche", en: "The week", extra: "diese Woche = this week", example: "Diese Woche bin ich sehr beschäftigt.", speak: "diese Woche" },
      { de: "der Monat", en: "The month", extra: "12 months, all masculine", example: "Im Januar ist es kalt.", speak: "der Monat" },
      { de: "das Jahr", en: "The year", extra: "neuter (das)", example: "Dieses Jahr lerne ich Deutsch!", speak: "dieses Jahr lerne ich Deutsch" },
      { de: "der Frühling / Sommer / Herbst / Winter", en: "Spring / Summer / Autumn / Winter", extra: "All 4 seasons — all masculine", example: "Im Sommer ist es heiß.", speak: "Frühling, Sommer, Herbst, Winter" },
      { de: "um ... Uhr", en: "at ... o'clock", extra: "um = at (for time)", example: "Der Zug kommt um acht Uhr.", speak: "Der Zug kommt um acht Uhr" },
      { de: "Viertel nach / vor", en: "quarter past / to", extra: "Telling time precisely", example: "Es ist Viertel nach drei.", speak: "Es ist Viertel nach drei" },
      { de: "halb", en: "half (past the PREVIOUS hour!)", extra: "halb drei = 2:30 NOT 3:30!", example: "halb drei = half past two (2:30)", speak: "Es ist halb drei" },
    ]
  },
  {
    id: "business", title: "Business German", emoji: "💼", level: "B2",
    color: "#f97316", xp: 120,
    description: "Professional vocabulary for the German workplace.",
    items: [
      { de: "die Besprechung", en: "Meeting", extra: "besprechen = to discuss", example: "Die Besprechung beginnt um neun Uhr.", speak: "Die Besprechung beginnt um neun Uhr" },
      { de: "der Vertrag", en: "Contract", extra: "Must be written carefully!", example: "Bitte unterschreiben Sie den Vertrag.", speak: "Bitte unterschreiben Sie den Vertrag" },
      { de: "das Unternehmen", en: "Company / Enterprise", extra: "Firma is also common", example: "Das Unternehmen hat 500 Mitarbeiter.", speak: "das Unternehmen" },
      { de: "verhandeln", en: "To negotiate", extra: "Very important business verb", example: "Wir müssen den Preis verhandeln.", speak: "Wir müssen den Preis verhandeln" },
      { de: "die Deadline", en: "Deadline", extra: "Same word used in German!", example: "Die Deadline ist Freitag.", speak: "Die Deadline ist Freitag" },
      { de: "das Budget", en: "Budget", extra: "Same spelling, German pronunciation", example: "Das Budget ist leider begrenzt.", speak: "Das Budget ist begrenzt" },
      { de: "erfolgreich", en: "Successful", extra: "Erfolg=success, reich=rich/full", example: "Das Projekt war sehr erfolgreich.", speak: "Das Projekt war sehr erfolgreich" },
      { de: "der Kollege / die Kollegin", en: "Colleague (m/f)", extra: "-in suffix = feminine form", example: "Meine Kollegin heißt Sabine.", speak: "Meine Kollegin heißt Sabine" },
      { de: "Ich würde gerne...", en: "I would like to...", extra: "Polite business phrasing", example: "Ich würde gerne einen Termin vereinbaren.", speak: "Ich würde gerne einen Termin vereinbaren" },
      { de: "Mit freundlichen Grüßen", en: "Kind regards", extra: "Standard email closing", example: "Used at the end of every German business email", speak: "Mit freundlichen Grüßen" },
      { de: "Könnten Sie...?", en: "Could you...?", extra: "Polite request form", example: "Könnten Sie das bitte wiederholen?", speak: "Könnten Sie das bitte wiederholen?" },
      { de: "selbstverständlich", en: "Of course / Certainly", extra: "selbst=self, verständlich=understandable", example: "Selbstverständlich helfe ich Ihnen!", speak: "Selbstverständlich" },
    ]
  },
];

const ALL_ITEMS = [...FOUNDATIONS.flatMap(f => f.items.map(i => ({ ...i, level: f.level, lessonId: f.id }))),
  ...LESSONS.flatMap(l => l.items.map(i => ({ ...i, level: l.level, lessonId: l.id })))];

function shuffleArray(arr) { return [...arr].sort(() => Math.random() - 0.5); }

function buildQuizSet(count = 10, levelFilter = null) {
  let pool = ALL_ITEMS.filter(i => i.de && i.en);
  if (levelFilter) pool = pool.filter(i => i.level === levelFilter);
  pool = shuffleArray(pool).slice(0, count);
  return pool.map(q => {
    const wrongs = shuffleArray(ALL_ITEMS.filter(x => x.en !== q.en).map(x => x.en)).slice(0, 3);
    return { question: q.de, correct: q.en, extra: q.extra || "", example: q.example || "", options: shuffleArray([q.en, ...wrongs]), level: q.level, speak: q.speak || q.de };
  });
}

function getLevelColor(level) {
  return { Foundation: "#00d4aa", A1: "#06b6d4", A2: "#84cc16", B1: "#a78bfa", B2: "#f97316", C1: "#ec4899" }[level] || "#666";
}
function getProfLabel(score) {
  if (score >= 90) return "C1 – Advanced";
  if (score >= 75) return "B2 – Upper Intermediate";
  if (score >= 60) return "B1 – Intermediate";
  if (score >= 45) return "A2 – Elementary";
  if (score >= 25) return "A1 – Beginner";
  return "Foundation – Starting Out";
}

// ─── COMPONENTS ──────────────────────────────────────────────────────────────

function PronounceBtn({ text, size = 18 }) {
  const [active, setActive] = useState(false);
  return (
    <button onClick={e => { e.stopPropagation(); setActive(true); speak(text); setTimeout(() => setActive(false), 1200); }}
      style={{ background: active ? "rgba(0,212,170,0.25)" : "rgba(0,212,170,0.1)", border: `1px solid ${active ? "#00d4aa" : "rgba(0,212,170,0.3)"}`, borderRadius: 8, padding: "4px 10px", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 5, transition: "all .2s" }}>
      <span style={{ fontSize: size, filter: active ? "drop-shadow(0 0 6px #00d4aa)" : "none", transition: "filter .2s" }}>🔊</span>
      <span style={{ color: "#00d4aa", fontSize: 12, fontFamily: "'DM Sans', sans-serif" }}>{active ? "Playing..." : "Listen"}</span>
    </button>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen] = useState("onboard");
  const [userName, setUserName] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [tab, setTab] = useState("learn");

  const [completedLessons, setCompletedLessons] = useState({});
  const [xpTotal, setXpTotal] = useState(0);
  const [quizHistory, setQuizHistory] = useState([]);
  const [streak, setStreak] = useState(0);

  const [activeCourse, setActiveCourse] = useState(null);
  const [courseType, setCourseType] = useState(null);
  const [lessonStep, setLessonStep] = useState(0);
  const [lessonMode, setLessonMode] = useState("learn");
  const [cardFlipped, setCardFlipped] = useState(false);

  const [quizSet, setQuizSet] = useState([]);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizSelected, setQuizSelected] = useState(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState([]);
  const [quizDone, setQuizDone] = useState(false);
  const [quizType, setQuizType] = useState("standard");

  const [voicesLoaded, setVoicesLoaded] = useState(false);
  useEffect(() => {
    const load = () => setVoicesLoaded(true);
    window.speechSynthesis?.addEventListener("voiceschanged", load);
    if (window.speechSynthesis?.getVoices().length) setVoicesLoaded(true);
    return () => window.speechSynthesis?.removeEventListener("voiceschanged", load);
  }, []);

  const activeCourseData = activeCourse
    ? (courseType === "foundation" ? FOUNDATIONS : LESSONS).find(l => l.id === activeCourse)
    : null;

  const totalLessons = FOUNDATIONS.length + LESSONS.length;
  const completedCount = Object.keys(completedLessons).length;
  const totalXPPossible = [...FOUNDATIONS, ...LESSONS].reduce((a, l) => a + l.xp, 0);
  const avgScore = quizHistory.length ? Math.round(quizHistory.reduce((a, q) => a + q.pct, 0) / quizHistory.length) : 0;
  const proficiency = getProfLabel(avgScore || Math.round((completedCount / totalLessons) * 50));

  function startLesson(id, type) {
    setActiveCourse(id); setCourseType(type);
    setLessonStep(0); setLessonMode("learn"); setCardFlipped(false); setTab("lesson");
  }

  function nextStep() {
    const course = activeCourseData;
    if (!course) return;
    if (lessonMode === "learn") {
      if (lessonStep < course.items.length - 1) { setLessonStep(s => s + 1); setCardFlipped(false); }
      else { setLessonMode("review"); setLessonStep(0); setCardFlipped(false); }
    } else {
      if (lessonStep < course.items.length - 1) { setLessonStep(s => s + 1); setCardFlipped(false); }
      else {
        setLessonMode("done");
        if (!completedLessons[activeCourse]) {
          setCompletedLessons(prev => ({ ...prev, [activeCourse]: true }));
          setXpTotal(prev => prev + course.xp);
          setStreak(s => s + 1);
        }
      }
    }
  }

  function startQuiz(type = "standard") {
    const count = type === "exam" ? 25 : 12;
    setQuizSet(buildQuizSet(Math.min(count, ALL_ITEMS.length)));
    setQuizIdx(0); setQuizSelected(null); setQuizScore(0);
    setQuizAnswers([]); setQuizDone(false); setQuizType(type); setTab("quiz");
  }

  function handleAnswer(opt) {
    if (quizSelected !== null) return;
    setQuizSelected(opt);
    const isCorrect = opt === quizSet[quizIdx].correct;
    if (isCorrect) { setQuizScore(s => s + 1); speak(quizSet[quizIdx].speak || quizSet[quizIdx].question, 0.9); }
    setQuizAnswers(prev => [...prev, { q: quizSet[quizIdx].question, selected: opt, correct: quizSet[quizIdx].correct, isCorrect }]);
    setTimeout(() => {
      if (quizIdx < quizSet.length - 1) { setQuizIdx(i => i + 1); setQuizSelected(null); }
      else {
        setQuizDone(true);
        const finalScore = quizScore + (isCorrect ? 1 : 0);
        const pct = Math.round((finalScore / quizSet.length) * 100);
        setQuizHistory(prev => [...prev, { date: new Date().toLocaleDateString(), score: finalScore, total: quizSet.length, pct, type: quizType }]);
      }
    }, 1100);
  }

  // ── ONBOARDING ────────────────────────────────────────────────────────────
  if (screen === "onboard") {
    return (
      <div style={{ minHeight: "100vh", background: "#080810", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, fontFamily: "'DM Sans', sans-serif", position: "relative", overflow: "hidden" }}>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@300;400;500;600&display=swap');
          *{box-sizing:border-box;margin:0;padding:0}
          body{background:#080810}
          ::-webkit-scrollbar{width:5px}::-webkit-scrollbar-track{background:#080810}::-webkit-scrollbar-thumb{background:#1e1e30;border-radius:3px}
          @keyframes fadeUp{from{opacity:0;transform:translateY(32px)}to{opacity:1;transform:translateY(0)}}
          @keyframes floatDE{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-12px) rotate(2deg)}}
          @keyframes pulse{0%,100%{opacity:.4;transform:scale(1)}50%{opacity:1;transform:scale(1.3)}}
          @keyframes gradMove{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}
          .ob-card{animation:fadeUp .7s ease both;max-width:460px;width:100%;text-align:center}
          .flag{font-size:80px;display:inline-block;animation:floatDE 4s ease-in-out infinite;margin-bottom:18px}
          .ob-title{font-family:'Syne',sans-serif;font-size:clamp(36px,8vw,58px);font-weight:800;line-height:1.05;background:linear-gradient(135deg,#00d4aa,#06b6d4,#a78bfa);background-size:200% 200%;-webkit-background-clip:text;-webkit-text-fill-color:transparent;animation:gradMove 4s ease infinite;margin-bottom:6px}
          .ob-sub{color:#00d4aa;font-size:17px;margin-bottom:6px}
          .ob-desc{color:rgba(255,255,255,0.4);font-size:14px;line-height:1.6;margin-bottom:32px}
          .ob-label{display:block;text-align:left;color:rgba(255,255,255,0.45);font-size:11px;text-transform:uppercase;letter-spacing:1.2px;margin-bottom:9px}
          .ob-input{background:rgba(255,255,255,0.04);border:2px solid rgba(0,212,170,0.2);border-radius:14px;color:white;font-size:18px;padding:15px 18px;width:100%;outline:none;transition:border-color .2s;font-family:'DM Sans',sans-serif;margin-bottom:14px}
          .ob-input:focus{border-color:#00d4aa;background:rgba(0,212,170,0.04)}
          .ob-input::placeholder{color:rgba(255,255,255,0.2)}
          .ob-btn{background:linear-gradient(135deg,#00d4aa,#06b6d4);border:none;border-radius:14px;color:#060610;font-size:17px;font-weight:700;padding:16px;width:100%;cursor:pointer;font-family:'Syne',sans-serif;letter-spacing:.5px;transition:transform .15s,box-shadow .15s}
          .ob-btn:hover:not(:disabled){transform:translateY(-2px);box-shadow:0 10px 30px rgba(0,212,170,0.35)}
          .ob-btn:disabled{opacity:.35;cursor:not-allowed}
          .ob-pills{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:28px}
          .ob-pill{background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);border-radius:20px;padding:5px 14px;font-size:12px;color:rgba(255,255,255,0.5)}
          .star{position:absolute;border-radius:50%;animation:pulse 2s ease-in-out infinite}
        `}</style>
        {[...Array(22)].map((_, i) => (
          <div key={i} className="star" style={{ width: (Math.random() * 2.5 + 1) + "px", height: (Math.random() * 2.5 + 1) + "px", left: Math.random() * 100 + "%", top: Math.random() * 100 + "%", background: ["#00d4aa", "#06b6d4", "#a78bfa"][Math.floor(Math.random() * 3)], animationDelay: Math.random() * 3 + "s" }} />
        ))}
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 70% 50% at 50% 0%, rgba(0,212,170,0.07) 0%, transparent 60%)", pointerEvents: "none" }} />
        <div className="ob-card">
          <div className="flag">🇩🇪</div>
          <h1 className="ob-title">DeutschPro</h1>
          <p className="ob-sub">Your complete German tutor — from scratch</p>
          <p className="ob-desc">Learn the alphabet, sounds, phonics, grammar, vocabulary and real conversation. With pronunciation on every word.</p>
          <label className="ob-label">What's your name?</label>
          <input className="ob-input" placeholder="e.g. Deric" value={nameInput} onChange={e => setNameInput(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter" && nameInput.trim()) { setUserName(nameInput.trim()); setScreen("app"); } }} />
          <button className="ob-btn" disabled={!nameInput.trim()} onClick={() => { if (nameInput.trim()) { setUserName(nameInput.trim()); setScreen("app"); } }}>
            Lass uns beginnen! (Let's begin) 🚀
          </button>
          <div className="ob-pills">
            {["Alphabet & Sounds", "Phonics Rules", "Grammar Basics", "Vocabulary", "Pronunciation Audio", "Quizzes & Exams", "Progress Dashboard"].map(f => <span key={f} className="ob-pill">{f}</span>)}
          </div>
        </div>
      </div>
    );
  }

  // ── MAIN APP ──────────────────────────────────────────────────────────────
  return (
    <div style={{ minHeight: "100vh", background: "#080810", fontFamily: "'DM Sans', sans-serif", color: "white" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@300;400;500;600&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        body{background:#080810;overscroll-behavior:none}
        ::-webkit-scrollbar{width:5px}::-webkit-scrollbar-track{background:#080810}::-webkit-scrollbar-thumb{background:#1e1e30;border-radius:3px}
        @keyframes slideUp{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}
        @keyframes flipIn{from{opacity:0;transform:rotateY(-15deg)}to{opacity:1;transform:rotateY(0)}}
        @keyframes bounceIn{from{opacity:0;transform:scale(.85)}to{opacity:1;transform:scale(1)}}
        @keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}
        .slide{animation:slideUp .35s ease both}
        .bounce{animation:bounceIn .4s cubic-bezier(.34,1.56,.64,1) both}

        .topbar{background:rgba(8,8,16,.97);backdrop-filter:blur(24px);border-bottom:1px solid rgba(255,255,255,0.06);padding:12px 18px;display:flex;align-items:center;justify-content:space-between;position:sticky;top:0;z-index:100}
        .logo{font-family:'Syne',sans-serif;font-size:19px;font-weight:800;color:#00d4aa}.logo span{color:white}
        .greeting{font-size:11px;color:rgba(255,255,255,0.35);margin-top:1px}
        .xp-display{font-family:'Syne',sans-serif;font-weight:700;font-size:15px;color:#f59e0b}
        .streak-display{font-family:'Syne',sans-serif;font-weight:700;font-size:15px;color:#f97316}

        .bottom-nav{position:fixed;bottom:0;left:0;right:0;background:rgba(8,8,16,.97);backdrop-filter:blur(24px);border-top:1px solid rgba(255,255,255,0.07);display:flex;justify-content:space-around;align-items:center;padding:8px 0 14px;z-index:200}
        .nav-btn{background:none;border:none;color:rgba(255,255,255,0.35);font-family:'DM Sans',sans-serif;font-size:10px;cursor:pointer;padding:7px 10px;border-radius:10px;display:flex;flex-direction:column;align-items:center;gap:3px;transition:color .2s,background .2s;min-width:58px}
        .nav-btn.active{color:#00d4aa;background:rgba(0,212,170,0.1)}

        .content{max-width:700px;margin:0 auto;padding:20px 14px 100px}

        .section-title{font-family:'Syne',sans-serif;font-size:22px;font-weight:800}
        .section-sub{color:rgba(255,255,255,0.4);font-size:14px;margin-top:4px}

        .pbar{height:8px;background:rgba(255,255,255,0.07);border-radius:4px;overflow:hidden;margin-top:12px}
        .pfill{height:100%;border-radius:4px;transition:width 1s ease}

        .card{background:#0e0e1a;border:1px solid rgba(255,255,255,0.07);border-radius:18px;padding:18px;margin-bottom:10px;cursor:pointer;position:relative;overflow:hidden;transition:border-color .2s,transform .18s,box-shadow .18s}
        .card:hover{transform:translateY(-2px);box-shadow:0 8px 28px rgba(0,0,0,.4)}
        .card-top-line{position:absolute;top:0;left:0;width:100%;height:2.5px;border-radius:18px 18px 0 0}

        .level-badge{border-radius:20px;padding:3px 11px;font-size:12px;font-weight:600;display:inline-flex;align-items:center}
        .xp-badge{background:linear-gradient(135deg,#f59e0b,#f97316);color:#060610;font-weight:700;border-radius:20px;padding:3px 10px;font-size:12px;font-family:'Syne',sans-serif}

        .btn-primary{background:linear-gradient(135deg,#00d4aa,#06b6d4);border:none;color:#060610;border-radius:13px;padding:14px 24px;cursor:pointer;font-size:15px;font-weight:700;font-family:'Syne',sans-serif;transition:transform .15s,box-shadow .15s;display:inline-block}
        .btn-primary:hover{transform:translateY(-2px);box-shadow:0 8px 24px rgba(0,212,170,.3)}
        .btn-ghost{background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1);color:white;border-radius:13px;padding:14px 24px;cursor:pointer;font-size:15px;font-family:'DM Sans',sans-serif;transition:background .2s}
        .btn-ghost:hover{background:rgba(255,255,255,.1)}

        .flashcard{width:100%;max-width:420px;height:240px;perspective:1100px;cursor:pointer;margin:12px auto 0}
        .flash-inner{position:relative;width:100%;height:100%;transition:transform .55s cubic-bezier(.4,0,.2,1);transform-style:preserve-3d}
        .flash-inner.flipped{transform:rotateY(180deg)}
        .flash-face{position:absolute;width:100%;height:100%;backface-visibility:hidden;border-radius:20px;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center}
        .flash-front{background:linear-gradient(145deg,#0e0e1a,#16162a);border:2px solid rgba(255,255,255,0.08)}
        .flash-back{background:linear-gradient(145deg,#0a2820,#081828);border:2px solid rgba(0,212,170,0.3);transform:rotateY(180deg)}

        .quiz-opt{background:rgba(255,255,255,0.03);border:2px solid rgba(255,255,255,0.09);border-radius:14px;padding:15px 18px;cursor:pointer;font-size:15px;color:white;font-family:'DM Sans',sans-serif;text-align:left;transition:border-color .15s,background .15s,transform .1s;width:100%;margin-bottom:10px}
        .quiz-opt:hover:not(.correct):not(.wrong){border-color:rgba(0,212,170,.5);background:rgba(0,212,170,.06);transform:translateX(4px)}
        .quiz-opt.correct{border-color:#00d4aa;background:rgba(0,212,170,.12);color:white}
        .quiz-opt.wrong{border-color:#ff6b6b;background:rgba(255,107,107,.1)}

        .kpi-card{background:#0e0e1a;border:1px solid rgba(255,255,255,.07);border-radius:16px;padding:18px}
        .dash-card{background:#0e0e1a;border:1px solid rgba(255,255,255,.07);border-radius:16px;padding:18px;margin-bottom:12px}
        .dash-title{font-family:'Syne',sans-serif;font-weight:700;font-size:15px;margin-bottom:14px}

        .empty{background:#0e0e1a;border:1px solid rgba(255,255,255,.06);border-radius:14px;padding:22px;text-align:center;color:rgba(255,255,255,.35);font-size:14px;margin-bottom:10px}

        .pro-tip{background:rgba(0,212,170,.06);border:1px solid rgba(0,212,170,.2);border-radius:14px;padding:14px 16px;margin-top:14px;font-size:13px;color:rgba(255,255,255,.7);line-height:1.6}
        .pro-tip strong{color:#00d4aa}

        .alphabet-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(100px,1fr));gap:10px;margin-bottom:8px}
        .alpha-item{background:#0e0e1a;border:1px solid rgba(255,255,255,.07);border-radius:14px;padding:14px 10px;text-align:center;cursor:pointer;transition:border-color .2s,transform .15s}
        .alpha-item:hover{border-color:rgba(0,212,170,.4);transform:scale(1.05)}

        .phonics-card{background:#0e0e1a;border:1px solid rgba(255,255,255,.07);border-radius:16px;padding:18px;margin-bottom:12px}

        .back-btn{background:rgba(255,255,255,.05);border:none;color:rgba(255,255,255,.5);border-radius:10px;padding:8px 16px;cursor:pointer;font-size:14px;font-family:'DM Sans',sans-serif;margin-bottom:18px;display:inline-flex;align-items:center;gap:6px;transition:background .2s}
        .back-btn:hover{background:rgba(255,255,255,.09)}

        .section-divider{display:flex;align-items:center;gap:10px;margin:20px 0 12px}
        .divider-line{flex:1;height:1px;background:rgba(255,255,255,.06)}

        .rec-item{border:1px solid;border-radius:12px;padding:12px 15px;margin-bottom:9px}
        .rec-title{font-weight:600;font-size:14px;margin-bottom:3px}
        .rec-sub{color:rgba(255,255,255,.45);font-size:13px}
      `}</style>

      {/* TOPBAR */}
      <header className="topbar">
        <div>
          <div className="logo">Deutsch<span>Pro</span></div>
          <div className="greeting">Guten Tag, {userName}! 👋</div>
        </div>
        <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 10, color: "rgba(255,255,255,.3)", textTransform: "uppercase", letterSpacing: .5 }}>XP</div>
            <div className="xp-display">⭐{xpTotal}</div>
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 10, color: "rgba(255,255,255,.3)", textTransform: "uppercase", letterSpacing: .5 }}>Streak</div>
            <div className="streak-display">🔥{streak}</div>
          </div>
        </div>
      </header>

      {/* CONTENT */}
      <div className="content">

        {/* ── LESSON VIEW ── */}
        {tab === "lesson" && activeCourseData && (
          <div className="slide">
            <button className="back-btn" onClick={() => setTab("learn")}>← Back to Lessons</button>

            <div style={{ display: "flex", alignItems: "flex-start", gap: 14, marginBottom: 8 }}>
              <span style={{ fontSize: 36 }}>{activeCourseData.emoji}</span>
              <div>
                <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 20 }}>{activeCourseData.title}</div>
                <div style={{ fontSize: 13, color: "rgba(255,255,255,.45)", marginTop: 4, lineHeight: 1.5 }}>{activeCourseData.description}</div>
                <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
                  <span className="level-badge" style={{ background: getLevelColor(activeCourseData.level) + "22", color: getLevelColor(activeCourseData.level) }}>{activeCourseData.level}</span>
                  <span className="xp-badge">+{activeCourseData.xp} XP</span>
                </div>
              </div>
            </div>

            {lessonMode !== "done" && (
              <div style={{ margin: "18px 0" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "rgba(255,255,255,.45)", marginBottom: 8 }}>
                  <span>{lessonMode === "learn" ? "📖 Learn" : "🔄 Review"} — {activeCourseData.title}</span>
                  <span>{lessonStep + 1} / {activeCourseData.items.length}</span>
                </div>
                <div className="pbar"><div className="pfill" style={{ width: `${((lessonStep + 1) / activeCourseData.items.length) * 100}%`, background: activeCourseData.color }} /></div>
              </div>
            )}

            {lessonMode === "done" ? (
              <div style={{ textAlign: "center", padding: "44px 0" }} className="bounce">
                <div style={{ fontSize: 72, marginBottom: 14 }}>🎉</div>
                <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 26, fontWeight: 800 }}>Ausgezeichnet, {userName}!</div>
                <div style={{ color: "rgba(255,255,255,.5)", margin: "10px 0 4px" }}>Lesson complete! You earned</div>
                <div style={{ fontSize: 44, fontWeight: 800, fontFamily: "'Syne', sans-serif", color: "#f59e0b", marginBottom: 28 }}>+{activeCourseData.xp} XP 🏆</div>
                <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
                  <button className="btn-ghost" onClick={() => setTab("learn")}>More Lessons</button>
                  <button className="btn-primary" onClick={() => startQuiz("standard")}>Take Quiz 🧠</button>
                </div>
              </div>
            ) : (
              <>
                {/* FLASHCARD */}
                <div className="flashcard" onClick={() => setCardFlipped(f => !f)}>
                  <div className={`flash-inner ${cardFlipped ? "flipped" : ""}`}>
                    <div className="flash-face flash-front">
                      <div style={{ fontSize: 11, color: "rgba(255,255,255,.3)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 14 }}>
                        {activeCourseData.level === "Foundation" ? "German" : "German"}
                      </div>
                      <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 30, fontWeight: 800, color: activeCourseData.color, marginBottom: 8, lineHeight: 1.2 }}>
                        {activeCourseData.items[lessonStep].de}
                      </div>
                      {activeCourseData.items[lessonStep].extra && (
                        <div style={{ fontSize: 13, color: "rgba(255,255,255,.3)", marginBottom: 12, fontStyle: "italic" }}>
                          {activeCourseData.items[lessonStep].extra}
                        </div>
                      )}
                      <PronounceBtn text={activeCourseData.items[lessonStep].speak || activeCourseData.items[lessonStep].de} />
                      <div style={{ marginTop: 14, color: "rgba(255,255,255,.2)", fontSize: 12 }}>Tap card to see translation ✨</div>
                    </div>
                    <div className="flash-face flash-back">
                      <div style={{ fontSize: 11, color: "rgba(0,212,170,.6)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>English</div>
                      <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 24, fontWeight: 700, marginBottom: 12, lineHeight: 1.3 }}>
                        {activeCourseData.items[lessonStep].en}
                      </div>
                      <div style={{ fontSize: 13, color: "rgba(255,255,255,.5)", fontStyle: "italic", lineHeight: 1.6, textAlign: "center" }}>
                        {activeCourseData.items[lessonStep].example}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Example sentence always visible */}
                <div style={{ background: "rgba(255,255,255,.03)", border: "1px solid rgba(255,255,255,.05)", borderRadius: 14, padding: "13px 16px", marginTop: 16 }}>
                  <div style={{ fontSize: 11, color: "rgba(255,255,255,.3)", textTransform: "uppercase", letterSpacing: .8, marginBottom: 6 }}>Example</div>
                  <div style={{ fontSize: 14, color: "rgba(255,255,255,.7)", fontStyle: "italic", marginBottom: 8 }}>
                    {activeCourseData.items[lessonStep].example}
                  </div>
                  <PronounceBtn text={activeCourseData.items[lessonStep].speak || activeCourseData.items[lessonStep].de} size={14} />
                </div>

                <div style={{ display: "flex", gap: 12, marginTop: 18, justifyContent: "center" }}>
                  {lessonStep > 0 && (
                    <button className="btn-ghost" onClick={() => { setLessonStep(s => s - 1); setCardFlipped(false); }}>← Prev</button>
                  )}
                  <button className="btn-primary" style={{ flex: 1, maxWidth: 220 }} onClick={nextStep}>
                    {lessonStep < activeCourseData.items.length - 1 ? "Next →" : lessonMode === "learn" ? "Review 🔄" : "Complete ✅"}
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {/* ── LEARN TAB ── */}
        {tab === "learn" && (
          <div className="slide">
            <div style={{ marginBottom: 22 }}>
              <div className="section-title">Hallo, {userName}! 🇩🇪</div>
              <div className="section-sub">{completedCount}/{totalLessons} lessons complete · {xpTotal} XP earned</div>
              <div className="pbar"><div className="pfill" style={{ width: `${(completedCount / totalLessons) * 100}%`, background: "linear-gradient(90deg, #00d4aa, #06b6d4)" }} /></div>
            </div>

            {/* Quick action cards */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 24 }}>
              {[
                { label: "Quick Quiz", sub: "12 mixed questions", emoji: "🧠", action: () => startQuiz("standard"), c: "#a78bfa" },
                { label: "Full Exam", sub: "25 questions · Graded", emoji: "📝", action: () => startQuiz("exam"), c: "#f97316" },
              ].map(a => (
                <button key={a.label} onClick={a.action} style={{ background: a.c + "12", border: `1px solid ${a.c}44`, borderRadius: 16, padding: "16px 14px", cursor: "pointer", textAlign: "left", transition: "transform .15s" }}
                  onMouseEnter={e => e.currentTarget.style.transform = "scale(1.02)"} onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}>
                  <span style={{ fontSize: 26, display: "block", marginBottom: 8 }}>{a.emoji}</span>
                  <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, color: "white", fontSize: 15 }}>{a.label}</div>
                  <div style={{ color: "rgba(255,255,255,.4)", fontSize: 12, marginTop: 3 }}>{a.sub}</div>
                </button>
              ))}
            </div>

            {/* FOUNDATIONS */}
            <div className="section-divider">
              <span className="level-badge" style={{ background: "#00d4aa22", color: "#00d4aa", fontSize: 13 }}>Foundation</span>
              <div className="divider-line" />
              <span style={{ fontSize: 12, color: "rgba(255,255,255,.3)", whiteSpace: "nowrap" }}>Start here</span>
            </div>

            <div style={{ background: "rgba(0,212,170,.06)", border: "1px solid rgba(0,212,170,.15)", borderRadius: 14, padding: "12px 16px", marginBottom: 14, fontSize: 13, color: "rgba(255,255,255,.6)", lineHeight: 1.6 }}>
              🎓 <strong style={{ color: "#00d4aa" }}>Start here if you're brand new!</strong> These lessons teach the alphabet, sounds, phonics, articles and numbers — before any vocabulary.
            </div>

            {FOUNDATIONS.map(lesson => {
              const done = !!completedLessons[lesson.id];
              return (
                <div key={lesson.id} className="card" onClick={() => startLesson(lesson.id, "foundation")}
                  style={{ borderColor: done ? lesson.color + "55" : "rgba(255,255,255,0.07)" }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = lesson.color + "66"; e.currentTarget.style.boxShadow = `0 6px 24px ${lesson.color}18`; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = done ? lesson.color + "55" : "rgba(255,255,255,0.07)"; e.currentTarget.style.boxShadow = "none"; }}>
                  <div className="card-top-line" style={{ background: done ? lesson.color : "transparent" }} />
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 13 }}>
                      <div style={{ width: 48, height: 48, background: lesson.color + "18", borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, flexShrink: 0 }}>
                        {lesson.emoji}
                      </div>
                      <div>
                        <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 15 }}>{lesson.title}</div>
                        <div style={{ fontSize: 12, color: "rgba(255,255,255,.4)", marginTop: 3 }}>{lesson.description.slice(0, 55)}...</div>
                        <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
                          <span className="level-badge" style={{ background: lesson.color + "22", color: lesson.color, fontSize: 11 }}>{lesson.level}</span>
                          <span className="xp-badge" style={{ fontSize: 11 }}>+{lesson.xp} XP</span>
                        </div>
                      </div>
                    </div>
                    <div style={{ fontSize: done ? 22 : 18, color: done ? "#00d4aa" : "rgba(255,255,255,.25)", flexShrink: 0 }}>{done ? "✅" : "→"}</div>
                  </div>
                </div>
              );
            })}

            {/* VOCABULARY LESSONS by level */}
            {["A1", "A2", "B1", "B2"].map(lvl => {
              const lvlLessons = LESSONS.filter(l => l.level === lvl);
              if (!lvlLessons.length) return null;
              return (
                <div key={lvl}>
                  <div className="section-divider">
                    <span className="level-badge" style={{ background: getLevelColor(lvl) + "22", color: getLevelColor(lvl), fontSize: 13 }}>{lvl}</span>
                    <div className="divider-line" />
                  </div>
                  {lvlLessons.map(lesson => {
                    const done = !!completedLessons[lesson.id];
                    return (
                      <div key={lesson.id} className="card" onClick={() => startLesson(lesson.id, "lesson")}
                        style={{ borderColor: done ? lesson.color + "55" : "rgba(255,255,255,0.07)" }}
                        onMouseEnter={e => { e.currentTarget.style.borderColor = lesson.color + "66"; e.currentTarget.style.boxShadow = `0 6px 24px ${lesson.color}18`; }}
                        onMouseLeave={e => { e.currentTarget.style.borderColor = done ? lesson.color + "55" : "rgba(255,255,255,0.07)"; e.currentTarget.style.boxShadow = "none"; }}>
                        <div className="card-top-line" style={{ background: done ? lesson.color : "transparent" }} />
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 13 }}>
                            <div style={{ width: 48, height: 48, background: lesson.color + "18", borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, flexShrink: 0 }}>
                              {lesson.emoji}
                            </div>
                            <div>
                              <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 15 }}>{lesson.title}</div>
                              <div style={{ fontSize: 12, color: "rgba(255,255,255,.4)", marginTop: 3 }}>{lesson.items.length} items · {lesson.xp} XP</div>
                              <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
                                <span className="level-badge" style={{ background: lesson.color + "22", color: lesson.color, fontSize: 11 }}>{lesson.level}</span>
                              </div>
                            </div>
                          </div>
                          <div style={{ fontSize: done ? 22 : 18, color: done ? "#00d4aa" : "rgba(255,255,255,.25)", flexShrink: 0 }}>{done ? "✅" : "→"}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        )}

        {/* ── PRONUNCIATION TAB ── */}
        {tab === "pronounce" && (
          <div className="slide">
            <div className="section-title">Pronunciation Studio 🔊</div>
            <div className="section-sub" style={{ marginBottom: 20 }}>Tap any letter or pattern to hear it. German pronunciation is consistent — once you learn the rules, you can read anything!</div>

            {/* Alphabet grid */}
            <div className="dash-card" style={{ marginBottom: 14 }}>
              <div className="dash-title">🔤 The German Alphabet (30 letters)</div>
              <div className="alphabet-grid">
                {ALPHABET.map(a => (
                  <div key={a.letter} className="alpha-item" onClick={() => speak(a.example, 0.75)}
                    onMouseEnter={e => e.currentTarget.style.borderColor = "#00d4aa44"} onMouseLeave={e => e.currentTarget.style.borderColor = "rgba(255,255,255,.07)"}>
                    <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 20, fontWeight: 800, color: "#00d4aa" }}>{a.letter}</div>
                    <div style={{ fontSize: 11, color: "rgba(255,255,255,.45)", marginTop: 4 }}>{a.sound}</div>
                    <div style={{ fontSize: 10, color: "rgba(255,255,255,.25)", marginTop: 2 }}>{a.ipa}</div>
                  </div>
                ))}
              </div>
              <div style={{ fontSize: 12, color: "rgba(255,255,255,.3)", marginTop: 10, textAlign: "center" }}>Tap any letter to hear it pronounced 🔊</div>
            </div>

            {/* Phonics rules */}
            <div className="dash-card" style={{ marginBottom: 14 }}>
              <div className="dash-title">🎵 Key Phonics Rules</div>
              {PHONICS.map(p => (
                <div key={p.pattern} className="phonics-card" style={{ marginBottom: 10 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                    <div>
                      <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 22, fontWeight: 800, color: "#a78bfa" }}>{p.pattern}</div>
                      <div style={{ fontSize: 14, color: "#00d4aa", marginTop: 2 }}>sounds like: <strong>{p.sound}</strong></div>
                    </div>
                    <PronounceBtn text={p.examples[0]} />
                  </div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
                    {p.examples.map(ex => (
                      <button key={ex} onClick={() => speak(ex, 0.75)} style={{ background: "rgba(167,139,250,.1)", border: "1px solid rgba(167,139,250,.25)", borderRadius: 8, padding: "4px 12px", color: "#a78bfa", fontSize: 14, cursor: "pointer", fontFamily: "'Syne', sans-serif", fontWeight: 700 }}>
                        {ex} 🔊
                      </button>
                    ))}
                  </div>
                  <div style={{ fontSize: 13, color: "rgba(255,255,255,.45)", fontStyle: "italic" }}>💡 {p.tip}</div>
                </div>
              ))}
            </div>

            {/* Tongue twisters */}
            <div className="dash-card">
              <div className="dash-title">🌀 Practice Sentences</div>
              {[
                { de: "Ich spreche ein bisschen Deutsch.", en: "I speak a little German." },
                { de: "Der Zug kommt um acht Uhr.", en: "The train comes at eight o'clock." },
                { de: "Heute ist das Wetter schön.", en: "Today the weather is beautiful." },
                { de: "Können Sie das bitte wiederholen?", en: "Can you please repeat that?" },
                { de: "Ich lerne jeden Tag Deutsch.", en: "I learn German every day." },
                { de: "Das Buch liegt auf dem Tisch.", en: "The book is on the table." },
              ].map((s, i) => (
                <div key={i} style={{ background: "rgba(255,255,255,.03)", border: "1px solid rgba(255,255,255,.06)", borderRadius: 12, padding: "13px 15px", marginBottom: 9 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                    <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 15, fontWeight: 700, color: "#06b6d4", flex: 1 }}>{s.de}</div>
                    <PronounceBtn text={s.de} size={14} />
                  </div>
                  <div style={{ fontSize: 13, color: "rgba(255,255,255,.4)" }}>{s.en}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── QUIZ TAB ── */}
        {tab === "quiz" && (
          <div className="slide">
            {quizDone ? (
              <div>
                <div style={{ textAlign: "center", paddingBottom: 24 }}>
                  <div style={{ fontSize: 62, marginBottom: 12 }}>
                    {quizScore / quizSet.length >= 0.8 ? "🏆" : quizScore / quizSet.length >= 0.5 ? "👍" : "📚"}
                  </div>
                  <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 26, fontWeight: 800 }}>
                    {quizType === "exam" ? "Exam Results" : "Quiz Complete!"}
                  </div>
                  <div style={{ fontSize: 52, fontWeight: 800, fontFamily: "'Syne', sans-serif", marginTop: 10, color: quizScore / quizSet.length >= 0.8 ? "#00d4aa" : quizScore / quizSet.length >= 0.5 ? "#f59e0b" : "#ff6b6b" }}>
                    {Math.round((quizScore / quizSet.length) * 100)}%
                  </div>
                  <div style={{ color: "rgba(255,255,255,.5)", marginTop: 4 }}>{quizScore} / {quizSet.length} correct</div>
                  {quizType === "exam" && (
                    <div style={{ marginTop: 14 }}>
                      <span style={{ background: "rgba(0,212,170,.15)", color: "#00d4aa", padding: "8px 18px", borderRadius: 20, fontSize: 14, fontWeight: 600 }}>
                        {getProfLabel(Math.round((quizScore / quizSet.length) * 100))}
                      </span>
                    </div>
                  )}
                </div>
                <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 16, marginBottom: 12 }}>Answer Review</div>
                {quizAnswers.map((a, i) => (
                  <div key={i} style={{ background: a.isCorrect ? "rgba(0,212,170,.07)" : "rgba(255,107,107,.07)", border: `1px solid ${a.isCorrect ? "#00d4aa33" : "#ff6b6b33"}`, borderRadius: 13, padding: "13px 16px", marginBottom: 9, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 15 }}>{a.q}</div>
                      {!a.isCorrect && <div style={{ color: "rgba(255,255,255,.4)", fontSize: 13, marginTop: 2 }}>You answered: {a.selected}</div>}
                      <div style={{ color: "#00d4aa", fontSize: 13, marginTop: 2 }}>✓ {a.correct}</div>
                    </div>
                    <span style={{ fontSize: 20 }}>{a.isCorrect ? "✅" : "❌"}</span>
                  </div>
                ))}
                <div style={{ display: "flex", gap: 12, marginTop: 18 }}>
                  <button className="btn-ghost" style={{ flex: 1 }} onClick={() => setTab("learn")}>Back to Lessons</button>
                  <button className="btn-primary" style={{ flex: 1 }} onClick={() => startQuiz(quizType)}>Try Again</button>
                </div>
              </div>
            ) : quizSet.length > 0 ? (
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
                  <div>
                    <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 18 }}>{quizType === "exam" ? "📝 Full Exam" : "🧠 Quick Quiz"}</div>
                    <div style={{ color: "rgba(255,255,255,.4)", fontSize: 13, marginTop: 2 }}>Question {quizIdx + 1} of {quizSet.length}</div>
                  </div>
                  <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 22, color: "#00d4aa" }}>{quizScore}pts</div>
                </div>
                <div className="pbar" style={{ marginBottom: 24 }}><div className="pfill" style={{ width: `${(quizIdx / quizSet.length) * 100}%`, background: "linear-gradient(90deg,#00d4aa,#a78bfa)" }} /></div>

                <div style={{ background: "#0e0e1a", border: "2px solid rgba(0,212,170,.2)", borderRadius: 20, padding: "26px 20px", marginBottom: 20, textAlign: "center" }}>
                  <div style={{ fontSize: 12, color: "rgba(255,255,255,.35)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>What does this mean in English?</div>
                  <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 32, fontWeight: 800, color: "#00d4aa", marginBottom: 10 }}>{quizSet[quizIdx].question}</div>
                  <div style={{ display: "flex", justifyContent: "center", gap: 10 }}>
                    <span style={{ fontSize: 11, color: "rgba(255,255,255,.3)", background: "rgba(255,255,255,.05)", borderRadius: 8, padding: "3px 10px" }}>{quizSet[quizIdx].level}</span>
                    <PronounceBtn text={quizSet[quizIdx].speak || quizSet[quizIdx].question} size={14} />
                  </div>
                </div>

                <div>
                  {quizSet[quizIdx].options.map(opt => {
                    let cls = "quiz-opt";
                    if (quizSelected !== null) {
                      if (opt === quizSet[quizIdx].correct) cls += " correct";
                      else if (opt === quizSelected) cls += " wrong";
                    }
                    return (
                      <button key={opt} className={cls} onClick={() => handleAnswer(opt)}>
                        {quizSelected !== null && opt === quizSet[quizIdx].correct && "✓ "}
                        {quizSelected !== null && opt === quizSelected && opt !== quizSet[quizIdx].correct && "✗ "}
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {quizSelected !== null && quizSet[quizIdx].example && (
                  <div style={{ marginTop: 12, padding: "13px 16px", background: "rgba(255,255,255,.03)", borderRadius: 12, border: "1px solid rgba(255,255,255,.05)", color: "rgba(255,255,255,.6)", fontSize: 14, fontStyle: "italic" }}>
                    💡 {quizSet[quizIdx].example}
                  </div>
                )}
              </div>
            ) : (
              <div style={{ textAlign: "center", padding: "60px 16px" }}>
                <div style={{ fontSize: 60, marginBottom: 14 }}>🧠</div>
                <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 22, fontWeight: 700 }}>Ready to Test Yourself?</div>
                <div style={{ color: "rgba(255,255,255,.4)", marginTop: 8, marginBottom: 28 }}>Pick a quiz format to begin</div>
                <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
                  <button onClick={() => startQuiz("standard")} style={{ background: "rgba(167,139,250,.12)", border: "1px solid rgba(167,139,250,.35)", color: "white", borderRadius: 14, padding: "15px 24px", cursor: "pointer", fontSize: 15, fontFamily: "'DM Sans', sans-serif" }}>🧠 Quick Quiz (12Q)</button>
                  <button onClick={() => startQuiz("exam")} style={{ background: "rgba(249,115,22,.12)", border: "1px solid rgba(249,115,22,.35)", color: "white", borderRadius: 14, padding: "15px 24px", cursor: "pointer", fontSize: 15, fontFamily: "'DM Sans', sans-serif" }}>📝 Full Exam (25Q)</button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── PORTFOLIO TAB ── */}
        {tab === "portfolio" && (
          <div className="slide">
            <div className="section-title">{userName}'s Portfolio 🏅</div>
            <div className="section-sub" style={{ marginBottom: 20 }}>Your full German learning record</div>

            <div style={{ background: "linear-gradient(135deg, #0a2820, #081828)", border: "1px solid rgba(0,212,170,.3)", borderRadius: 20, padding: "22px", marginBottom: 18, position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", top: -18, right: -18, fontSize: 90, opacity: .06, pointerEvents: "none" }}>🇩🇪</div>
              <div style={{ fontSize: 12, color: "rgba(0,212,170,.7)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>Current Level</div>
              <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 24, fontWeight: 800 }}>{proficiency}</div>
              <div style={{ color: "rgba(255,255,255,.4)", fontSize: 13, marginTop: 3 }}>Based on {quizHistory.length} quiz{quizHistory.length !== 1 ? "zes" : ""} · {completedCount} lessons done</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginTop: 16 }}>
                {[{ l: "Avg Score", v: avgScore + "%", c: "#00d4aa" }, { l: "Total XP", v: xpTotal, c: "#f59e0b" }, { l: "Streak", v: "🔥" + streak, c: "#f97316" }].map(s => (
                  <div key={s.l} style={{ background: "rgba(0,0,0,.35)", borderRadius: 12, padding: "11px", textAlign: "center" }}>
                    <div style={{ fontSize: 11, color: "rgba(255,255,255,.35)", textTransform: "uppercase", letterSpacing: .4, marginBottom: 3 }}>{s.l}</div>
                    <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 20, color: s.c }}>{s.v}</div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 16, marginBottom: 12 }}>Completed Lessons</div>
            {Object.keys(completedLessons).length === 0
              ? <div className="empty">Complete your first lesson to build your portfolio! 🎯</div>
              : [...FOUNDATIONS, ...LESSONS].filter(l => completedLessons[l.id]).map(l => (
                <div key={l.id} style={{ background: "#0e0e1a", border: `1px solid ${l.color}44`, borderRadius: 14, padding: "14px 18px", marginBottom: 9, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <span style={{ fontSize: 22 }}>{l.emoji}</span>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 15 }}>{l.title}</div>
                      <div style={{ fontSize: 12, color: "rgba(255,255,255,.4)", marginTop: 2 }}>{l.items.length} items · {l.level}</div>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <span className="xp-badge">+{l.xp} XP</span>
                    <span style={{ fontSize: 20 }}>✅</span>
                  </div>
                </div>
              ))
            }

            <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 16, margin: "20px 0 12px" }}>Quiz History</div>
            {quizHistory.length === 0
              ? <div className="empty">No quizzes yet. Take your first quiz! 🧠</div>
              : [...quizHistory].reverse().map((q, i) => (
                <div key={i} style={{ background: "#0e0e1a", border: "1px solid rgba(255,255,255,.07)", borderRadius: 14, padding: "13px 18px", marginBottom: 9, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 15 }}>{q.type === "exam" ? "📝 Exam" : "🧠 Quick Quiz"} · {q.date}</div>
                    <div style={{ fontSize: 12, color: "rgba(255,255,255,.4)", marginTop: 2 }}>{q.score}/{q.total} correct</div>
                  </div>
                  <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 22, color: q.pct >= 80 ? "#00d4aa" : q.pct >= 50 ? "#f59e0b" : "#ff6b6b" }}>{q.pct}%</div>
                </div>
              ))
            }
          </div>
        )}

        {/* ── DASHBOARD TAB ── */}
        {tab === "dashboard" && (
          <div className="slide">
            <div className="section-title">Intelligence Panel 📊</div>
            <div className="section-sub" style={{ marginBottom: 20 }}>{userName}'s German analytics</div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
              {[
                { l: "Proficiency", v: avgScore || Math.round((completedCount / totalLessons) * 55), u: "%", c: "#00d4aa", i: "🎯" },
                { l: "Total XP", v: xpTotal, u: "", c: "#f59e0b", i: "⭐" },
                { l: "Lessons Done", v: completedCount, u: `/${totalLessons}`, c: "#06b6d4", i: "✅" },
                { l: "Quizzes Taken", v: quizHistory.length, u: "", c: "#a78bfa", i: "🧠" },
              ].map(k => (
                <div key={k.l} className="kpi-card">
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: 20 }}>{k.i}<span style={{ fontSize: 10, color: "rgba(255,255,255,.25)", alignSelf: "center", textTransform: "uppercase", letterSpacing: .5 }}>KPI</span></div>
                  <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 28, fontWeight: 800, color: k.c }}>{k.v}<span style={{ fontSize: 15, color: "rgba(255,255,255,.3)" }}>{k.u}</span></div>
                  <div style={{ fontSize: 12, color: "rgba(255,255,255,.4)", marginTop: 4 }}>{k.l}</div>
                </div>
              ))}
            </div>

            <div className="dash-card">
              <div className="dash-title">🏆 CEFR Level Tracker</div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                {["Foundation", "A1", "A2", "B1", "B2", "C1"].map(l => {
                  const active = proficiency.includes(l.replace("Foundation", "Foundation"));
                  const isActive = proficiency.startsWith(l) || (l === "Foundation" && proficiency.includes("Foundation"));
                  return (
                    <div key={l} style={{ flex: 1, textAlign: "center" }}>
                      <div style={{ height: 8, borderRadius: 4, margin: "0 2px", background: isActive ? getLevelColor(l) : "rgba(255,255,255,.08)", transition: "background .5s" }} />
                      <div style={{ fontSize: l === "Foundation" ? 8 : 10, marginTop: 5, color: isActive ? getLevelColor(l) : "rgba(255,255,255,.25)", fontWeight: isActive ? 700 : 400 }}>{l === "Foundation" ? "Fund." : l}</div>
                    </div>
                  );
                })}
              </div>
              <div style={{ textAlign: "center", fontFamily: "'Syne', sans-serif", fontWeight: 700, color: "#00d4aa", fontSize: 16 }}>{proficiency}</div>
            </div>

            <div className="dash-card">
              <div className="dash-title">📚 Lesson Progress</div>
              {[...FOUNDATIONS, ...LESSONS].map(l => (
                <div key={l.id} style={{ marginBottom: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5, fontSize: 12, color: "rgba(255,255,255,.6)" }}>
                    <span style={{ display: "flex", gap: 6 }}><span>{l.emoji}</span>{l.title}</span>
                    <span style={{ color: completedLessons[l.id] ? l.color : "rgba(255,255,255,.25)", fontWeight: 600 }}>{completedLessons[l.id] ? "100%" : "0%"}</span>
                  </div>
                  <div className="pbar"><div className="pfill" style={{ width: completedLessons[l.id] ? "100%" : "0%", background: l.color }} /></div>
                </div>
              ))}
            </div>

            <div className="dash-card">
              <div className="dash-title">📈 Quiz Score Trend</div>
              {quizHistory.length === 0
                ? <div style={{ textAlign: "center", padding: 20, color: "rgba(255,255,255,.3)", fontSize: 14 }}>Take some quizzes to see your trend!</div>
                : (
                  <>
                    <div style={{ display: "flex", alignItems: "flex-end", gap: 5, height: 110, marginBottom: 8, padding: "0 4px" }}>
                      {quizHistory.map((q, i) => (
                        <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 3, height: "100%", justifyContent: "flex-end" }}>
                          <div style={{ fontSize: 10, color: "rgba(255,255,255,.35)" }}>{q.pct}%</div>
                          <div style={{ width: "100%", minHeight: 4, height: q.pct + "px", borderRadius: "5px 5px 0 0", background: q.pct >= 80 ? "#00d4aa" : q.pct >= 50 ? "#f59e0b" : "#ff6b6b", transition: "height .8s ease" }} />
                          <div style={{ fontSize: 10 }}>{q.type === "exam" ? "📝" : "🧠"}</div>
                        </div>
                      ))}
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "rgba(255,255,255,.3)" }}>
                      <span>Earliest</span><span>Avg: {avgScore}%</span><span>Latest</span>
                    </div>
                  </>
                )}
            </div>

            <div className="dash-card">
              <div className="dash-title">⚡ Quick Stats</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
                {[
                  { l: "Best Score", v: quizHistory.length ? Math.max(...quizHistory.map(q => q.pct)) + "%" : "—", c: "#00d4aa" },
                  { l: "Exams Done", v: quizHistory.filter(q => q.type === "exam").length, c: "#f97316" },
                  { l: "Streak Days", v: streak, c: "#ec4899" },
                  { l: "XP Earned", v: xpTotal, c: "#f59e0b" },
                  { l: "Completion", v: Math.round((completedCount / totalLessons) * 100) + "%", c: "#06b6d4" },
                  { l: "Avg Quiz", v: avgScore + "%", c: "#a78bfa" },
                ].map(s => (
                  <div key={s.l} style={{ background: "rgba(0,0,0,.3)", borderRadius: 12, padding: "11px 10px", textAlign: "center" }}>
                    <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 20, color: s.c }}>{s.v}</div>
                    <div style={{ fontSize: 11, color: "rgba(255,255,255,.35)", marginTop: 3, lineHeight: 1.3 }}>{s.l}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="dash-card">
              <div className="dash-title">💡 Personalised Recommendations</div>
              {completedCount === 0 && (
                <div className="rec-item" style={{ borderColor: "rgba(0,212,170,.2)", background: "rgba(0,212,170,.06)" }}>
                  <div className="rec-title" style={{ color: "#00d4aa" }}>🔤 Start with the Alphabet!</div>
                  <div className="rec-sub">Begin with Foundation lessons — sounds, phonics and articles before vocabulary.</div>
                </div>
              )}
              {completedCount > 0 && completedCount < totalLessons && (
                <div className="rec-item" style={{ borderColor: "rgba(6,182,212,.2)", background: "rgba(6,182,212,.06)" }}>
                  <div className="rec-title" style={{ color: "#06b6d4" }}>📖 Keep Going, {userName}!</div>
                  <div className="rec-sub">{totalLessons - completedCount} lessons remaining. Consistency builds fluency!</div>
                </div>
              )}
              {quizHistory.length < 3 && (
                <div className="rec-item" style={{ borderColor: "rgba(167,139,250,.2)", background: "rgba(167,139,250,.06)" }}>
                  <div className="rec-title" style={{ color: "#a78bfa" }}>🧠 Test Your Knowledge</div>
                  <div className="rec-sub">Take more quizzes to get an accurate proficiency score and track improvement!</div>
                </div>
              )}
              {avgScore > 0 && avgScore < 60 && (
                <div className="rec-item" style={{ borderColor: "rgba(249,115,22,.2)", background: "rgba(249,115,22,.06)" }}>
                  <div className="rec-title" style={{ color: "#f97316" }}>🔁 Review Foundation Lessons</div>
                  <div className="rec-sub">Your score is {avgScore}%. Revisit alphabet and phonics — they unlock everything else!</div>
                </div>
              )}
              {avgScore >= 75 && (
                <div className="rec-item" style={{ borderColor: "rgba(245,158,11,.2)", background: "rgba(245,158,11,.06)" }}>
                  <div className="rec-title" style={{ color: "#f59e0b" }}>🏆 Outstanding, {userName}!</div>
                  <div className="rec-sub">You're at {avgScore}%! Try the Pronunciation Studio to polish your accent.</div>
                </div>
              )}
              {completedCount === totalLessons && (
                <div className="rec-item" style={{ borderColor: "rgba(0,212,170,.3)", background: "rgba(0,212,170,.08)" }}>
                  <div className="rec-title" style={{ color: "#00d4aa" }}>🎓 All Lessons Complete!</div>
                  <div className="rec-sub">Wunderbar, {userName}! Take the Full Exam to get your official proficiency rating.</div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* BOTTOM NAV */}
      <nav className="bottom-nav">
        {[
          { id: "learn", label: "Learn", icon: "📖" },
          { id: "pronounce", label: "Sounds", icon: "🔊" },
          { id: "quiz", label: "Quiz", icon: "🧠" },
          { id: "portfolio", label: "Portfolio", icon: "🏅" },
          { id: "dashboard", label: "Dashboard", icon: "📊" },
        ].map(n => (
          <button key={n.id} className={`nav-btn ${tab === n.id ? "active" : ""}`} onClick={() => { setTab(n.id); if (screen !== "app") setScreen("app"); }}>
            <span style={{ fontSize: 21 }}>{n.icon}</span>
            <span>{n.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}