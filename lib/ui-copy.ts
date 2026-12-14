/**
 * The app's own words: the labels, headings and messages that sit around the
 * guides. English is the default; Hinglish is the other one. Guide text itself
 * lives in data/steps.json, one line per language, and is not in here.
 */

export type UiLang = "en" | "hi";

export const DEFAULT_UI_LANG: UiLang = "en";

/** Shown on the switch, in the order it is drawn. */
export const UI_LANGUAGES: { code: UiLang; label: string }[] = [
  { code: "en", label: "English" },
  { code: "hi", label: "Hinglish" },
];

type Dictionary = Record<string, string>;

const EN: Dictionary = {
  "lang.group": "App language",

  "nav.how": "How it works",
  "nav.what": "What it does",
  "nav.guides": "Guides",
  "nav.open": "Open a guide",

  "hero.kicker": "For the people who get stuck on their phone",
  "hero.titleLead": "Which button?",
  "hero.titleTail": "Quickyy shows you.",
  "hero.body":
    "A daughter or son sets up a guide once. After that Quickyy rings the right spot on the screenshot, says the step out loud, and you tap the button yourself. Nothing happens on its own.",
  "hero.cta": "Start a guide",
  "hero.ctaAlt": "Make your own guide",
  "hero.speech":
    "Type 1,250 in the amount box, then tap Continue below.",

  "how.title": "How it works",
  "how.1.title": "Set it up once",
  "how.1.body":
    "Add screenshots, put a ring on the spot to tap, and write the line in the language she reads. One guide takes five minutes.",
  "how.2.title": "Quickyy shows the way",
  "how.2.body":
    "At every step the ring sits on that one button and the line is read out loud. The next step waits until you are ready.",
  "how.3.title": "Help is one button away",
  "how.3.body":
    "Tap \"I am stuck\". WhatsApp opens with a message ready for the person who made the guide; you press Send.",

  "what.title": "What Quickyy does",
  "what.1.title": "A ring on the right button",
  "what.1.body":
    "The ring sits on the exact spot to tap on the screenshot, whatever size the phone is.",
  "what.2.title": "Read out in her language",
  "what.2.body":
    "The line stays on screen in plain Roman script and is read aloud by a voice in that language. Marathi, Punjabi, Gujarati and Bengali too.",
  "what.3.title": "It shows what to type",
  "what.3.body":
    "A name, an address, a consumer number: shown in big letters with a Copy button. No typing it out and getting it wrong.",
  "what.4.title": "Without touching the screen",
  "what.4.body":
    "Say \"next\", \"back\" or \"say that again\" to move the guide. The mic stays off until you turn it on.",
  "what.5.title": "Before any money moves",
  "what.5.body":
    "Where money is taken, the PIN step is shown on its own, and it says plainly not to share the PIN with anyone.",
  "what.6.title": "It does nothing by itself",
  "what.6.body":
    "Quickyy shows, explains and speaks. You tap the button. You also press Send on the WhatsApp message.",
  "what.testingLabel": "Still being tested:",
  "what.testing": "sending a guide straight from one phone to another.",

  "guides.title": "Guides you can open now",
  "guides.body":
    "Nine guides are ready, each with its screenshots. Open any of them.",
  "guides.steps": "{n} steps",
  "sample.line": "Sample guide: the screen in the picture is an example, not your phone.",

  "why.title": "Why it matters",
  "why.body":
    "Websites and apps assume everyone knows where the button is. Every home has one person who ends up showing it again and again, and that person has no time.",
  "why.stat1.body":
    "of people over 65 finish a task on a website, against 74.5% of people aged 21 to 55.",
  "why.stat2.body":
    "of people over 65 say they need someone with them to use a new device.",

  "open.title": "Open it and try",
  "open.body":
    "This is a prototype that runs in the browser. No account, no server: the guides you make, their screenshots and details stay in this browser, and you send the \"I am stuck\" message yourself from WhatsApp.",
  "open.cta": "Start a guide",
  "open.ctaAlt": "Make your own guide",

  "footer.left": "Quickyy: phone tasks, one step at a time, in your own language.",
  "footer.right": "Built by a daughter who got tired of explaining the same button again.",

  "guide.back": "Plain demo",
  "guide.note": "Guided steps, spoken out loud",
  "demo.back": "Home",
  "demo.note": "Send money, 3 screens",
  "demo.body":
    "Dummy data only. The same three screens also run as a guided walk through, one spoken step at a time.",
  "demo.cta": "Open the guided version",

  "public.tagline": "One step, one voice",
  "public.loading": "Opening the guide...",
  "public.failedTitle": "This link could not open.",
  "public.failedBody":
    "Check the internet, or ask whoever sent the link to send it again.",
  "public.missingTitle": "There is no guide at this link.",
  "public.missingBody":
    "The link may be old, or the person who made the guide may have closed it. Ask whoever sent it to you again.",
  "public.whatIs": "What is quickyy",
  "public.shared": "Shared guide",

  "signin.title": "Sign in to quickyy",
  "signin.why":
    "Every guide is private, so quickyy asks for your email before it shows one. The link comes to your inbox, and there is no password to remember.",
  "signin.email": "Your email",
  "signin.send": "Send me the link",
  "signin.sending": "Sending",
  "signin.sent":
    "The link is sent. Open your mail on this phone and tap it. Quickyy opens by itself.",
  "signin.badEmail": "Type your email first.",
  "signin.failed": "The link did not go. Try again in a moment.",
  "signin.noCloud": "Sign-in is not switched on in this version.",
  "signin.checking": "Checking this phone...",
  "signin.linkFailed":
    "That link is old, or it was opened on a different phone. Send a fresh one.",
  "signin.back": "Home",

  "signup.title": "Make your account",
  "signup.why":
    "An email and a password, that is all. A 6-digit code comes to that email, and you type it on the next screen.",
  "signup.email": "Your email",
  "signup.password": "Choose a password",
  "signup.passwordHint": "At least 6 characters.",
  "signup.submit": "Create account",
  "signup.busy": "Making your account",
  "signup.badEmail": "Type your email first.",
  "signup.badPassword": "Use at least 6 characters for the password.",
  "signup.haveAccount": "Already have an account? Log in",

  "verify.title": "Check your mail",
  "verify.why": "A 6-digit code is on its way to {email}. Type it here and your account is ready.",
  "verify.code": "The 6-digit code",
  "verify.submit": "Verify",
  "verify.busy": "Checking the code",
  "verify.resend": "Send the code again",
  "verify.resending": "Sending again",
  "verify.resent": "A new code is on its way. The old one stops working.",
  "verify.badCode": "Type the 6 digits from your mail.",
  "verify.wrongEmail": "Wrong email? Go back",
  "verify.noEmail": "There is no email to check here. Start again from the sign-up screen.",
  "verify.sentAgain": "This account is not verified yet. A new code went to {email}.",

  "login.why":
    "Your email and your password. Every guide is private, so quickyy asks first.",
  "login.password": "Your password",
  "login.submit": "Log in",
  "login.busy": "Logging in",
  "login.badPassword": "Type your password first.",
  "login.newHere": "New here? Make an account",
  "login.useLink": "Email me a link instead",
  "login.usePassword": "Use a password instead",

  "auth.err.wrong-password": "That email and password do not match. Try again.",
  "auth.err.unverified": "This account is not verified yet. A new code is on its way.",
  "auth.err.exists": "This email already has an account. Log in instead.",
  "auth.err.weak": "That password is too short. Use at least 6 characters.",
  "auth.err.busy": "Too many tries just now. Wait a minute and try again.",
  "auth.err.old-code": "That code is old. Ask for a new one.",
  "auth.err.off": "New accounts are switched off in this version.",
  "auth.err.other": "That did not work. Try again in a moment.",

  "account.title": "Your account",
  "account.signedInAs": "Signed in as",
  "account.why":
    "Your guides follow this email to your other devices. Signing out leaves every guide on this phone and stops the sync.",
  "account.signOut": "Sign out",
  "account.signingOut": "Signing out",
  "account.back": "Back",
  "account.guides": "Back to the guides",
  "account.signedOut": "You are signed out on this phone.",
  "account.signIn": "Sign in",
  "account.checking": "Checking this phone...",
  "account.off": "Sign-in is not switched on in this version, so there is no account to show.",
  "account.failed": "Signing out did not work. Try again in a moment.",

  "ask.title": "Ask",
  "ask.placeholder": "Ask anything about this screen",
  "ask.disclosure":
    "Ask sends your question to Google. Along with it: the guide name, the step number, the step title, the line for this step, and the language you picked. The screenshot is not sent. The answer comes back to your phone.",
  "ask.accept": "Got it",
  "ask.send": "Ask",
  "ask.sending": "Asking",
  "ask.note": "The question goes to Google. The screenshot does not.",
  "ask.empty": "Write your question first.",
  "ask.failed": "No answer came back.",
  "ask.err.signIn": "Sign in again to ask. Your sign-in has ended.",
  "ask.err.notConfigured": "Ask is not switched on in this version.",
  "ask.err.busy": "Too many questions just now. Try again in a minute.",
  "ask.err.slow": "The answer took too long. Try again.",
  "ask.err.offline": "No internet. Try again in a moment.",
  "ask.err.notWorking": "Ask is not working right now. Try again later.",
};

