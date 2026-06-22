import {
  ensureCopyReviewContextButton,
  removeCopyReviewContextButton,
  showTemporaryButtonFeedback,
} from "../lib/content/copy-review-context-button";
import { watchGitHubNavigation } from "../lib/content/watch-github-navigation";
import { extractVisibleReviewComments } from "../lib/extract-visible-review-comments";
import { formatReviewComments } from "../lib/format-review-comments";
import { isPullRequestPage, parsePullRequestUrl } from "../lib/github/pull-request";

export default defineContentScript({
  matches: ["https://github.com/*/*/pull/*"],
  main() {
    syncCopyButtonToCurrentPage();
    watchGitHubNavigation(syncCopyButtonToCurrentPage);
  },
});

function syncCopyButtonToCurrentPage() {
  if (!isPullRequestPage()) {
    removeCopyReviewContextButton();
    return;
  }

  ensureCopyReviewContextButton(copyReviewContextToClipboard);
}

async function copyReviewContextToClipboard(button: HTMLButtonElement) {
  const pullRequest = parsePullRequestUrl();

  if (!pullRequest) {
    showTemporaryButtonFeedback(button, "Not a PR page");
    return;
  }

  try {
    const comments = extractVisibleReviewComments();
    const markdown = formatReviewComments(pullRequest, comments);

    await navigator.clipboard.writeText(markdown);

    showTemporaryButtonFeedback(
      button,
      comments.length === 0 ? "No comments found" : `Copied ${comments.length}!`,
    );
  } catch (error) {
    console.error("[PR Review Copier] Failed to copy review context:", error);
    showTemporaryButtonFeedback(button, "Failed");
  }
}
