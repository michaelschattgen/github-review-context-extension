export type GitHubPullRequestInfo = {
  owner: string;
  repo: string;
  pullNumber: number;
  url: string;
};

export function getPullRequestInfoFromUrl(
  url = window.location.href,
): GitHubPullRequestInfo | null {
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
    repo: match[2],
    pullNumber: Number(match[3]),
    url,
  };
}

export function isPullRequestPage(url = window.location.href): boolean {
  return getPullRequestInfoFromUrl(url) !== null;
}
