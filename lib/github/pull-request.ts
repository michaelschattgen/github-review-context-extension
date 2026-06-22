export type PullRequestDescriptor = {
  owner: string;
  repository: string;
  pullRequestNumber: number;
  url: string;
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
  };
}

export function isPullRequestPage(url = window.location.href): boolean {
  return parsePullRequestUrl(url) !== null;
}
