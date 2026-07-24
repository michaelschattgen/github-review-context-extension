import { browser } from "wxt/browser";
import {
  ensureCopyReviewContextButton,
  removeCopyReviewContextButton,
  showTemporaryButtonFeedback,
  updateCopyReviewContextButtonLabel,
} from "../lib/content/copy-review-context-button";
import {
  loadAllHiddenReviewComments,
  setHiddenReviewCommentLoadingEnabled,
} from "../lib/content/load-hidden-review-comments";
import "../lib/content/review-comment-selection.css";
import {
  ensureReviewCommentSelectionControls,
  watchReviewCommentChanges,
} from "../lib/content/review-comment-selection";
import "../lib/content/review-context-settings-dialog.css";
import { watchGitHubNavigation } from "../lib/content/watch-github-navigation";
import { createReviewContextSettingsDialogController } from "../lib/content/review-context-settings-dialog";
import { extractVisibleReviewComments } from "../lib/extract-visible-review-comments";
import { formatReviewComments } from "../lib/format-review-comments";
import { isPullRequestPage, parsePullRequestUrl } from "../lib/github/pull-request";
import "../lib/settings/review-context-settings.css";
import { getReviewContextSettings } from "../lib/settings/review-context-settings";

const reviewContextSettingsDialog = createReviewContextSettingsDialogController();
let autoLoadHiddenComments = false;

export default defineContentScript({
  matches: ["https://github.com/*"],
  main() {
    syncCopyButtonToCurrentPage();
    watchGitHubNavigation(syncCopyButtonToCurrentPage);
    watchReviewCommentChanges(syncCopyButtonToCurrentPage);
    window.addEventListener("pr-review-copier-selection-change", syncCopyButtonToCurrentPage);
    browser.storage.onChanged.addListener((changes, areaName) => {
      if (areaName === "local" && changes.reviewContextSettings) {
        void syncHiddenCommentLoadingSetting();
      }
    });
    void syncHiddenCommentLoadingSetting();
  },
});

function syncCopyButtonToCurrentPage() {
  if (!isPullRequestPage()) {
    reviewContextSettingsDialog.close();
    removeCopyReviewContextButton();
    return;
  }

  ensureReviewCommentSelectionControls();

  ensureCopyReviewContextButton(copyReviewContextToClipboard, (toggleButton) => {
    reviewContextSettingsDialog.toggle(toggleButton);
  });

  const comments = extractVisibleReviewComments();
  updateCopyReviewContextButtonLabel(comments.length);

  if (autoLoadHiddenComments) {
    void loadAllHiddenReviewComments();
  }
}

async function syncHiddenCommentLoadingSetting() {
  const settings = await getReviewContextSettings();
  autoLoadHiddenComments = settings.autoLoadHiddenComments;
  setHiddenReviewCommentLoadingEnabled(autoLoadHiddenComments);
}

async function copyReviewContextToClipboard(button: HTMLButtonElement) {
  const pullRequest = parsePullRequestUrl();

  if (!pullRequest) {
    showTemporaryButtonFeedback(button, "Not a PR page");
    return;
  }

  try {
    ensureReviewCommentSelectionControls();
    const settings = await getReviewContextSettings();
    const comments = extractVisibleReviewComments();
    const markdown = formatReviewComments(pullRequest, comments, { settings });

    await navigator.clipboard.writeText(markdown);

    showTemporaryButtonFeedback(
      button,
      comments.length === 0 ? "No comments found" : `Copied ${comments.length} comments`,
    );
  } catch (error) {
    console.error("[PR Review Copier] Failed to copy review context:", error);
    showTemporaryButtonFeedback(button, "Failed");
  }
}
