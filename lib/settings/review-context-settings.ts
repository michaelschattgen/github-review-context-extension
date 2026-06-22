import { browser } from "wxt/browser";

export type ReviewContextSettings = {
  includeResolvedComments: boolean;
  includeCommentLinks: boolean;
};

type ExtensionStorageArea = {
  get: (keys?: string | string[] | Record<string, unknown> | null) => Promise<Record<string, unknown>>;
  set: (items: Record<string, unknown>) => Promise<void>;
};

const STORAGE_KEY = "reviewContextSettings";

export const defaultReviewContextSettings: ReviewContextSettings = {
  includeResolvedComments: false,
  includeCommentLinks: true,
};

export async function getReviewContextSettings(): Promise<ReviewContextSettings> {
  const storedSettings = await getStorageArea().get(STORAGE_KEY);
  const settings = storedSettings[STORAGE_KEY];

  return {
    ...defaultReviewContextSettings,
    ...(isReviewContextSettings(settings) ? settings : {}),
  };
}

export async function updateReviewContextSettings(
  partialSettings: Partial<ReviewContextSettings>,
): Promise<ReviewContextSettings> {
  const currentSettings = await getReviewContextSettings();
  const nextSettings = {
    ...currentSettings,
    ...partialSettings,
  };

  await getStorageArea().set({
    [STORAGE_KEY]: nextSettings,
  });

  return nextSettings;
}

function getStorageArea(): ExtensionStorageArea {
  if (!browser.storage?.local) {
    throw new Error("Extension storage API is unavailable.");
  }

  return browser.storage.local;
}

function isReviewContextSettings(value: unknown): value is ReviewContextSettings {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Partial<ReviewContextSettings>;

  return (
    (candidate.includeResolvedComments === undefined ||
      typeof candidate.includeResolvedComments === "boolean") &&
    (candidate.includeCommentLinks === undefined ||
      typeof candidate.includeCommentLinks === "boolean")
  );
}
