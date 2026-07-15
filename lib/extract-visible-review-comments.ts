import {
  isReviewCommentSelected,
  isSelectableReviewComment,
} from "./content/review-comment-selection";

export type VisibleReviewComment = {
  author: string | null;
  body: string;
  filePath: string | null;
  lineNumber: number | null;
  lineRange: LineRange | null;
  lineRanges: LineRange[];
  url: string | null;
  isResolved: boolean;
};

export type LineRange = {
  start: number;
  end: number;
};

type ExtractVisibleReviewCommentsOptions = {
  includeResolvedComments?: boolean;
};

export function extractVisibleReviewComments(
  options: ExtractVisibleReviewCommentsOptions = {},
): VisibleReviewComment[] {
  const { includeResolvedComments = false } = options;
  const commentElements = findCommentElements();

  const comments = commentElements
    .map(extractComment)
    .filter((comment): comment is VisibleReviewComment => comment !== null)
    .filter((comment) => includeResolvedComments || !comment.isResolved);

  return dedupeComments(comments);
}

function findCommentElements(): HTMLElement[] {
  const selectors = [
    ".js-comment",
    ".review-comment",
    '[data-testid="comment-viewer"]',
    '[data-testid="automated-review-comment"]',
  ];

  const elements = selectors.flatMap((selector) =>
    Array.from(document.querySelectorAll<HTMLElement>(selector)),
  );

  return uniqueElements(elements);
}

function extractComment(element: HTMLElement): VisibleReviewComment | null {
  if (!isCommentIncludedInContext(element)) {
    return null;
  }

  if (!isSelectableReviewComment(element)) {
    return null;
  }

  const body = extractCommentBody(element);

  if (!body) {
    return null;
  }

  const lineRanges = extractLineRanges(element);
  const lineRange = lineRanges[0] ?? null;

  return {
    author: extractAuthor(element),
    body,
    filePath: extractFilePath(element),
    lineNumber: lineRanges.at(-1)?.end ?? lineRange?.end ?? null,
    lineRange,
    lineRanges,
    url: extractCommentUrl(element),
    isResolved: isInsideResolvedThread(element),
  };
}

function extractCommentBody(element: HTMLElement): string | null {
  const bodyElement =
    element.querySelector<HTMLElement>(".comment-body") ??
    element.querySelector<HTMLElement>('[data-testid="comment-body"]') ??
    element.querySelector<HTMLElement>(".markdown-body");

  const text = bodyElement?.innerText.trim();

  if (text) {
    return text;
  }

  const message = extractCommentBodyFromReactPartial(element);

  return message || null;
}

function extractCommentBodyFromReactPartial(element: HTMLElement): string | null {
  const reactPartial = element.closest<HTMLElement>(
    'react-partial[partial-name="automated-review-comment"]',
  );

  if (!reactPartial) {
    return null;
  }

  const script = reactPartial.querySelector<HTMLScriptElement>(
    'script[type="application/json"]',
  );

  if (!script?.textContent) {
    return null;
  }

  try {
    const data = JSON.parse(script.textContent);
    const message = data?.props?.comment?.automatedComment?.message;

    return typeof message === "string" ? message : null;
  } catch {
    return null;
  }
}

function isCommentIncludedInContext(element: HTMLElement): boolean {
  return isReviewCommentSelected(element);
}

function extractAuthor(element: HTMLElement): string | null {
  const authorElement =
    element.querySelector<HTMLAnchorElement>(".author") ??
    element.querySelector<HTMLAnchorElement>('a.Link--primary[data-hovercard-type="user"]') ??
    element.querySelector<HTMLAnchorElement>('a[data-hovercard-type="user"]') ??
    element.querySelector<HTMLElement>('[data-testid="avatar-name"]');

  const text = authorElement?.innerText.trim();

  return text || null;
}

