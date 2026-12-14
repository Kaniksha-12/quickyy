/**
 * The words around the "Main atak gayi" button.
 *
 * The button used to open WhatsApp with a message for whoever made the guide.
 * Now it mails the person their own step, so there is nothing to press after
 * it and nothing to remember: the mail is waiting in the inbox they already
 * have. The labels here are what the screen says before and after that mail.
 */

/**
 * The number WhatsApp needs: country code first, digits only. An Indian mobile
 * number is ten digits starting 6 to 9, and is turned into 91XXXXXXXXXX.
 *
 * The stuck button no longer opens WhatsApp, but the editor still uses this to
 * tell a helper number it cannot use from one it can.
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

export type HelpLabels = {
  button: string;
  ask: (email: string) => string;
  confirm: string;
  cancel: string;
  sent: (email: string) => string;
  failed: string;
  noEmail: string;
  deviceOnly: string;
};

const LABELS: Record<string, HelpLabels> = {
  hi: {
    button: "Main atak gayi",
    ask: (email) =>
      `Madad chahiye? Is kadam ka mail aur guide ka link aapke apne email ${email} par chala jayega.`,
    confirm: "Haan, mail bhejo",
    cancel: "Nahi, rehne do",
    sent: (email) => `Mail bhej diya. ${email} kholiye: usme guide ka link aur yahi kadam likha hai.`,
    failed: "Mail nahi gaya. Thodi der baad phir koshish kijiye.",
    noEmail: "Is account par koi email nahi hai, isliye bhejne ki jagah nahi hai.",
    deviceOnly: "Yeh mail sirf aapke apne address par jaata hai.",
  },
  en: {
    button: "I am stuck",
    ask: (email) =>
      `Ask for help? This step and the guide link go to your own email, ${email}.`,
    confirm: "Yes, email it to me",
    cancel: "No, not now",
    sent: (email) => `Sent. Open ${email}: the guide link and this step are in it.`,
    failed: "The mail did not go. Try again in a moment.",
    noEmail: "This account has no email address, so there is nowhere to send it.",
    deviceOnly: "It goes to your own address only.",
  },
};

export function helpLabels(language: string): HelpLabels {
  return LABELS[language] ?? LABELS.en;
}

/** What the screen shows when the route answers with one of its error codes. */
export function helpErrorLine(code: string, labels: HelpLabels): string {
  if (code === "no-email") return labels.noEmail;
  return labels.failed;
}
