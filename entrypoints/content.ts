import { extractVisibleReviewComments } from "../lib/extract-visible-review-comments";
import { formatReviewComments } from "../lib/format-review-comments";
import { getPullRequestInfoFromUrl, isPullRequestPage } from "../lib/github-url";

const BUTTON_ID = "pr-review-copier-button";

export default defineContentScript({
  matches: ["https://github.com/*/*/pull/*"],
  main() {
    injectCopyButton();
    watchGitHubNavigation();
  },
});

function injectCopyButton() {
  if (!isPullRequestPage()) {
    return;
  }

  if (document.getElementById(BUTTON_ID)) {
    return;
  }

  const button = document.createElement("button");
  button.id = BUTTON_ID;
  button.textContent = "Copy AI review context";
  button.type = "button";

  Object.assign(button.style, {
    position: "fixed",
    right: "24px",
    bottom: "24px",
    zIndex: "999999",
    padding: "10px 14px",
    borderRadius: "8px",
    border: "1px solid #d0d7de",
    background: "#0969da",
    color: "#ffffff",
    fontWeight: "600",
    cursor: "pointer",
    boxShadow: "0 8px 24px rgba(140, 149, 159, 0.2)",
  });

  button.addEventListener("click", async () => {
    await copyReviewContext(button);
  });

  document.body.appendChild(button);
}

async function copyReviewContext(button: HTMLButtonElement) {
  const pullRequestInfo = getPullRequestInfoFromUrl();

  if (!pullRequestInfo) {
    setButtonTextTemporarily(button, "Not a PR page");
    return;
  }

  try {
    const comments = extractVisibleReviewComments();
    const markdown = formatReviewComments(pullRequestInfo, comments);

    console.log("[PR Review Copier] Extracted comments:", comments);
    console.log("[PR Review Copier] Markdown:", markdown);

    await navigator.clipboard.writeText(markdown);

    setButtonTextTemporarily(
      button,
      comments.length === 0 ? "No comments found" : `Copied ${comments.length}!`,
    );
  } catch (error) {
    console.error("[PR Review Copier] Failed to copy review context:", error);
    setButtonTextTemporarily(button, "Failed");
  }
}

function setButtonTextTemporarily(button: HTMLButtonElement, text: string) {
  const originalText = button.textContent ?? "Copy comments";

  button.textContent = text;

  setTimeout(() => {
    button.textContent = originalText;
  }, 1500);
}

function watchGitHubNavigation() {
  let lastUrl = window.location.href;

  setInterval(() => {
    if (window.location.href === lastUrl) {
      return;
    }

    lastUrl = window.location.href;

    if (isPullRequestPage()) {
      injectCopyButton();
    } else {
      removeCopyButton();
    }
  }, 500);
}

function removeCopyButton() {
  document.getElementById(BUTTON_ID)?.remove();
}