function extractFilePath(element: HTMLElement): string | null {
  const dataPath = extractDataPath(element);

  if (dataPath) {
    return dataPath;
  }

  const fileContainer = findFileContainer(element);
  const pathFromFileContainer = fileContainer ? extractFilePathFromContainer(fileContainer) : null;

  if (pathFromFileContainer) {
    return pathFromFileContainer;
  }

  const pathFromNearbyHeader = extractFilePathFromNearbyHeader(element);

  if (pathFromNearbyHeader) {
    return pathFromNearbyHeader;
  }

  const pathFromPageBeforeComment = extractFilePathFromClosestHeaderBeforeElement(element);

  if (pathFromPageBeforeComment) {
    return pathFromPageBeforeComment;
  }

  return null;
}

function extractDataPath(element: HTMLElement): string | null {
  const dataPathElement = element.closest<HTMLElement>("[data-path]");
  const dataPath = dataPathElement?.getAttribute("data-path")?.trim();

  return dataPath || null;
}

function findFileContainer(element: HTMLElement): HTMLElement | null {
  return element.closest<HTMLElement>(
    [
      ".file",
      ".js-file",
      ".js-details-container",
      "[data-file-deleted]",
      "[data-file-user-viewed]",
      "[data-tagsearch-path]",
      "[data-path]",
    ].join(", "),
  );
}

function extractFilePathFromContainer(container: HTMLElement): string | null {
  const dataPath = container.getAttribute("data-path")?.trim();

  if (dataPath) {
    return dataPath;
  }

  const link = findFileHeaderLink(container);

  if (link?.innerText.trim()) {
    return link.innerText.trim();
  }

  const titleLink =
    container.querySelector<HTMLAnchorElement>(".file-info a[title]") ??
    container.querySelector<HTMLAnchorElement>("a[title]");

  const title = titleLink?.getAttribute("title")?.trim();

  if (title) {
    return title;
  }

  return null;
}

function extractFilePathFromNearbyHeader(element: HTMLElement): string | null {
  let current: HTMLElement | null = element;

  while (current) {
    const linkInsideCurrent = findFileHeaderLink(current);

    if (linkInsideCurrent?.innerText.trim()) {
      return linkInsideCurrent.innerText.trim();
    }

    const linkInPreviousSiblings = findFileHeaderLinkInPreviousSiblings(current);

    if (linkInPreviousSiblings?.innerText.trim()) {
      return linkInPreviousSiblings.innerText.trim();
    }

    current = current.parentElement;
  }

  return null;
}

function extractFilePathFromClosestHeaderBeforeElement(element: HTMLElement): string | null {
  const allHeaderLinks = Array.from(
    document.querySelectorAll<HTMLAnchorElement>(
      'a[href*="/pull/"][href*="/files/"][href*="#diff-"]',
    ),
  ).filter((link) => link.innerText.trim().length > 0);

  let closestLink: HTMLAnchorElement | null = null;

  for (const link of allHeaderLinks) {
    const position = link.compareDocumentPosition(element);
    const linkIsBeforeElement = Boolean(position & Node.DOCUMENT_POSITION_FOLLOWING);

    if (linkIsBeforeElement) {
      closestLink = link;
    }
  }

  return closestLink?.innerText.trim() || null;
}

function findFileHeaderLink(root: ParentNode): HTMLAnchorElement | null {
  return root.querySelector<HTMLAnchorElement>(
    [
      'a[href*="/pull/"][href*="/files/"][href*="#diff-"]',
      'a.text-mono[href*="/pull/"][href*="/files/"]',
      ".file-info a[title]",
    ].join(", "),
  );
}

function findFileHeaderLinkInPreviousSiblings(element: HTMLElement): HTMLAnchorElement | null {
  let sibling = element.previousElementSibling;

  while (sibling) {
    if (sibling instanceof HTMLElement) {
      const link = findFileHeaderLink(sibling);

      if (link?.innerText.trim()) {
        return link;
      }
    }

    sibling = sibling.previousElementSibling;
  }

  return null;
}

