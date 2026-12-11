import type { Guide, GuideDetail, GuideStep } from "@/lib/guides";

/** The closing words every guide ends on, until a guide carries its own. */
export const DEFAULT_FINISH = {
  title: { hi: "Ho gaya", en: "All done" },
  instruction: {
    hi: "Bas, yeh kaam poora hua. Kuch aur seekhna ho to neeche se doosra guide chun lijiye.",
    en: "That is the whole task. Pick another guide below whenever you want.",
  },
  spoken: { hi: "बस, यह काम पूरा हुआ। कुछ और सीखना हो तो नीचे से दूसरा गाइड चुन लीजिए।" },
};

/** A screenshot stored in IndexedDB is referenced from a step by this prefix. */
export const SCREEN_PREFIX = "screen:";

/** What one of her guides looks like on disk. Steps keep the runner's own shape. */
export type StoredGuide = {
  id: string;
  title: Record<string, string>;
  languages: string[];
  steps: GuideStep[];
  /** Values she typed once; they stay on the device with the guide. */
  details?: GuideDetail[];
  createdAt: string;
  updatedAt: string;
};

const DB_NAME = "quickyy";
const DB_VERSION = 1;
const GUIDE_STORE = "guides";
const SCREEN_STORE = "screens";

export function newId(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${random}`;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(GUIDE_STORE)) {
        db.createObjectStore(GUIDE_STORE, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains(SCREEN_STORE)) {
        db.createObjectStore(SCREEN_STORE, { keyPath: "id" });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function settled(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

function asked<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function withStore<T>(
  store: string,
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore) => Promise<T> | T,
): Promise<T> {
  const db = await openDb();

  try {
    const tx = db.transaction(store, mode);
    const result = await run(tx.objectStore(store));
    await settled(tx);
    return result;
  } finally {
    db.close();
  }
}

export async function putScreen(id: string, blob: Blob): Promise<void> {
  await withStore(SCREEN_STORE, "readwrite", (store) => {
    store.put({ id, blob, type: blob.type });
  });
}

export async function getScreen(id: string): Promise<Blob | null> {
  const record = await withStore<{ id: string; blob: Blob } | undefined>(
    SCREEN_STORE,
    "readonly",
    (store) => asked(store.get(id)),
  );

  return record?.blob ?? null;
}

export async function listStoredGuides(): Promise<StoredGuide[]> {
  const guides = await withStore<StoredGuide[]>(GUIDE_STORE, "readonly", (store) =>
    asked(store.getAll() as IDBRequest<StoredGuide[]>),
  );

  return guides.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getStoredGuide(id: string): Promise<StoredGuide | null> {
  const guide = await withStore<StoredGuide | undefined>(GUIDE_STORE, "readonly", (store) =>
    asked(store.get(id) as IDBRequest<StoredGuide | undefined>),
  );

  return guide ?? null;
}

export async function saveStoredGuide(guide: StoredGuide): Promise<void> {
  await withStore(GUIDE_STORE, "readwrite", (store) => {
    store.put(guide);
  });
}

function screenIdsOf(guide: StoredGuide): string[] {
  return guide.steps
    .map((step) => (step.image.startsWith(SCREEN_PREFIX) ? step.image.slice(SCREEN_PREFIX.length) : ""))
    .filter((id) => id.length > 0);
}

export async function deleteStoredGuide(id: string): Promise<void> {
  const guide = await getStoredGuide(id);
  if (!guide) return;

  await withStore(GUIDE_STORE, "readwrite", (store) => {
    store.delete(id);
  });

  await withStore(SCREEN_STORE, "readwrite", (store) => {
    for (const screenId of screenIdsOf(guide)) store.delete(screenId);
  });
}

/**
 * Turns a stored guide into one the runner can draw: every screen id becomes a
 * blob URL for this render, and the caller revokes the URLs when it unmounts.
 */
export async function hydrateStoredGuide(guide: StoredGuide): Promise<{ guide: Guide; urls: string[] }> {
  const urls: string[] = [];
  const steps: GuideStep[] = [];

  for (const step of guide.steps) {
    if (!step.image.startsWith(SCREEN_PREFIX)) {
      steps.push(step);
      continue;
    }

    const blob = await getScreen(step.image.slice(SCREEN_PREFIX.length));
    if (!blob) continue;

    const url = URL.createObjectURL(blob);
    urls.push(url);
    steps.push({ ...step, image: url });
  }

  return {
    guide: {
      id: guide.id,
      title: guide.title,
      languages: guide.languages,
      steps,
      source: "local",
      details: guide.details ?? [],
      finish: DEFAULT_FINISH,
    },
    urls,
  };
}