const HI: Dictionary = {
  "lang.group": "App ki bhasha",

  "nav.how": "Kaise chalta hai",
  "nav.what": "Kya karta hai",
  "nav.guides": "Guides",
  "nav.open": "Guide kholo",

  "hero.kicker": "Unke liye jo phone par atak jaate hain",
  "hero.titleLead": "Kaunsa button?",
  "hero.titleTail": "Quickyy dikha dega.",
  "hero.body":
    "Beti ya beta ek baar guide bana deta hai. Uske baad Quickyy screenshot par ring ghumata hai, Hinglish mein bolke batata hai, aur aap khud button dabate ho. Kuch bhi apne aap nahi hota.",
  "hero.cta": "Guide chalao",
  "hero.ctaAlt": "Apna guide banao",
  "hero.speech": "Rakam wale khaane mein 1,250 likho, phir neeche Continue dabao.",

  "how.title": "Kaise chalta hai",
  "how.1.title": "Ek baar set karo",
  "how.1.body":
    "Screenshots daalo, jahan dabana hai wahan ring rakho, aur Hinglish mein line likho. Paanch minute mein ek guide taiyaar.",
  "how.2.title": "Quickyy raasta dikhata hai",
  "how.2.body":
    "Har kadam par ring usi button par jaati hai aur line awaaz mein sunai deti hai. Aap taiyaar ho tab agla kadam.",
  "how.3.title": "Madad ek button door",
  "how.3.body":
    "\"Main atak gayi\" dabao. Jisne guide banaya uske liye WhatsApp par message taiyaar khulta hai, bhejne ke liye Send dabana hai.",

  "what.title": "Quickyy kya karta hai",
  "what.1.title": "Sahi button par ring",
  "what.1.body":
    "Screenshot par theek wahi jagah ring ghoomti hai jahan dabana hai, phone kisi bhi size ka ho.",
  "what.2.title": "Awaaz mein Hinglish",
  "what.2.body":
    "Line screen par Roman Hinglish mein rehti hai, aur sunane ke liye Hindi awaaz. Marathi, Punjabi, Gujarati aur Bengali bhi.",
  "what.3.title": "Type karna bhi sikhata hai",
  "what.3.body":
    "Naam, pata, consumer number: bade aksharon mein dikhta hai aur Copy button milta hai. Type karke galti karne ki zaroorat nahi.",
  "what.4.title": "Bina haath lagaye",
  "what.4.body":
    "\"Aage\", \"peeche\", \"phir se bolo\" bolke guide chalta hai. Mic tab tak band rehta hai jab tak aap on na karo.",
  "what.5.title": "Paisa jaane se pehle",
  "what.5.body":
    "Jahan paisa katta hai, wahan PIN ka kadam alag se bataya jaata hai, aur PIN kisi ko na batane ki baat saaf likhi hoti hai.",
  "what.6.title": "Kuch khud nahi karta",
  "what.6.body":
    "Quickyy dikhata hai, samjhata hai, bolta hai. Button aap dabate ho. WhatsApp ka message bhi aap Send karte ho.",
  "what.testingLabel": "Abhi test mein:",
  "what.testing": "guide ko ek phone se doosre phone par seedha bhejna.",

  "guides.title": "Abhi kaun kaun se kaam",
  "guides.body": "Nau guide taiyaar hain, har ek screenshot ke saath. Koi bhi kholo aur dekho.",
  "guides.steps": "{n} kadam",
  "sample.line": "Yeh sample guide hai: photo wali screen sirf example hai, aapka phone nahi.",

  "why.title": "Kyun zaroori hai",
  "why.body":
    "Website aur apps maan lete hain ki sabko pata hai button kahan hota hai. Ghar mein ek hi banda hota hai jo har baar dikhata hai, aur uske paas time nahi hota.",
  "why.stat1.body":
    "website ke kaam 65 saal se badi umar ke log poore kar paate hain, jabki 21 se 55 saal walon ka 74.5% hota hai.",
  "why.stat2.body":
    "65 saal se badi umar ke log kehte hain ki naya device chalane ke liye unhe kisi ka saath chahiye.",

  "open.title": "Khol ke dekho",
  "open.body":
    "Yeh abhi ek prototype hai, browser mein chalta hai. Koi account nahi, koi server nahi: aapke banaye guide, unke screenshots aur details usi browser ke andar rehte hain, aur \"main atak gayi\" ka message aap khud WhatsApp se bhejte ho.",
  "open.cta": "Guide chalao",
  "open.ctaAlt": "Apna guide banao",

  "footer.left": "Quickyy: phone ke kaam, ek ek kadam, apni bhasha mein.",
  "footer.right": "Banaya ek beti ne, jo wahi button dobara samjhate samjhate thak gayi thi.",

  "guide.back": "Plain demo",
  "guide.note": "Guided steps, spoken out loud",
  "demo.back": "Home",
  "demo.note": "Send money, 3 screens",
  "demo.body":
    "Dummy data only. The same three screens also run as a guided walk through, one spoken step at a time.",
  "demo.cta": "Open the guided version",

  "public.tagline": "Ek kadam, ek awaaz",
  "public.loading": "Guide khul raha hai...",
  "public.failedTitle": "Yeh link abhi nahi khul paya.",
  "public.failedBody": "Internet check kijiye, ya jisne link bheja hai use dobara bhejne ke liye kahiye.",
  "public.missingTitle": "Is link par koi guide nahi hai.",
  "public.missingBody":
    "Ho sakta hai link purana ho, ya guide banane wale ne ise band kar diya ho. Jisne bheja tha, use dobara poochh lijiye.",
  "public.whatIs": "quickyy kya hai",
  "public.shared": "Shared guide",

  "signin.title": "quickyy mein sign in kijiye",
  "signin.why":
    "Har guide private hai, isliye quickyy pehle aapka email maangta hai. Link aapke mail mein aata hai, koi password yaad rakhne ki zaroorat nahi.",
  "signin.email": "Aapka email",
  "signin.send": "Link bhejiye",
  "signin.sending": "Bhej raha hoon",
  "signin.sent":
    "Link chala gaya. Isi phone par apna mail kholiye aur link par tap kijiye. quickyy khud khul jayega.",
  "signin.badEmail": "Pehle apna email likhiye.",
  "signin.failed": "Link nahi gaya. Thodi der baad phir koshish kijiye.",
  "signin.noCloud": "Is version mein sign-in on nahi hai.",
  "signin.checking": "Yeh phone check kar raha hoon...",
  "signin.linkFailed":
    "Yeh link purana hai, ya kisi doosre phone par khula tha. Naya link bhejiye.",
  "signin.back": "Home",

  "signup.title": "Apna account banao",
  "signup.why":
    "Bas email aur ek password. Us email par 6 ank ka code aayega, agle screen par wo daalna hai.",
  "signup.email": "Aapka email",
  "signup.password": "Password chuniye",
  "signup.passwordHint": "Kam se kam 6 akshar.",
  "signup.submit": "Account banao",
  "signup.busy": "Account ban raha hai",
  "signup.badEmail": "Pehle apna email likhiye.",
  "signup.badPassword": "Password kam se kam 6 akshar ka rakhiye.",
  "signup.haveAccount": "Pehle se account hai? Log in kijiye",

  "verify.title": "Apna mail dekhiye",
  "verify.why": "{email} par 6 ank ka code bheja hai. Yahan daaliye, account taiyaar ho jayega.",
  "verify.code": "6 ank ka code",
  "verify.submit": "Verify karo",
  "verify.busy": "Code check ho raha hai",
  "verify.resend": "Code dobara bhejiye",
  "verify.resending": "Bhej raha hoon",
  "verify.resent": "Naya code chala gaya. Purana code ab nahi chalega.",
  "verify.badCode": "Mail se 6 ank ka code likhiye.",
  "verify.wrongEmail": "Email galat hai? Wapas jaiye",
  "verify.noEmail": "Yahan check karne ke liye koi email nahi hai. Sign up screen se phir shuru kijiye.",
  "verify.sentAgain": "Yeh account abhi verify nahi hua. {email} par naya code bheja hai.",

  "login.why": "Email aur password. Har guide private hai, isliye quickyy pehle poochhta hai.",
  "login.password": "Aapka password",
  "login.submit": "Log in",
  "login.busy": "Log in ho raha hai",
  "login.badPassword": "Pehle apna password likhiye.",
  "login.newHere": "Naye ho? Account banao",
  "login.useLink": "Password ke bina, link bhejiye",
  "login.usePassword": "Password se log in karo",

  "auth.err.wrong-password": "Email aur password match nahi kar rahe. Phir koshish kijiye.",
  "auth.err.unverified": "Yeh account abhi verify nahi hua. Naya code mail par bhej diya hai.",
  "auth.err.exists": "Is email par account pehle se hai. Log in kijiye.",
  "auth.err.weak": "Password chhota hai. Kam se kam 6 akshar rakhiye.",
  "auth.err.busy": "Bahut tries ho gaye. Ek minute baad phir koshish kijiye.",
  "auth.err.old-code": "Yeh code purana hai. Naya code mangaiye.",
  "auth.err.off": "Is version mein naye account band hain.",
  "auth.err.other": "Yeh nahi hua. Thodi der baad phir koshish kijiye.",

  "account.title": "Aapka account",
  "account.signedInAs": "Is email se sign in hai",
  "account.why":
    "Aapke guide isi email ke saath doosre phone par bhi jaate hain. Sign out karne par guide isi phone par rehte hain aur sync band ho jaata hai.",
  "account.signOut": "Sign out",
  "account.signingOut": "Sign out kar raha hoon",
  "account.back": "Wapas",
  "account.guides": "Guides par wapas",
  "account.signedOut": "Is phone par aap sign out hain.",
  "account.signIn": "Sign in kijiye",
  "account.checking": "Yeh phone check kar raha hoon...",
  "account.off": "Is version mein sign-in on nahi hai, isliye dikhane ke liye koi account nahi hai.",
  "account.failed": "Sign out nahi hua. Thodi der baad phir koshish kijiye.",

  "ask.title": "Poochho",
  "ask.placeholder": "Is screen ke baare mein kuch bhi poochhiye",
  "ask.disclosure":
    "Poochho aapka sawaal Google ko bhejta hai. Saath mein yeh bhi jaata hai: guide ka naam, kadam ka number, kadam ka title, is kadam ki line, aur aapne kaunsi bhasha chuni hai. Screenshot nahi jaata. Jawab aapke phone par wapas aata hai.",
  "ask.accept": "Samajh gaya",
  "ask.send": "Poochho",
  "ask.sending": "Poochh raha hoon",
  "ask.note": "Sawaal Google ko jaata hai. Screenshot nahi.",
  "ask.empty": "Pehle apna sawaal likhiye.",
  "ask.failed": "Jawab nahi aaya.",
  "ask.err.signIn": "Poochhne ke liye phir sign in kijiye. Aapka sign-in khatam ho gaya.",
  "ask.err.notConfigured": "Poochho is version mein on nahi hai.",
  "ask.err.busy": "Abhi bahut sawaal aa gaye. Ek minute baad phir poochhiye.",
  "ask.err.slow": "Jawab aane mein bahut der lagi. Phir se poochhiye.",
  "ask.err.offline": "Internet nahi hai. Thodi der baad phir poochhiye.",
  "ask.err.notWorking": "Poochho abhi kaam nahi kar raha. Thodi der baad phir poochhiye.",
};

export const UI_COPY: Record<UiLang, Dictionary> = { en: EN, hi: HI };

/** English is the fallback, so a missing line never shows as a blank. */
export function uiText(
  language: UiLang,
  key: string,
  values?: Record<string, string | number>,
): string {
  const line = UI_COPY[language]?.[key] ?? EN[key] ?? "";

  if (!values) return line;

  return line.replace(/\{(\w+)\}/g, (whole, name: string) =>
    name in values ? String(values[name]) : whole,
  );
}