function extractLineRanges(element: HTMLElement): LineRange[] {
  const rangesFromThreadPreview = extractLineRangesFromThreadPreview(element);

  if (rangesFromThreadPreview.length > 0) {
    return rangesFromThreadPreview;
  }

  const rangesFromCommentPermalink = extractLineRangesFromCommentPermalink(element);

  if (rangesFromCommentPermalink.length > 0) {
    return rangesFromCommentPermalink;
  }

  const rangeFromNearbyDiffRows = extractLineRangeFromNearbyDiffRows(element);

  if (rangeFromNearbyDiffRows) {
    return [rangeFromNearbyDiffRows];
  }

  const rangesFromLinks = extractLineRangesFromLinks(element);

  if (rangesFromLinks.length > 0) {
    return rangesFromLinks;
  }

  const rangeFromDataset = extractLineRangeFromDataset(element);

  return rangeFromDataset ? [rangeFromDataset] : [];
}

function extractLineRangesFromThreadPreview(element: HTMLElement): LineRange[] {
  const thread = element.closest<HTMLElement>(
    "review-thread-collapsible, .js-resolvable-timeline-thread-container",
  );

  if (!thread) {
    return [];
  }

  const explicitPreviewRange = extractExplicitPreviewRange(thread);

  if (explicitPreviewRange) {
    return [explicitPreviewRange];
  }

  const diffRows = Array.from(
    thread.querySelectorAll<HTMLElement>("deferred-diff-lines [data-line-number]"),
  )
    .map((lineCell) => Number(lineCell.getAttribute("data-line-number")))
    .filter((lineNumber) => Number.isFinite(lineNumber));

  if (diffRows.length === 0) {
    return [];
  }

  return mergeOverlappingRanges(
    diffRows.map((lineNumber) => ({ start: lineNumber, end: lineNumber })),
  );
}

function extractExplicitPreviewRange(thread: HTMLElement): LineRange | null {
  const startText = thread
    .querySelector<HTMLElement>(".js-multi-line-preview-start")
    ?.innerText.trim();
  const endText = thread.querySelector<HTMLElement>(".js-multi-line-preview-end")?.innerText.trim();
  const start = Number(startText);
  const end = Number(endText);

  if (!Number.isFinite(start) || !Number.isFinite(end)) {
    return null;
  }

  return normalizeLineRange(start, end);
}

function extractLineRangesFromCommentPermalink(element: HTMLElement): LineRange[] {
  const link =
    element.querySelector<HTMLAnchorElement>('a[href*="#discussion_r"]') ??
    element.querySelector<HTMLAnchorElement>('a[href*="#pullrequestreview-"]') ??
    element.querySelector<HTMLAnchorElement>('a[href*="#r"]') ??
    element.querySelector<HTMLAnchorElement>('.js-timestamp[href*="#discussion_r"]');

  if (!link?.href) {
    const datasetRange = extractLineRangeFromDataset(element);
    return datasetRange ? [datasetRange] : [];
  }

  const ranges = extractLineRangesFromText(link.href);

  if (ranges.length > 0) {
    return ranges;
  }

  const datasetRange = extractLineRangeFromDataset(element);
  return datasetRange ? [datasetRange] : [];
}

function extractLineRangeFromNearbyDiffRows(element: HTMLElement): LineRange | null {
  const inlineCommentsContainer = element.closest<HTMLElement>(".js-inline-comments-container");

  const previousRow = inlineCommentsContainer?.previousElementSibling;

  if (!(previousRow instanceof HTMLElement)) {
    return null;
  }

  const lineNumbers = Array.from(previousRow.querySelectorAll<HTMLElement>("[data-line-number]"))
    .map((lineNumberElement) => Number(lineNumberElement.getAttribute("data-line-number")))
    .filter((lineNumber) => Number.isFinite(lineNumber));

  if (lineNumbers.length === 0) {
    return null;
  }

  const end = Math.max(...lineNumbers);

  return {
    start: end,
    end,
  };
}

function extractLineRangesFromLinks(element: HTMLElement): LineRange[] {
  const links = Array.from(
    element.querySelectorAll<HTMLAnchorElement>('a[href*="#diff-"], a[href*="#discussion_r"]'),
  );

  const ranges: LineRange[] = [];

  for (const link of links) {
    const linkRanges = extractLineRangesFromText(link.href);

    if (linkRanges.length > 0) {
      ranges.push(...linkRanges);
    }
  }

  return mergeOverlappingRanges(ranges);
}

