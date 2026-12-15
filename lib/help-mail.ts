/**
 * The "I am stuck" mail, as text and as a small card.
 *
 * It is built here rather than in the route so the same words can be looked at
 * on their own, and so the route only has to decide who gets it.
 */

/**
 * The sample guide that walks the whole UPI flow, so a stuck person has an
 * example to look at. It is one of the guides in `data/steps.json`, so the
 * link opens the guided demo with that guide already chosen.
 */
export const DEMO_GUIDE_ID = "send-money-upi";

export const DEMO_PATH = `/guide?guide=${DEMO_GUIDE_ID}`;

export type StuckMail = {
  guide: string;
  stepNumber: number;
  stepTitle: string;
  link: string | null;
  /** The sample guide's own address on this site, or null when there is none. */
  demo: string | null;
  hinglish: boolean;
  at: string;
};

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** When the button was tapped, in the time the person is living in. */
export function when(): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Asia/Kolkata",
    }).format(new Date());
  } catch {
    return new Date().toISOString();
  }
}

export function bodyOf(stuck: StuckMail) {
  const { guide, link, demo, hinglish, at } = stuck;

  // "step 2, Rakam" in a sentence; "2, Rakam" beside the word Step.
  const stepTitle = stuck.stepTitle.trim();
  const step = stuck.stepNumber > 0 ? `step ${stuck.stepNumber}, ${stepTitle || "this step"}` : stepTitle || "this step";
  const stepShort =
    stuck.stepNumber > 0 ? `${stuck.stepNumber}, ${stepTitle || "this step"}` : stepTitle || "this step";
  const where = stuck.stepNumber > 0 ? `step ${stuck.stepNumber}` : "this step";

  if (hinglish) {
    const text = [
      "Aapne quickyy mein \"Main atak gayi\" dabaya tha.",
      "",
      `Guide: ${guide}`,
      `Kadam: ${step}`,
      `Kab: ${at}`,
      "",
      link
        ? `Guide kholne ke liye: ${link}`
        : "Yeh guide abhi share nahi hua, isliye link nahi hai. quickyy kholiye aur usi kadam se aage badhiye.",
      ...(demo ? ["", `Poora tareeka sample guide me: ${demo}`] : []),
      "",
      "Yeh mail aapke apne address par aaya hai.",
    ].join("\n");

    return {
      subject: `quickyy: ${where} par atak gaye - ${guide}`,
      text,
      html: htmlOf({ guide, step: stepShort, at, link, demo, hinglish }),
    };
  }

  const text = [
    'You tapped "I am stuck" in quickyy.',
    "",
    `Guide: ${guide}`,
    `Step: ${step}`,
    `When: ${at}`,
    "",
    link
      ? `Open the guide: ${link}`
      : "This guide is not shared yet, so there is no link. Open quickyy and carry on from this step.",
    ...(demo ? ["", `The whole thing as a sample guide: ${demo}`] : []),
    "",
    "This mail came to your own address.",
  ].join("\n");

  return {
    subject: `quickyy: stuck on ${where} of ${guide}`,
    text,
    html: htmlOf({ guide, step: stepShort, at, link, demo, hinglish }),
  };
}

export function htmlOf(parts: {
  guide: string;
  step: string;
  at: string;
  link: string | null;
  demo: string | null;
  hinglish: boolean;
}): string {
  const { guide, step, at, link, demo, hinglish } = parts;
  const head = hinglish ? "Aapne quickyy mein &quot;Main atak gayi&quot; dabaya tha." : 'You tapped "I am stuck" in quickyy.';
  const rows = [
    [hinglish ? "Guide" : "Guide", guide],
    [hinglish ? "Kadam" : "Step", step],
    [hinglish ? "Kab" : "When", at],
  ]
    .map(
      ([label, value]) =>
        `<tr><td style="padding:2px 12px 2px 0;color:#6b6459;">${escapeHtml(label)}</td><td style="padding:2px 0;color:#1f1c17;">${escapeHtml(value)}</td></tr>`,
    )
    .join("");

  const action = link
    ? `<p style="margin:20px 0 0;"><a href="${escapeHtml(link)}" style="display:inline-block;background:#c8402a;color:#fff7ef;padding:14px 22px;border-radius:999px;text-decoration:none;font-weight:600;">${
        hinglish ? "Guide kholiye" : "Open the guide"
      }</a></p><p style="margin:12px 0 0;color:#6b6459;font-size:13px;word-break:break-all;">${escapeHtml(link)}</p>`
    : `<p style="margin:20px 0 0;color:#6b6459;">${
        hinglish
          ? "Yeh guide abhi share nahi hua, isliye link nahi hai. quickyy kholiye aur usi kadam se aage badhiye."
          : "This guide is not shared yet, so there is no link. Open quickyy and carry on from this step."
      }</p>`;

  return [
    '<div style="background:#faf6ec;padding:28px;font-family:-apple-system,Segoe UI,Roboto,sans-serif;">',
    '<div style="max-width:520px;margin:0 auto;background:#fffdf7;border:2px solid #1f1c17;border-radius:16px;padding:24px;">',
    '<p style="margin:0 0 16px;font-size:17px;color:#1f1c17;">' + head + "</p>",
    '<table style="border-collapse:collapse;font-size:15px;">' + rows + "</table>",
    action,
    demo
      ? `<p style="margin:16px 0 0;color:#3f362e;font-size:15px;">${
          hinglish ? "Poora tareeka sample guide me:" : "The whole thing as a sample guide:"
        } <a href="${escapeHtml(demo)}" style="color:#c8402a;">${
          hinglish ? "sample kholiye" : "open the sample guide"
        }</a></p>`
      : "",
    '<p style="margin:20px 0 0;color:#8a8377;font-size:13px;">' +
      (hinglish ? "Yeh mail aapke apne address par aaya hai." : "This mail came to your own address.") +
      "</p>",
    "</div></div>",
  ].join("");
}

