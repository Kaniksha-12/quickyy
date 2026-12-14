import { afterEach, describe, expect, it, vi } from "vitest";

/**
 * The bucket side of screenshots, with Supabase replaced by a fake that keeps
 * what it is given. No project, no network: what is tested is the path each
 * screenshot gets and what comes back when the fetch fails.
 */

const fake = vi.hoisted(() => {
  const uploads: { path: string; size: number; type: string; upsert: boolean }[] = [];
  const downloads: Record<string, Blob | undefined> = {};
  const failUpload = { on: false };

  const client = {
    storage: {
      from: (bucket: string) => ({
        upload: async (
          path: string,
          blob: Blob,
          options?: { upsert?: boolean; contentType?: string },
        ) => {
          if (failUpload.on) return { data: null, error: { message: `no write to ${bucket}` } };
          uploads.push({
            path,
            size: blob.size,
            type: options?.contentType ?? blob.type,
            upsert: Boolean(options?.upsert),
          });
          return { data: { path }, error: null };
        },
        download: async (path: string) =>
          downloads[path]
            ? { data: downloads[path], error: null }
            : { data: null, error: { message: "Object not found" } },
      }),
    },
  };

  return { uploads, downloads, failUpload, client };
});

vi.mock("@/lib/supabase/client", () => ({
  SYNC_CONFIGURED: true,
  supabase: () => fake.client,
}));

import {
  MAX_INLINE_SCREEN_BYTES,
  SCREEN_BUCKET,
  STORAGE_PREFIX,
  downloadScreen,
  isStoredScreen,
  pathOf,
  screenUrl,
  storagePathFor,
  uploadScreen,
} from "@/lib/screens";

afterEach(() => {
  fake.uploads.length = 0;
  fake.failUpload.on = false;
  vi.unstubAllGlobals();
});

describe("the bucket path", () => {
  it("starts with the owner, then the guide, then the step", () => {
    expect(storagePathFor("user-1", "guide-9", "step-2")).toBe("user-1/guide-9/step-2");
  });

  it("names the bucket the schema creates", () => {
    expect(SCREEN_BUCKET).toBe("quickyy-screens");
  });

  it("leaves the inline limit at 2 MB", () => {
    expect(MAX_INLINE_SCREEN_BYTES).toBe(2_000_000);
  });
});

describe("what a step row keeps", () => {
  it("recognises a screenshot that lives in the bucket", () => {
    expect(isStoredScreen("storage:user-1/guide-9/step-2")).toBe(true);
    expect(isStoredScreen("data:image/png;base64,AAAA")).toBe(false);
    expect(isStoredScreen("screen:abc")).toBe(false);
  });

  it("reads the path back out of the reference", () => {
    expect(pathOf(`${STORAGE_PREFIX}user-1/guide-9/step-2`)).toBe("user-1/guide-9/step-2");
  });
});

describe("uploadScreen", () => {
  it("puts the bytes in the bucket and returns the reference the row keeps", async () => {
    const blob = new Blob([new Uint8Array(10)], { type: "image/png" });

    const image = await uploadScreen("user-1/guide-9/step-2", blob);

    expect(image).toBe(`${STORAGE_PREFIX}user-1/guide-9/step-2`);
    expect(fake.uploads).toHaveLength(1);
    expect(fake.uploads[0]).toEqual({
      path: "user-1/guide-9/step-2",
      size: 10,
      type: "image/png",
      upsert: true,
    });
  });

  it("gives a blob with no type a picture type of its own", async () => {
    await uploadScreen("user-1/guide-9/step-3", new Blob([new Uint8Array(4)]));

    expect(fake.uploads[0].type).toBe("image/png");
  });

  it("throws with the bucket's own words when the write is refused", async () => {
    fake.failUpload.on = true;

    await expect(uploadScreen("user-1/guide-9/step-2", new Blob([new Uint8Array(4)]))).rejects.toThrow(
      /no write to quickyy-screens/,
    );
  });
});

describe("downloadScreen", () => {
  it("returns the blob that is there", async () => {
    const blob = new Blob([new Uint8Array(3)], { type: "image/jpeg" });
    fake.downloads["user-1/guide-9/step-2"] = blob;

    expect(await downloadScreen("user-1/guide-9/step-2")).toBe(blob);
  });

  it("returns null when the screenshot is not there or not ours", async () => {
    expect(await downloadScreen("user-2/guide-9/step-2")).toBeNull();
  });
});

describe("screenUrl", () => {
  it("turns a screenshot into a URL this render can show", async () => {
    if (typeof URL.createObjectURL !== "function") {
      Object.defineProperty(URL, "createObjectURL", { value: () => "blob:fake", configurable: true });
    }

    const create = vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:fake-url");
    fake.downloads["user-1/guide-9/step-2"] = new Blob([new Uint8Array(3)], { type: "image/png" });

    expect(await screenUrl(`${STORAGE_PREFIX}user-1/guide-9/step-2`)).toBe("blob:fake-url");
    expect(create).toHaveBeenCalledTimes(1);
  });

  it("returns null when the picture cannot be fetched", async () => {
    expect(await screenUrl(`${STORAGE_PREFIX}user-2/guide-9/step-2`)).toBeNull();
  });
});
