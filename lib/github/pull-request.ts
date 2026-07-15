export type PullRequestDescriptor = {
  owner: string;
  repository: string;
  pullRequestNumber: number;
  url: string;
  visibility: "public" | "private" | "unknown";
};

export function parsePullRequestUrl(url = window.location.href): PullRequestDescriptor | null {
  const parsedUrl = new URL(url);

  if (parsedUrl.hostname !== "github.com") {
    return null;
  }

  const match = parsedUrl.pathname.match(/^\/([^/]+)\/([^/]+)\/pull\/(\d+)/);

  if (!match) {
    return null;
  }

  return {
    owner: match[1],
    repository: match[2],
    pullRequestNumber: Number(match[3]),
    url,
    visibility: detectRepositoryVisibility(),
  };
}

export function isPullRequestPage(url = window.location.href): boolean {
  return parsePullRequestUrl(url) !== null;
}

function detectRepositoryVisibility(): "public" | "private" | "unknown" {
  const visibilityLabel = Array.from(document.querySelectorAll<HTMLElement>(".Label"))
    .find((element) => {
      const text = element.innerText.trim().toLowerCase();
      return text === "public" || text === "private";
    })
    ?.innerText.trim()
    .toLowerCase();

  if (visibilityLabel === "public" || visibilityLabel === "private") {
    return visibilityLabel;
  }

  return "unknown";
}