function extractLineRangeFromDataset(element: HTMLElement): LineRange | null {
  const discussionNode = element.closest<HTMLElement>('[id^="discussion_r"], [data-line-number]');
  const inlineCommentsContainer = element.closest<HTMLElement>(".js-inline-comments-container");
  const lineNumberSource =
    discussionNode?.querySelector<HTMLElement>("[data-line-number]") ??
    inlineCommentsContainer?.previousElementSibling?.querySelector<HTMLElement>(
      "[data-line-number]",
    );
  const lineNumber = Number(lineNumberSource?.getAttribute("data-line-number"));

  if (!Number.isFinite(lineNumber)) {
    return null;
  }

  return normalizeLineRange(lineNumber, lineNumber);
}

function extractLineRangesFromText(text: string): LineRange[] {
  const rangeMatches = Array.from(text.matchAll(/[RL](\d+)-[RL](\d+)/g));

  if (rangeMatches.length > 0) {
    return mergeOverlappingRanges(
      rangeMatches
        .map((match) => normalizeLineRange(Number(match[1]), Number(match[2])))
        .filter((range): range is LineRange => range !== null),
    );
  }

  const singleLineMatches = Array.from(text.matchAll(/[RL](\d+)/g));

  if (singleLineMatches.length > 0) {
    return mergeOverlappingRanges(
      singleLineMatches
        .map((match) => normalizeLineRange(Number(match[1]), Number(match[1])))
        .filter((range): range is LineRange => range !== null),
    );
  }

  return [];
}

function normalizeLineRange(start: number, end: number): LineRange | null {
  if (!Number.isFinite(start) || !Number.isFinite(end)) {
    return null;
  }

  return {
    start: Math.min(start, end),
    end: Math.max(start, end),
  };
}

function mergeOverlappingRanges(ranges: LineRange[]): LineRange[] {
  if (ranges.length === 0) {
    return [];
  }

  const sortedRanges = [...ranges].sort((left, right) => left.start - right.start);
  const mergedRanges: LineRange[] = [sortedRanges[0]];

  for (const range of sortedRanges.slice(1)) {
    const previousRange = mergedRanges[mergedRanges.length - 1];

    if (range.start <= previousRange.end + 1) {
      previousRange.end = Math.max(previousRange.end, range.end);
      continue;
    }

    mergedRanges.push({ ...range });
  }

  return mergedRanges;
}

function extractCommentUrl(element: HTMLElement): string | null {
  const link =
    element.querySelector<HTMLAnchorElement>('a[href*="#discussion_r"]') ??
    element.querySelector<HTMLAnchorElement>('a[href*="#pullrequestreview-"]') ??
    element.querySelector<HTMLAnchorElement>('a[href*="#r"]');

  if (!link?.href) {
    return null;
  }

  return link.href;
}

function isInsideResolvedThread(element: HTMLElement): boolean {
  const thread = element.closest<HTMLElement>(
    [
      ".js-resolvable-timeline-thread-container",
      ".js-line-comments",
      ".review-thread",
      "[data-resolved]",
    ].join(", "),
  );

  if (!thread) {
    return false;
  }

  const dataResolved = thread.getAttribute("data-resolved");

  if (dataResolved === "true") {
    return true;
  }

  if (thread.querySelector('[aria-label*="Resolve conversation"]')) {
    return false;
  }

  if (thread.querySelector('[aria-label*="Unresolve conversation"]')) {
    return true;
  }

  const text = thread.innerText.toLowerCase();

  if (text.includes("unresolve conversation")) {
    return true;
  }

  return false;
}

function uniqueElements(elements: HTMLElement[]): HTMLElement[] {
  return Array.from(new Set(elements));
}

function dedupeComments(comments: VisibleReviewComment[]): VisibleReviewComment[] {
  const seen = new Set<string>();

  return comments.filter((comment) => {
    const key = [
      comment.author ?? "",
      comment.body,
      comment.filePath ?? "",
      comment.lineNumber ?? "",
      comment.url ?? "",
    ].join("|");

    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
}
