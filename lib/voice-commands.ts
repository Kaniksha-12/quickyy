/**
 * The few words that drive a guide by voice. Everything is matched tolerantly,
 * because a speech engine on a phone rarely hears a phrase the same way twice,
 * and only a known command is allowed to move the step.
 */

export type VoiceCommand = "repeat" | "next" | "back" | "stop" | "help";

export type VoiceCommandSpec = {
  command: VoiceCommand;
  /** What the person is shown in the command list. */
  words: string[];
  /** What the matcher listens for, lower case. */
  phrases: string[];
};

export const VOICE_COMMANDS: VoiceCommandSpec[] = [
  {
    command: "repeat",
    words: ["phir se bolo", "say that again", "repeat"],
    phrases: ["phir se bolo", "phir se", "phirse", "dobara bolo", "dobara", "say that again", "say again", "again", "repeat"],
  },
  {
    command: "next",
    words: ["aage", "next"],
    phrases: ["aage", "aagey", "aagay", "aage badho", "aage chalo", "agla", "next", "next step", "go on"],
  },
  {
    command: "back",
    words: ["peeche", "back"],
    phrases: ["peeche", "pechhe", "pichhe", "peeche jao", "pichla", "back", "go back", "previous"],
  },
  {
    command: "stop",
    words: ["ruko", "stop"],
    phrases: ["ruko", "ruk jao", "ruk", "band karo", "chup", "stop", "stop listening", "shut up"],
  },
  {
    command: "help",
    words: ["madad", "help"],
    phrases: ["madad", "madad karo", "help", "help me", "what can i say", "commands"],
  },
];

function normalise(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function editDistance(a: string, b: string): number {
  const rows = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);

  for (let j = 1; j <= b.length; j += 1) rows[0][j] = j;

  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      rows[i][j] = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + cost);
    }
  }

  return rows[a.length][b.length];
}

/**
 * The command a phrase asks for, or null. A phrase that is not one of the known
 * commands never matches, so a stray sentence cannot move the guide.
 */
export function matchVoiceCommand(spoken: string): VoiceCommand | null {
  const said = normalise(spoken);
  if (!said) return null;

  const words = said.split(" ");

  for (const spec of VOICE_COMMANDS) {
    for (const phrase of spec.phrases) {
      if (said === phrase) return spec.command;
      if (said.startsWith(`${phrase} `) || said.endsWith(` ${phrase}`) || said.includes(` ${phrase} `)) {
        return spec.command;
      }

      // One word, heard slightly differently: "aagay", "pechhe", "madat".
      if (!phrase.includes(" ") && phrase.length > 3) {
        if (words.some((word) => word.length > 3 && editDistance(word, phrase) <= 1)) return spec.command;
      }
    }
  }

  return null;
}

type Copy = { display: string; spoken: string };

const HELP: Record<string, Copy> = {
  hi: {
    display: "Aap yeh bol sakte ho: phir se bolo, aage, peeche, ruko, madad.",
    spoken: "आप ये बोल सकते हो: फिर से बोलो, आगे, पीछे, रुको, मदद।",
  },
  en: {
    display: "You can say: say that again, next, back, stop, help.",
    spoken: "You can say: say that again, next, back, stop, help.",
  },
};

export function voiceHelp(language: string): Copy {
  return HELP[language] ?? HELP.en;
}

export type VoiceLabels = {
  turnOn: string;
  turnOff: string;
  listening: string;
  heard: string;
  unknown: string;
  blocked: string;
  unsupported: string;
  commands: string;
};

const LABELS: Record<string, VoiceLabels> = {
  hi: {
    turnOn: "Bolke chalao",
    turnOff: "Ruko",
    listening: "Sun raha hoon...",
    heard: "Suna",
    unknown: "Ye command samajh nahi aayi. Phir se bolo, aage, peeche, ruko ya madad bolo.",
    blocked: "Microphone band hai. Phone ki settings mein is site ko mic ki ijazat do, ya neeche ke buttons use karo.",
    unsupported: "Is device mein awaaz se chalane ki suvidha nahi hai. Neeche ke buttons waise hi kaam karenge.",
    commands: "Bolo",
  },
  en: {
    turnOn: "Use my voice",
    turnOff: "Stop",
    listening: "Listening...",
    heard: "Heard",
    unknown: "That was not a command. Say say that again, next, back, stop or help.",
    blocked: "The microphone is blocked. Allow the mic for this site in the phone settings, or use the buttons below.",
    unsupported: "This device cannot listen for voice commands. The buttons below work as they always do.",
    commands: "Say",
  },
};

export function voiceLabels(language: string): VoiceLabels {
  return LABELS[language] ?? LABELS.en;
}
