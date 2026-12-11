/**
 * The message a stuck person sends the helper who set the guide up. It is
 * handed to WhatsApp through a wa.me link, so there is no backend and no
 * account: the phone opens WhatsApp with the text ready and she presses send.
 */

export type HelpMessageInput = {
  guideTitle: string;
  stepNumber: number;
  stepTitle: string;
  personName?: string;
  helperName?: string;
  language: string;
};

/**
 * The number WhatsApp needs: country code first, digits only. An Indian mobile
 * number is ten digits starting 6 to 9, and is turned into 91XXXXXXXXXX.
 */
export function toWhatsAppNumber(input: string | undefined): string | null {
  if (!input) return null;

  const digits = input.replace(/\D/g, "");
  if (!digits) return null;

  if (digits.length === 10) {
    return /^[6-9]/.test(digits) ? `91${digits}` : null;
  }

  if (digits.length === 11 && digits.startsWith("0")) {
    const rest = digits.slice(1);
    return /^[6-9]/.test(rest) ? `91${rest}` : null;
  }

  if (digits.length === 12 && digits.startsWith("91")) {
    return /^[6-9]/.test(digits.slice(2)) ? digits : null;
  }

  return null;
}

export function helpMessageFor({
  guideTitle,
  stepNumber,
  stepTitle,
  personName,
  helperName,
  language,
}: HelpMessageInput): string {
  const helper = helperName?.trim();
  const person = personName?.trim();
  const guide = guideTitle.trim();
  const step = `step ${stepNumber} (${stepTitle.trim()})`;

  if (language === "en") {
    const hello = helper ? `Hello ${helper},` : "Hello,";
    const who = person ? ` this is ${person}.` : "";
    return `${hello}${who} I am stuck on ${step} of the Quickyy guide "${guide}". Please tell me what to do next. Thank you.`;
  }

  const hello = helper ? `Namaste ${helper}!` : "Namaste!";
  const who = person ? ` Main ${person} hoon.` : "";
  return `${hello}${who} Quickyy guide "${guide}" mein main ${step} par atak gayi hoon. Please bata dijiye aage kya karna hai. Dhanyavaad.`;
}

export function whatsappLink(number: string, text: string): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

export type HelpLabels = {
  button: string;
  ask: (helper: string) => string;
  confirm: string;
  cancel: string;
  ready: string;
  noNumber: string;
  deviceOnly: string;
  addNumber: string;
};

const LABELS: Record<string, HelpLabels> = {
  hi: {
    button: "Main atak gayi",
    ask: (helper) => `Madad maangni hai? ${helper} ko WhatsApp par message khulega, aap Send dabaiye.`,
    confirm: "Haan, WhatsApp kholo",
    cancel: "Nahi, rehne do",
    ready: "WhatsApp khul gaya hai. Message taiyaar hai, bhejne ke liye Send dabaiye.",
    noNumber: "Is guide mein helper ka number saved nahi hai, isliye message nahi ban sakta. Editor mein helper ka number add kar dijiye.",
    deviceOnly: "Helper ka number sirf isi device par rehta hai.",
    addNumber: "Number add karo",
  },
  en: {
    button: "I am stuck",
    ask: (helper) => `Ask for help? WhatsApp will open with a message for ${helper}, and you press Send.`,
    confirm: "Yes, open WhatsApp",
    cancel: "No, not now",
    ready: "WhatsApp is open. The message is ready: tap Send in WhatsApp to send it.",
    noNumber: "This guide has no helper number saved, so there is no message to open. Add the helper number in the editor.",
    deviceOnly: "The helper number stays on this device only.",
    addNumber: "Add the number",
  },
};

export function helpLabels(language: string): HelpLabels {
  return LABELS[language] ?? LABELS.en;
}
