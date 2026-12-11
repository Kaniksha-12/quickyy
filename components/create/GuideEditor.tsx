"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DEFAULT_RADIUS, type Language, type StepTarget } from "@/lib/guides";
import { toWhatsAppNumber } from "@/lib/help-message";
import {
  SCREEN_PREFIX,
  getScreen,
  getStoredGuide,
  newId,
  putScreen,
  saveStoredGuide,
} from "@/lib/local-guides";
import { pushAfterSave } from "@/lib/sync";

/** The two languages every step has to be written in. */
const REQUIRED = ["hi", "en"];

/** The three details every guide offers, plus room for four of her own. */
const FIXED_DETAILS = [
  { key: "name", label: "Name", placeholder: "Poora naam" },
  { key: "dob", label: "Date of birth", placeholder: "11 Apr 2008" },
  { key: "address", label: "Address", placeholder: "Ghar ka pata" },
  { key: "helperName", label: "Helper name", placeholder: "Jise madad ke liye message jayega" },
  { key: "helperNumber", label: "Helper number", placeholder: "10 digit mobile number" },
];
const EXTRA_SLOTS = 4;

type DetailDraft = { key: string; label: string; value: string };

function emptyDetails(): DetailDraft[] {
  return [
    ...FIXED_DETAILS.map((detail) => ({ key: detail.key, label: detail.label, value: "" })),
    ...Array.from({ length: EXTRA_SLOTS }, (_, index) => ({
      key: `extra${index + 1}`,
      label: "",
      value: "",
    })),
  ];
}

type Draft = {
  key: string;
  screenId: string;
  url: string;
  blob: Blob;
  /** null until she marks the spot on the screenshot. */
  target: StepTarget | null;
  label: string;
  instruction: Record<string, string>;
  spoken: Record<string, string>;
  /** "tap" rings a spot; "type" asks for a value to be pasted in. */
  type: "tap" | "type";
  /** The saved detail a type step asks for, or "" for free text. */
  detail: string;
  /** Free text a type step asks for. */
  value: string;
};

const clampPercent = (value: number) => Math.min(100, Math.max(0, value));
const round = (value: number) => Math.round(value * 100) / 100;
const firstText = (text: Record<string, string>) =>
  Object.values(text).find((value) => value && value.trim().length > 0) ?? "";

