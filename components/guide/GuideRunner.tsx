"use client";

import { useEffect, useRef, useState } from "react";
import GuideSession from "@/components/guide/GuideSession";
import { getLanguage, languagesFor, textFor, type Guide } from "@/lib/guides";
import { deleteStoredGuide, hydrateStoredGuide, listStoredGuides } from "@/lib/local-guides";
import { downloadJson, exportGuideFile, importGuideFile } from "@/lib/guide-transfer";
import { SYNCED_EVENT, deleteRemote } from "@/lib/sync";
import ShareControl from "@/components/ShareControl";

export default function GuideRunner({
  guides,
  initialGuideId,
  initialLanguage,
}: {
  guides: Guide[];
  initialGuideId: string;
  initialLanguage: string;
}) {
  const [localGuides, setLocalGuides] = useState<Guide[]>([]);
  const [guideId, setGuideId] = useState(initialGuideId);
  const [languageCode, setLanguageCode] = useState(initialLanguage);
  const [status, setStatus] = useState<string | null>(null);
  const urls = useRef<string[]>([]);

  async function loadLocal(): Promise<Guide[]> {
    const stored = await listStoredGuides();

    for (const url of urls.current) URL.revokeObjectURL(url);
    urls.current = [];

    const loaded: Guide[] = [];

    for (const record of stored) {
      const { guide, urls: made } = await hydrateStoredGuide(record);
      urls.current.push(...made);
      loaded.push(guide);
    }

    setLocalGuides(loaded);
    return loaded;
  }

  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("guide") ?? initialGuideId;
    let alive = true;

    (async () => {
      const loaded = await loadLocal();
      if (!alive) return;

      if ([...guides, ...loaded].some((guide) => guide.id === wanted)) setGuideId(wanted);
    })();

    function onSynced() {
      void loadLocal();
    }

    window.addEventListener(SYNCED_EVENT, onSynced);

    return () => {
      alive = false;
      window.removeEventListener(SYNCED_EVENT, onSynced);
      for (const url of urls.current) URL.revokeObjectURL(url);
    };
    // The sample guides and the starting language come from the server once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const all: Guide[] = [
    ...guides.map((guide) => ({ ...guide, source: guide.source ?? ("sample" as const) })),
    ...localGuides,
  ];

  const guide = all.find((candidate) => candidate.id === guideId) ?? all[0];
  const languages = languagesFor(guide);
  const language =
    languages.find((option) => option.code === languageCode) ?? getLanguage(guide.languages[0]);

  async function removeLocal(id: string) {
    const record = localGuides.find((candidate) => candidate.id === id);
    if (!record) return;

    if (!window.confirm(`Delete "${textFor(record.title, language.code)}"? This cannot be undone.`)) {
      return;
    }

    await deleteStoredGuide(id);
    void deleteRemote(id);
    const loaded = await loadLocal();

    if (guideId === id) setGuideId(loaded[0]?.id ?? guides[0].id);
    setStatus("Guide deleted.");
  }

  async function sendGuide(id: string) {
    try {
      const { filename, json } = await exportGuideFile(id);
      downloadJson(filename, json);
      setStatus("Guide saved as a file. Send it to the phone that needs it.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not save that guide.");
    }
  }

  async function takeGuide(file: File | null) {
    if (!file) return;

    try {
      const id = await importGuideFile(await file.text());
      const loaded = await loadLocal();
      if (loaded.some((candidate) => candidate.id === id)) setGuideId(id);
      setStatus("Guide added to this device.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not read that guide file.");
    }
  }

  return (
    <div className="flex w-full flex-col items-center gap-8">
      <div className="flex w-full max-w-5xl flex-wrap items-center justify-between gap-3">
        <a
          href="/create"
          data-open-create
          className="inline-flex min-h-[52px] items-center rounded-full bg-clay px-6 text-base font-semibold text-[#2a1810] transition-colors hover:bg-clay-deep"
        >
          Make a new guide
        </a>
        <label className="inline-flex min-h-[52px] cursor-pointer items-center rounded-full bg-white/8 px-6 text-base font-semibold text-cream ring-1 ring-white/15 transition-colors hover:bg-white/15">
          Import a guide
          <input
            data-import-guide
            type="file"
            accept="application/json,.json"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0] ?? null;
              event.target.value = "";
              void takeGuide(file);
            }}
          />
        </label>
        {status ? (
          <span data-picker-status className="text-sm text-cream/50">
            {status}
          </span>
        ) : null}
      </div>

      <div
        className="flex w-full max-w-5xl flex-wrap gap-2"
        role="group"
        aria-label="Choose a guide"
      >
        {all.map((option) => {
          const active = option.id === guide.id;
          return (
            <button
              key={option.id}
              type="button"
              data-guide-chip={option.id}
              onClick={() => setGuideId(option.id)}
              aria-pressed={active}
              className={`min-h-[52px] rounded-full px-5 text-base font-semibold transition-colors ${
                active
                  ? "bg-white/15 text-cream ring-1 ring-clay"
                  : "bg-white/5 text-cream/60 ring-1 ring-white/10 hover:bg-white/10"
              }`}
            >
              {textFor(option.title, language.code)}
              {option.source === "local" ? (
                <span className="ml-2 text-xs uppercase tracking-[0.12em] text-clay/80">mine</span>
              ) : null}
            </button>
          );
        })}
      </div>

      {localGuides.length > 0 ? (
        <div className="w-full max-w-5xl rounded-2xl border border-white/10 bg-white/5 p-4">
          <p className="text-xs uppercase tracking-[0.16em] text-cream/40">Your own guides</p>
          <ul className="mt-3 flex flex-col gap-2">
            {localGuides.map((option) => (
              <li
                key={option.id}
                data-local-guide={option.id}
                className="flex flex-wrap items-center gap-2 rounded-xl bg-ink-2/40 px-3 py-2"
              >
                <span lang={language.code} className="flex-1 text-base text-cream">
                  {textFor(option.title, language.code)}
                </span>
                <a
                  href={`/create?edit=${option.id}`}
                  data-edit-guide={option.id}
                  className="inline-flex min-h-[44px] items-center rounded-lg bg-white/8 px-4 text-sm font-semibold text-cream ring-1 ring-white/15"
                >
                  Edit
                </a>
                <button
                  type="button"
                  data-export-guide={option.id}
                  onClick={() => void sendGuide(option.id)}
                  className="inline-flex min-h-[44px] items-center rounded-lg bg-white/8 px-4 text-sm font-semibold text-cream ring-1 ring-white/15"
                >
                  Export
                </button>
                <button
                  type="button"
                  data-delete-guide={option.id}
                  onClick={() => removeLocal(option.id)}
                  className="inline-flex min-h-[44px] items-center rounded-lg bg-white/8 px-4 text-sm font-semibold text-cream ring-1 ring-white/15"
                >
                  Delete
                </button>
                <ShareControl id={option.id} />
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <GuideSession
        key={guide.id}
        guide={guide}
        language={language}
        languages={languages}
        onLanguageChange={setLanguageCode}
      />
    </div>
  );
}
