import { HIDDEN_REVIEW_COMMENTS_FORM_SELECTOR } from "./load-hidden-review-comments";

const COMMENT_SELECTION_ATTRIBUTE = "data-pr-review-copier-selected";
const COMMENT_SELECTION_CONTROL_ATTRIBUTE = "data-pr-review-copier-selection-control";
const COMMENT_SELECTION_MOUNT_ATTRIBUTE = "data-pr-review-copier-selection-mount";
const COMMENT_SELECTOR = [
  ".js-comment",
  ".review-comment",
  '[data-testid="comment-viewer"]',
  '[data-testid="automated-review-comment"]',
].join(", ");
const COMMENT_CHANGE_DEBOUNCE_MS = 50;

export function ensureReviewCommentSelectionControls(): void {
  const commentElements = findReviewCommentElements();

  commentElements.forEach((commentElement) => {
    if (!isSelectableReviewComment(commentElement) || !isReviewCommentVisible(commentElement)) {
      return;
    }

    if (commentElement.querySelector(`[${COMMENT_SELECTION_MOUNT_ATTRIBUTE}]`)) {
      return;
    }

    const headerTarget = findCommentSelectionAnchor(commentElement);

    if (!headerTarget) {
      return;
    }

    if (!commentElement.hasAttribute(COMMENT_SELECTION_ATTRIBUTE)) {
      commentElement.setAttribute(
        COMMENT_SELECTION_ATTRIBUTE,
        String(!isReviewCommentResolved(commentElement)),
      );
    }

    const mount = document.createElement("span");
    mount.setAttribute(COMMENT_SELECTION_MOUNT_ATTRIBUTE, "true");
    mount.className = "pr-review-copier-comment-selection";

    const label = document.createElement("label");
    label.className = "pr-review-copier-comment-selection__label";

    const input = document.createElement("input");
    input.type = "checkbox";
    input.checked = commentElement.getAttribute(COMMENT_SELECTION_ATTRIBUTE) === "true";
    input.className = "pr-review-copier-comment-selection__input";
    input.setAttribute(COMMENT_SELECTION_CONTROL_ATTRIBUTE, "true");

    input.addEventListener("change", () => {
      commentElement.setAttribute(COMMENT_SELECTION_ATTRIBUTE, String(input.checked));
      window.dispatchEvent(new CustomEvent("pr-review-copier-selection-change"));
    });

    const checkbox = document.createElement("span");
    checkbox.className = "pr-review-copier-comment-selection__checkbox";
    checkbox.setAttribute("aria-hidden", "true");

    const text = document.createElement("span");
    text.className = "pr-review-copier-comment-selection__text";
    text.textContent = "Include in context";

    label.append(input, checkbox, text);
    mount.appendChild(label);
    headerTarget.appendChild(mount);
  });
}

export function isReviewCommentSelected(element: HTMLElement): boolean {
  const control = element.querySelector<HTMLInputElement>(
    `input[${COMMENT_SELECTION_CONTROL_ATTRIBUTE}]`,
  );

  return (
    isReviewCommentVisible(element) &&
    element.getAttribute(COMMENT_SELECTION_ATTRIBUTE) === "true" &&
    control?.checked === true
  );
}

export function watchReviewCommentChanges(onChange: () => void): () => void {
  let timeoutId: number | undefined;

  const observer = new MutationObserver((mutations) => {
    const commentsChanged = mutations.some(
      (mutation) =>
        isCommentElementOrDescendant(mutation.target) ||
        Array.from(mutation.addedNodes).some(isCommentElementOrDescendant) ||
        Array.from(mutation.removedNodes).some(isCommentElementOrDescendant),
    );

    if (!commentsChanged) {
      return;
    }

    window.clearTimeout(timeoutId);
    timeoutId = window.setTimeout(onChange, COMMENT_CHANGE_DEBOUNCE_MS);
  });

  observer.observe(document.body, {
    attributeFilter: ["aria-expanded", "data-resolved", "hidden"],
    attributes: true,
    childList: true,
    subtree: true,
  });

  return () => {
    window.clearTimeout(timeoutId);
    observer.disconnect();
  };
}

export function isSelectableReviewComment(element: HTMLElement): boolean {
  if (!extractCommentBodyElement(element)) {
    return false;
  }

  if (isPullRequestDescriptionComment(element)) {
    return false;
  }

  return Boolean(
    element.closest(".js-inline-comments-container") ||
      element.closest("review-thread-collapsible, .js-resolvable-timeline-thread-container"),
  );
}

