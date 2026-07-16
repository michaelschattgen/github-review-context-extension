import { browser } from "wxt/browser";

export type PopupPreferences = {
  hideQuickStart: boolean;
};

type ExtensionStorageArea = {
  get: (keys?: string | string[] | Record<string, unknown> | null) => Promise<Record<string, unknown>>;
  set: (items: Record<string, unknown>) => Promise<void>;
};

const STORAGE_KEY = "popupPreferences";

export const defaultPopupPreferences: PopupPreferences = {
  hideQuickStart: false,
};

export async function getPopupPreferences(): Promise<PopupPreferences> {
  const storedSettings = await getStorageArea().get(STORAGE_KEY);
  const preferences = storedSettings[STORAGE_KEY];

  return {
    ...defaultPopupPreferences,
    ...(isPopupPreferences(preferences) ? preferences : {}),
  };
}

export async function updatePopupPreferences(
  partialPreferences: Partial<PopupPreferences>,
): Promise<PopupPreferences> {
  const currentPreferences = await getPopupPreferences();
  const nextPreferences = {
    ...currentPreferences,
    ...partialPreferences,
  };

  await getStorageArea().set({
    [STORAGE_KEY]: nextPreferences,
  });

  return nextPreferences;
}

function getStorageArea(): ExtensionStorageArea {
  if (!browser.storage?.local) {
    throw new Error("Extension storage API is unavailable.");
  }

  return browser.storage.local;
}

function isPopupPreferences(value: unknown): value is PopupPreferences {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Partial<PopupPreferences>;

  return candidate.hideQuickStart === undefined || typeof candidate.hideQuickStart === "boolean";
}
