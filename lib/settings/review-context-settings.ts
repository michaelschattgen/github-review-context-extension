import { browser } from "wxt/browser";

export type ReviewContextSettings = {
  includeRepositoryName: boolean;
  includePullRequestNumber: boolean;
  includePullRequestUrl: boolean;
  disablePullRequestUrlForPrivateRepositories: boolean;
  includeResolvedComments: boolean;
  includeReviewerName: boolean;
  includeFilePath: boolean;
  includeLineNumber: boolean;
  includeCommentLinks: boolean;
  disableCommentLinksForPrivateRepositories: boolean;
  preText: string;
  postText: string;
};

type ExtensionStorageArea = {
  get: (keys?: string | string[] | Record<string, unknown> | null) => Promise<Record<string, unknown>>;
  set: (items: Record<string, unknown>) => Promise<void>;
};

const STORAGE_KEY = "reviewContextSettings";

export const defaultReviewContextSettings: ReviewContextSettings = {
  includeRepositoryName: true,
  includePullRequestNumber: true,
  includePullRequestUrl: true,
  disablePullRequestUrlForPrivateRepositories: true,
  includeResolvedComments: false,
  includeReviewerName: true,
  includeFilePath: true,
  includeLineNumber: true,
  includeCommentLinks: true,
  disableCommentLinksForPrivateRepositories: true,
  preText: "",
  postText: "Please update the pull request to address the unresolved review comments above.",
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
    (candidate.includeRepositoryName === undefined ||
      typeof candidate.includeRepositoryName === "boolean") &&
    (candidate.includePullRequestNumber === undefined ||
      typeof candidate.includePullRequestNumber === "boolean") &&
    (candidate.includePullRequestUrl === undefined ||
      typeof candidate.includePullRequestUrl === "boolean") &&
    (candidate.disablePullRequestUrlForPrivateRepositories === undefined ||
      typeof candidate.disablePullRequestUrlForPrivateRepositories === "boolean") &&
    (candidate.includeResolvedComments === undefined ||
      typeof candidate.includeResolvedComments === "boolean") &&
    (candidate.includeReviewerName === undefined ||
      typeof candidate.includeReviewerName === "boolean") &&
    (candidate.includeFilePath === undefined || typeof candidate.includeFilePath === "boolean") &&
    (candidate.includeLineNumber === undefined ||
      typeof candidate.includeLineNumber === "boolean") &&
    (candidate.includeCommentLinks === undefined ||
      typeof candidate.includeCommentLinks === "boolean") &&
    (candidate.disableCommentLinksForPrivateRepositories === undefined ||
      typeof candidate.disableCommentLinksForPrivateRepositories === "boolean") &&
    (candidate.preText === undefined || typeof candidate.preText === "string") &&
    (candidate.postText === undefined || typeof candidate.postText === "string")
  );
}
