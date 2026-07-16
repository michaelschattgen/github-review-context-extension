import { useEffect, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import iconUrl from "../../assets/icon.png";
import { GitHubButton } from "../components/GitHubButton";

import { extractVisibleReviewComments } from "../extract-visible-review-comments";
import { formatReviewComments } from "../format-review-comments";
import { parsePullRequestUrl } from "../github/pull-request";
import { getReviewContextSettings } from "../settings/review-context-settings";

const DIALOG_ID = "pr-review-copier-settings-dialog";
const DIALOG_CONTENT_ID = "pr-review-copier-settings-dialog-content";
const PANEL_WIDTH = 560;
const VIEWPORT_PADDING = 16;
const DIALOG_OFFSET = 8;

export function createReviewContextSettingsDialogController() {
  let root: Root | null = null;
  let container: HTMLDivElement | null = null;
  let activeToggleButton: HTMLButtonElement | null = null;

  function toggle(toggleButton: HTMLButtonElement) {
    if (container && activeToggleButton === toggleButton) {
      close();
      return;
    }

    open(toggleButton);
  }

  function open(toggleButton: HTMLButtonElement) {
    close();

    activeToggleButton = toggleButton;
    container = document.createElement("div");
    container.id = DIALOG_ID;
    container.className = "review-context-settings-dialog";
    positionDialog(container, toggleButton, 0);

    document.body.appendChild(container);

    root = createRoot(container);
    root.render(<ReviewContextPreviewDialog onRequestClose={close} />);

    window.requestAnimationFrame(() => {
      if (!container || !activeToggleButton) {
        return;
      }

      const dialogHeight = container.getBoundingClientRect().height;
      positionDialog(container, activeToggleButton, dialogHeight);
    });

    toggleButton.setAttribute("aria-expanded", "true");
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscapeKey);
    window.addEventListener("resize", handleViewportChange);
    window.addEventListener("scroll", handleViewportChange, true);
  }

  function close() {
    activeToggleButton?.setAttribute("aria-expanded", "false");
    activeToggleButton = null;

    document.removeEventListener("mousedown", handleOutsideClick);
    document.removeEventListener("keydown", handleEscapeKey);
    window.removeEventListener("resize", handleViewportChange);
    window.removeEventListener("scroll", handleViewportChange, true);

    root?.unmount();
    root = null;
    container?.remove();
    container = null;
  }

  function handleOutsideClick(event: MouseEvent) {
    const target = event.target;

    if (!(target instanceof Node)) {
      return;
    }

    if (container?.contains(target) || activeToggleButton?.contains(target)) {
      return;
    }

    close();
  }

  function handleEscapeKey(event: KeyboardEvent) {
    if (event.key === "Escape") {
      close();
    }
  }

  function handleViewportChange() {
    if (!container || !activeToggleButton) {
      return;
    }

    positionDialog(container, activeToggleButton, container.getBoundingClientRect().height);
  }

  return {
    toggle,
    close,
  };
}

function positionDialog(
  container: HTMLDivElement,
  toggleButton: HTMLButtonElement,
  dialogHeight: number,
) {
  const rect = toggleButton.getBoundingClientRect();
  const measuredHeight = dialogHeight || 420;
  const maxWidth = Math.min(PANEL_WIDTH, window.innerWidth - VIEWPORT_PADDING * 2);
  const desiredLeft = rect.right - maxWidth;
  const left = Math.max(
    VIEWPORT_PADDING,
    Math.min(desiredLeft, window.innerWidth - VIEWPORT_PADDING - maxWidth),
  );
  const canPlaceAbove = rect.top >= measuredHeight + DIALOG_OFFSET + VIEWPORT_PADDING;
  const top = canPlaceAbove
    ? rect.top - measuredHeight - DIALOG_OFFSET
    : Math.min(window.innerHeight - measuredHeight - VIEWPORT_PADDING, rect.bottom + DIALOG_OFFSET);

  container.dataset.placement = canPlaceAbove ? "top" : "bottom";
  container.style.left = `${left}px`;
  container.style.top = `${Math.max(VIEWPORT_PADDING, top)}px`;
  container.style.width = `${maxWidth}px`;
}

type ReviewContextSettingsDialogProps = {
  onRequestClose: () => void;
};

function ReviewContextPreviewDialog({ onRequestClose }: ReviewContextSettingsDialogProps) {
  const [previewText, setPreviewText] = useState("Loading preview...");
  const [commentCount, setCommentCount] = useState(0);
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);
  const estimatedTokenCount = estimateTokenCount(previewText);

  useEffect(() => {
    let cancelled = false;

    async function loadPreview() {
      const pullRequest = parsePullRequestUrl();

      if (!pullRequest) {
        if (!cancelled) {
          setPreviewText("Not on a pull request page.");
          setCommentCount(0);
        }
        return;
      }

      const settings = await getReviewContextSettings();
      const comments = extractVisibleReviewComments({
        includeResolvedComments: settings.includeResolvedComments,
      });
      const markdown = formatReviewComments(pullRequest, comments, { settings });

      if (cancelled) {
        return;
      }

      setCommentCount(comments.length);
      setPreviewText(markdown || "No comments found.");
    }

    void loadPreview();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const textarea = document.querySelector<HTMLTextAreaElement>(
      `#${DIALOG_ID} .review-context-settings-dialog__textarea`,
    );
    textarea?.focus();
  }, []);

  async function handleCopyClick() {
    await navigator.clipboard.writeText(previewText);
    setCopyFeedback("Copied");

    window.setTimeout(() => {
      setCopyFeedback((current) => (current === "Copied" ? null : current));
    }, 1500);
  }

  return (
    <div
      id={DIALOG_CONTENT_ID}
      role="dialog"
      aria-modal="false"
      aria-label="Review context preview"
    >
      <div className="review-context-settings-dialog__header">
        <div className="review-context-settings-dialog__title-group">
          <img className="review-context-settings-dialog__icon" src={iconUrl} alt="" />

          <div>
            <p className="review-context-settings-dialog__eyebrow">Review context preview</p>
            <p className="review-context-settings-dialog__meta">{commentCount} comments selected</p>
          </div>
        </div>
        <button
          className="review-context-settings-dialog__close"
          type="button"
          aria-label="Close preview"
          onClick={onRequestClose}
        >
          Close
        </button>
      </div>

      <div className="review-context-settings-dialog__body">
        <textarea
          className="review-context-settings-dialog__textarea"
          readOnly
          value={previewText}
          rows={16}
          aria-label="Preview text"
        />

        <div className="review-context-settings-dialog__footer">
          <div className="review-context-settings-dialog__stats">
            <span className="review-context-settings-dialog__meta">
              {previewText.length} characters
            </span>
            <span className="review-context-settings-dialog__meta">
              ~{estimatedTokenCount} tokens
            </span>
          </div>
          <GitHubButton
            label={copyFeedback ?? "Copy AI review context"}
            onClick={handleCopyClick}
          />
        </div>
      </div>
    </div>
  );
}

function estimateTokenCount(text: string): number {
  return Math.max(0, Math.ceil(text.length / 4));
}