export function isReviewCommentResolved(element: HTMLElement): boolean {
  const thread =
    element.closest<HTMLElement>(
      [
        "review-thread-collapsible",
        ".js-resolvable-timeline-thread-container",
        ".review-thread",
        "[data-resolved]",
      ].join(", "),
    ) ?? element.closest<HTMLElement>(".js-line-comments");

  if (!thread) {
    return false;
  }

  const dataResolved = thread.getAttribute("data-resolved");

  if (dataResolved === "true") {
    return true;
  }

  if (dataResolved === "false" || thread.querySelector('[aria-label*="Resolve conversation"]')) {
    return false;
  }

  return Boolean(
    thread.querySelector('[aria-label*="Unresolve conversation"]') ||
      thread.innerText.toLowerCase().includes("unresolve conversation"),
  );
}

export function isReviewCommentVisible(element: HTMLElement): boolean {
  if (element.closest("[hidden]")) {
    return false;
  }

  let current: HTMLElement | null = element;

  while (current) {
    const style = window.getComputedStyle(current);

    if (style.display === "none" || style.visibility === "hidden") {
      return false;
    }

    current = current.parentElement;
  }

  return true;
}

function findReviewCommentElements(): HTMLElement[] {
  return Array.from(document.querySelectorAll<HTMLElement>(COMMENT_SELECTOR));
}

function isCommentElementOrDescendant(node: Node): boolean {
  if (!(node instanceof Element)) {
    return false;
  }

  return Boolean(
    node.matches(COMMENT_SELECTOR) ||
      node.closest(COMMENT_SELECTOR) ||
      node.querySelector(COMMENT_SELECTOR) ||
      node.matches(HIDDEN_REVIEW_COMMENTS_FORM_SELECTOR) ||
      node.closest(HIDDEN_REVIEW_COMMENTS_FORM_SELECTOR) ||
      node.querySelector(HIDDEN_REVIEW_COMMENTS_FORM_SELECTOR),
  );
}

function extractCommentBodyElement(element: HTMLElement): HTMLElement | null {
  const bodyElement =
    element.querySelector<HTMLElement>(".comment-body") ??
    element.querySelector<HTMLElement>('[data-testid="comment-body"]') ??
    element.querySelector<HTMLElement>(".markdown-body");

  if (bodyElement) {
    return bodyElement;
  }

  const reactPartial = element.closest<HTMLElement>(
    'react-partial[partial-name="automated-review-comment"]',
  );

  if (!reactPartial) {
    return null;
  }

  const script = reactPartial.querySelector<HTMLScriptElement>(
    'script[type="application/json"]',
  );

  if (script?.textContent) {
    return script;
  }

  return null;
}

function findCommentSelectionAnchor(element: HTMLElement): HTMLElement | null {
  const timestamp = element.querySelector<HTMLElement>(".js-timestamp");

  if (timestamp?.parentElement) {
    const timestampRow =
      timestamp.closest<HTMLElement>(".d-flex.flex-items-center.flex-wrap") ??
      timestamp.closest<HTMLElement>(".d-flex.flex-items-center") ??
      timestamp.parentElement;

    if (timestampRow) {
      return timestampRow;
    }
  }

  const directMetaTarget =
    element.querySelector<HTMLElement>(".timeline-comment-header") ??
    element.querySelector<HTMLElement>(".comment-header") ??
    element.querySelector<HTMLElement>('[data-testid="comment-header"]');

  if (directMetaTarget) {
    const inlineMetaRow =
      directMetaTarget.querySelector<HTMLElement>(".d-flex.flex-items-center.flex-wrap") ??
      directMetaTarget.querySelector<HTMLElement>(".timeline-comment-header-text") ??
      directMetaTarget.querySelector<HTMLElement>(".d-flex.flex-items-center") ??
      directMetaTarget.querySelector<HTMLElement>(".flex-items-center") ??
      directMetaTarget;

    return inlineMetaRow;
  }

  const authorElement =
    element.querySelector<HTMLElement>(".author") ??
    element.querySelector<HTMLElement>('a[data-hovercard-type="user"]') ??
    element.querySelector<HTMLElement>('[data-testid="avatar-name"]');

  if (authorElement) {
    return authorElement.parentElement ?? authorElement;
  }

  const commentHeader = element.querySelector<HTMLElement>('[data-testid="comment-header"]');

  if (commentHeader) {
    return commentHeader;
  }

  return null;
}

function isPullRequestDescriptionComment(element: HTMLElement): boolean {
  return Boolean(
    element.closest(".pull-discussion-timeline") &&
      !element.closest(".js-inline-comments-container") &&
      !element.closest("review-thread-collapsible, .js-resolvable-timeline-thread-container"),
  );
}