export default function GuideEditor({ languages }: { languages: Language[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [steps, setSteps] = useState<Draft[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [createdAt, setCreatedAt] = useState<string | null>(null);
  const [problems, setProblems] = useState<string[]>([]);
  const [details, setDetails] = useState<DetailDraft[]>(emptyDetails);
  const [saving, setSaving] = useState(false);
  const dragging = useRef<string | null>(null);
  const urls = useRef<string[]>([]);

  // Edit mode: ?edit=<id> opens the stored guide, screenshots and all.
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("edit");
    if (!id) return;

    let alive = true;

    (async () => {
      const stored = await getStoredGuide(id);
      if (!stored || !alive) return;

      const drafts: Draft[] = [];

      for (const step of stored.steps) {
        const screenId = step.image.startsWith(SCREEN_PREFIX) ? step.image.slice(SCREEN_PREFIX.length) : "";
        const blob = screenId ? await getScreen(screenId) : null;
        if (!blob) continue;

        const url = URL.createObjectURL(blob);
        urls.current.push(url);
        drafts.push({
          key: step.id,
          screenId,
          url,
          blob,
          target: step.target ?? null,
          label: firstText(step.title),
          instruction: step.instruction,
          spoken: step.spoken ?? {},
          type: step.type === "type" ? "type" : "tap",
          detail: step.detail ?? "",
          value: step.value ?? "",
        });
      }

      if (!alive) return;

      setName(firstText(stored.title));
      setDetails(
        emptyDetails().map((slot) => {
          const saved = stored.details?.find((detail) => detail.key === slot.key);
          return saved ? { ...slot, label: saved.label || slot.label, value: saved.value } : slot;
        }),
      );
      setSteps(drafts);
      setEditingId(stored.id);
      setCreatedAt(stored.createdAt);
    })();

    return () => {
      alive = false;
    };
  }, []);

  useEffect(
    () => () => {
      for (const url of urls.current) URL.revokeObjectURL(url);
    },
    [],
  );

  /** Any edit means the old list of missing lines is out of date. */
  function clearProblems() {
    setProblems((current) => (current.length > 0 ? [] : current));
  }

  const addFiles = useCallback((files: FileList | null) => {
    if (!files || files.length === 0) return;

    const added: Draft[] = [];

    for (const file of Array.from(files)) {
      if (!file.type.startsWith("image/")) continue;

      const screenId = newId("screen");
      const url = URL.createObjectURL(file);
      urls.current.push(url);
      added.push({
        key: screenId,
        screenId,
        url,
        blob: file,
        target: null,
        label: "",
        instruction: {},
        spoken: {},
        type: "tap",
        detail: "",
        value: "",
      });
    }

    if (added.length > 0) {
      setSteps((current) => [...current, ...added]);
      setProblems((current) => (current.length > 0 ? [] : current));
    }
  }, []);

  function placeMarker(key: string, event: React.PointerEvent<HTMLImageElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    if (box.width === 0 || box.height === 0) return;

    const x = clampPercent(((event.clientX - box.left) / box.width) * 100);
    const y = clampPercent(((event.clientY - box.top) / box.height) * 100);

    setSteps((current) =>
      current.map((step) =>
        step.key === key ? { ...step, target: { x, y, radius: step.target?.radius ?? DEFAULT_RADIUS } } : step,
      ),
    );
  }

  function setRadius(key: string, radius: number) {
    clearProblems();
    setSteps((current) =>
      current.map((step) => (step.key === key && step.target ? { ...step, target: { ...step.target, radius } } : step)),
    );
  }

  function setLabel(key: string, label: string) {
    clearProblems();
    setSteps((current) => current.map((step) => (step.key === key ? { ...step, label } : step)));
  }

  function setInstruction(key: string, code: string, value: string) {
    clearProblems();
    setSteps((current) =>
      current.map((step) =>
        step.key === key ? { ...step, instruction: { ...step.instruction, [code]: value } } : step,
      ),
    );
  }

  function setStepType(key: string, type: "tap" | "type") {
    clearProblems();
    setSteps((current) => current.map((step) => (step.key === key ? { ...step, type } : step)));
  }

  function setStepDetail(key: string, detail: string) {
    clearProblems();
    setSteps((current) => current.map((step) => (step.key === key ? { ...step, detail } : step)));
  }

  function setStepValue(key: string, value: string) {
    clearProblems();
    setSteps((current) => current.map((step) => (step.key === key ? { ...step, value } : step)));
  }

  function setDetailValue(key: string, value: string) {
    setDetails((current) =>
      current.map((detail) => (detail.key === key ? { ...detail, value } : detail)),
    );
  }

  function setDetailLabel(key: string, label: string) {
    setDetails((current) =>
      current.map((detail) => (detail.key === key ? { ...detail, label } : detail)),
    );
  }

  function setSpoken(key: string, code: string, value: string) {
    setSteps((current) =>
      current.map((step) =>
        step.key === key ? { ...step, spoken: { ...step.spoken, [code]: value } } : step,
      ),
    );
  }

  function removeStep(key: string) {
    setSteps((current) => {
      const going = current.find((step) => step.key === key);
      if (going) URL.revokeObjectURL(going.url);
      return current.filter((step) => step.key !== key);
    });
  }

  function moveStep(index: number, by: number) {
    setSteps((current) => {
      const next = [...current];
      const target = index + by;
      if (target < 0 || target >= next.length) return current;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  async function save() {
    const found: string[] = [];

    if (!name.trim()) found.push("Give the guide a name.");
    if (steps.length === 0) found.push("Add at least one screenshot.");

    const filled = details.filter((detail) => detail.value.trim().length > 0);

    details.forEach((detail, index) => {
      const extra = index >= FIXED_DETAILS.length;
      if (extra && detail.value.trim() && !detail.label.trim()) {
        found.push(`Saved detail ${index + 1}: give this value a name, like Vehicle number.`);
      }
    });

    const helperNumber = details.find((detail) => detail.key === "helperNumber")?.value.trim() ?? "";
    if (helperNumber && !toWhatsAppNumber(helperNumber)) {
      found.push("The helper number does not look like an Indian mobile number. Use ten digits, like 98765 43210.");
    }

    steps.forEach((step, index) => {
      if (step.type === "type") {
        const fromDetail = step.detail
          ? filled.some((detail) => detail.key === step.detail)
          : step.value.trim().length > 0;
        if (!fromDetail) {
          found.push(`Step ${index + 1}: choose a saved detail or write the value to paste.`);
        }
      }

      if (!step.target) {
        found.push(`Step ${index + 1}: tap the screenshot to mark the spot she should tap.`);
      }

      for (const code of REQUIRED) {
        if ((step.instruction[code] ?? "").trim().length === 0) {
          const label = languages.find((language) => language.code === code)?.label ?? code;
          found.push(`Step ${index + 1}: write the ${label} line.`);
        }
      }
    });

    setProblems(found);
    if (found.length > 0) return;

    setSaving(true);

    const id = editingId ?? newId("guide");
    const now = new Date().toISOString();

    for (const step of steps) await putScreen(step.screenId, step.blob);

    await saveStoredGuide({
      id,
      title: Object.fromEntries(languages.map((language) => [language.code, name.trim()])),
      languages: languages.map((language) => language.code),
      details: details
        .map((detail) => ({ key: detail.key, label: detail.label.trim(), value: detail.value.trim() }))
        .filter((detail) => detail.value.length > 0),
      steps: steps.map((step, index) => ({
        id: `step-${index + 1}`,
        image: `${SCREEN_PREFIX}${step.screenId}`,
        ...(step.target
          ? {
              target: {
                x: round(step.target.x),
                y: round(step.target.y),
                radius: step.target.radius ?? DEFAULT_RADIUS,
              },
            }
          : {}),
        title: Object.fromEntries(
          languages.map((language) => [language.code, step.label.trim() || `Step ${index + 1}`]),
        ),
        instruction: Object.fromEntries(
          languages.map((language) => [language.code, (step.instruction[language.code] ?? "").trim()]),
        ),
        spoken: Object.fromEntries(
          languages
            .filter((language) => language.needsSpokenText)
            .map((language) => [language.code, (step.spoken[language.code] ?? "").trim()])
            .filter(([, value]) => value.length > 0),
        ),
        type: step.type,
        ...(step.type === "type"
          ? step.detail
            ? { detail: step.detail }
            : { value: step.value.trim() }
          : {}),
      })),
      createdAt: createdAt ?? now,
      updatedAt: now,
    });

    void pushAfterSave(id);
    router.push(`/guide?guide=${id}`);
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <div className="flex items-center justify-between">
        <Link
          href="/guide"
          className="flex items-center gap-2 text-sm text-cream/60 transition-colors hover:text-cream"
        >
          <span aria-hidden>←</span> Back to the guides
        </Link>
        <span className="text-sm text-cream/35">{editingId ? "Editing a guide" : "New guide"}</span>
      </div>

      <label className="flex flex-col gap-2">
        <span className="text-sm font-semibold uppercase tracking-[0.16em] text-clay">Guide name</span>
        <input
          data-create-name
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            clearProblems();
          }}
          placeholder="Bijli bill bharna"
          className="min-h-[64px] rounded-2xl border border-white/15 bg-white/5 px-5 text-xl text-cream outline-none placeholder:text-cream/25 focus:border-clay"
        />
      </label>

      <section
        data-details-block
        className="rounded-3xl border border-white/10 bg-white/5 p-4 sm:p-6"
      >
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-clay">
          Details she can paste
        </p>
        <p className="mt-2 text-sm text-cream/45">
          Fill these once. A type step can ask for one of them by name. They stay on this device,
          and only leave it inside a guide file you export.
        </p>
        <div className="mt-4 flex flex-col gap-3">
          {details.map((detail, index) => {
            const fixed = index < FIXED_DETAILS.length;
            return (
              <div key={detail.key} className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <input
                  data-detail-label={detail.key}
                  value={detail.label}
                  readOnly={fixed}
                  onChange={(event) => setDetailLabel(detail.key, event.target.value)}
                  placeholder="Name this detail"
                  aria-label={`Detail ${index + 1} name`}
                  className={`min-h-[52px] rounded-xl border border-white/15 px-4 text-base text-cream outline-none placeholder:text-cream/25 focus:border-clay sm:w-44 ${
                    fixed ? "bg-white/5 text-cream/70" : "bg-ink-2/60"
                  }`}
                />
                <input
                  data-detail-value={detail.key}
                  value={detail.value}
                  onChange={(event) => setDetailValue(detail.key, event.target.value)}
                  placeholder={fixed ? FIXED_DETAILS[index].placeholder : "Value"}
                  aria-label={`Detail ${index + 1} value`}
                  className="min-h-[52px] flex-1 rounded-xl border border-white/15 bg-ink-2/60 px-4 text-base text-cream outline-none placeholder:text-cream/25 focus:border-clay"
                />
              </div>
            );
          })}
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-4">
        <label className="inline-flex min-h-[64px] cursor-pointer items-center rounded-2xl bg-clay px-6 text-lg font-semibold text-[#2a1810] transition-colors hover:bg-clay-deep">
          Add screenshots
          <input
            data-create-files
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            onChange={(event) => addFiles(event.target.files)}
          />
        </label>
        <span data-create-count className="text-base text-cream/45">
          {steps.length} step{steps.length === 1 ? "" : "s"}
        </span>
      </div>

      {steps.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-white/15 px-6 py-10 text-center text-lg text-cream/45">
          Take a screenshot of each screen she will see, then add them here in order.
        </p>
      ) : null}

      {steps.map((step, index) => {
        const radius = step.target?.radius ?? DEFAULT_RADIUS;

        return (
          <section
            key={step.key}
            data-step-card
            className="rounded-3xl border border-white/10 bg-white/5 p-4 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p data-step-number className="text-lg font-semibold text-cream">
                Step {index + 1}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  data-step-up
                  onClick={() => moveStep(index, -1)}
                  disabled={index === 0}
                  aria-label={`Move step ${index + 1} up`}
                  className="min-h-[56px] min-w-[56px] rounded-xl bg-white/8 text-xl text-cream ring-1 ring-white/15 disabled:opacity-30"
                >
                  Up
                </button>
                <button
                  type="button"
                  data-step-down
                  onClick={() => moveStep(index, 1)}
                  disabled={index === steps.length - 1}
                  aria-label={`Move step ${index + 1} down`}
                  className="min-h-[56px] min-w-[56px] rounded-xl bg-white/8 text-xl text-cream ring-1 ring-white/15 disabled:opacity-30"
                >
                  Down
                </button>
                <button
                  type="button"
                  data-step-remove
                  onClick={() => removeStep(step.key)}
                  aria-label={`Remove step ${index + 1}`}
                  className="min-h-[56px] rounded-xl bg-white/8 px-4 text-base font-semibold text-cream ring-1 ring-white/15"
                >
                  Remove
                </button>
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-5 sm:flex-row">
              <div className="w-full sm:w-60 sm:shrink-0">
                <div className="relative w-full">
                  <img
                    data-step-image
                    src={step.url}
                    alt=""
                    draggable={false}
                    onPointerDown={(event) => {
                      dragging.current = step.key;
                      event.currentTarget.setPointerCapture(event.pointerId);
                      placeMarker(step.key, event);
                    }}
                    onPointerMove={(event) => {
                      if (dragging.current === step.key) placeMarker(step.key, event);
                    }}
                    onPointerUp={() => {
                      dragging.current = null;
                    }}
                    onPointerCancel={() => {
                      dragging.current = null;
                    }}
                    className="w-full touch-none select-none rounded-xl"
                  />
                  {step.target ? (
                    <div
                      data-step-ring
                      data-x={round(step.target.x)}
                      data-y={round(step.target.y)}
                      aria-hidden
                      className="pointer-events-none absolute aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-clay bg-clay/20"
                      style={{
                        left: `${step.target.x}%`,
                        top: `${step.target.y}%`,
                        width: `${radius * 2}%`,
                      }}
                    />
                  ) : (
                    <div
                      data-step-unset
                      aria-hidden
                      className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-xl border-2 border-dashed border-clay/70 bg-black/45"
                    >
                      <span className="rounded-full bg-clay px-3 py-1 text-sm font-semibold text-[#2a1810]">
                        Tap the spot
                      </span>
                    </div>
                  )}
                </div>

                <label className="mt-3 flex flex-col gap-1">
                  <span className="text-sm text-cream/55">Ring size</span>
                  <input
                    data-step-radius
                    type="range"
                    min={6}
                    max={40}
                    step={0.5}
                    value={radius}
                    onChange={(event) => setRadius(step.key, Number(event.target.value))}
                    className="h-11 w-full accent-[#e9a178]"
                  />
                </label>
              </div>

              <div className="flex flex-1 flex-col gap-3">
                <p data-step-hint className="text-sm text-cream/45">
                  {step.target
                    ? "Tap or drag on the screenshot to move the marker."
                    : "No spot marked yet. Tap the screenshot where she should tap, or this step cannot be saved."}
                </p>

                <label className="flex flex-col gap-1">
                  <span className="text-sm text-cream/55">Step name (shown small above the line)</span>
                  <input
                    data-step-label
                    value={step.label}
                    onChange={(event) => setLabel(step.key, event.target.value)}
                    placeholder={`Step ${index + 1}`}
                    className="min-h-[56px] rounded-xl border border-white/15 bg-ink-2/60 px-4 text-base text-cream outline-none placeholder:text-cream/25 focus:border-clay"
                  />
                </label>

                <div className="flex flex-col gap-2">
                  <span className="text-sm text-cream/55">What does this step ask for?</span>
                  <div
                    className="flex flex-wrap gap-2"
                    role="group"
                    aria-label={`Step ${index + 1} type`}
                  >
                    <button
                      type="button"
                      data-step-type="tap"
                      aria-pressed={step.type === "tap"}
                      onClick={() => setStepType(step.key, "tap")}
                      className={`min-h-[52px] rounded-xl px-4 text-base font-semibold ring-1 transition-colors ${
                        step.type === "tap"
                          ? "bg-clay text-[#2a1810] ring-clay"
                          : "bg-white/8 text-cream ring-white/15"
                      }`}
                    >
                      Tap a spot
                    </button>
                    <button
                      type="button"
                      data-step-type="type"
                      aria-pressed={step.type === "type"}
                      onClick={() => setStepType(step.key, "type")}
                      className={`min-h-[52px] rounded-xl px-4 text-base font-semibold ring-1 transition-colors ${
                        step.type === "type"
                          ? "bg-clay text-[#2a1810] ring-clay"
                          : "bg-white/8 text-cream ring-white/15"
                      }`}
                    >
                      Type a value
                    </button>
                  </div>

                  {step.type === "type" ? (
                    <div className="flex flex-col gap-2">
                      <select
                        data-step-detail
                        value={step.detail}
                        onChange={(event) => setStepDetail(step.key, event.target.value)}
                        aria-label={`Value for step ${index + 1}`}
                        className="min-h-[52px] rounded-xl border border-white/15 bg-ink-2/60 px-3 text-base text-cream outline-none focus:border-clay"
                      >
                        <option value="">Write the value here</option>
                        {details
                          .filter((detail) => detail.value.trim().length > 0)
                          .map((detail) => (
                            <option key={detail.key} value={detail.key}>
                              {detail.label || detail.key}: {detail.value}
                            </option>
                          ))}
                      </select>
                      {step.detail === "" ? (
                        <textarea
                          data-step-value
                          rows={2}
                          value={step.value}
                          onChange={(event) => setStepValue(step.key, event.target.value)}
                          placeholder="The value she should paste"
                          className="rounded-xl border border-white/15 bg-ink-2/60 px-4 py-3 text-lg text-cream outline-none placeholder:text-cream/20 focus:border-clay"
                        />
                      ) : null}
                    </div>
                  ) : null}
                </div>

                {languages.map((language) => (
                  <div key={language.code} className="flex flex-col gap-3">
                    <label className="flex flex-col gap-1">
                      <span className="text-sm text-cream/60">
                        <span lang={language.code}>{language.label}</span>
                        {language.needsSpokenText ? " - shown on screen" : ""}
                        {REQUIRED.includes(language.code) ? " *" : ""}
                      </span>
                      <textarea
                        data-step-instruction={language.code}
                        lang={language.code}
                        rows={2}
                        value={step.instruction[language.code] ?? ""}
                        onChange={(event) => setInstruction(step.key, language.code, event.target.value)}
                        className="rounded-xl border border-white/15 bg-ink-2/60 px-4 py-3 text-lg text-cream outline-none placeholder:text-cream/20 focus:border-clay"
                      />
                    </label>

                    {language.needsSpokenText ? (
                      <label className="flex flex-col gap-1">
                        <span className="text-sm text-cream/60">
                          {language.label} - spoken out loud (optional, the line above is used if empty)
                        </span>
                        <textarea
                          data-step-spoken={language.code}
                          lang={language.code}
                          rows={2}
                          value={step.spoken[language.code] ?? ""}
                          onChange={(event) => setSpoken(step.key, language.code, event.target.value)}
                          className="rounded-xl border border-white/10 bg-ink-2/40 px-4 py-3 text-lg text-cream outline-none placeholder:text-cream/20 focus:border-clay"
                        />
                      </label>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          </section>
        );
      })}

      {problems.length > 0 ? (
        <ul
          data-create-problems
          className="rounded-2xl border border-clay/40 bg-clay/10 px-5 py-4 text-base text-cream"
        >
          {problems.map((problem) => (
            <li key={problem}>{problem}</li>
          ))}
        </ul>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          data-create-save
          onClick={save}
          disabled={saving}
          className="min-h-[64px] rounded-2xl bg-clay px-8 text-lg font-semibold text-[#2a1810] transition-colors hover:bg-clay-deep disabled:opacity-50"
        >
          {saving ? "Saving..." : editingId ? "Save changes" : "Save and play"}
        </button>
        <Link
          href="/guide"
          className="inline-flex min-h-[64px] items-center rounded-2xl px-6 text-lg font-semibold text-cream/60 ring-1 ring-white/15 transition-colors hover:text-cream"
        >
          Cancel
        </Link>
      </div>
    </div>
  );
}
