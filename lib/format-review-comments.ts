import type { PullRequestDescriptor } from "./github/pull-request";
import type { VisibleReviewComment } from "./extract-visible-review-comments";
import type { ReviewContextSettings } from "./settings/review-context-settings";

type FormatReviewCommentsOptions = {
  settings: ReviewContextSettings;
};

export function formatReviewComments(
  pullRequest: PullRequestDescriptor,
  comments: VisibleReviewComment[],
  options: FormatReviewCommentsOptions,
): string {
  const { settings } = options;
  const lines: string[] = [];
  const preText = normalizeOptionalText(settings.preText);
  const postText = normalizeOptionalText(settings.postText);

  if (preText) {
    lines.push(preText, "");
  }

  lines.push(buildHeading(pullRequest, settings), "");

  if (settings.includeRepositoryName) {
    lines.push(`Repository: ${pullRequest.owner}/${pullRequest.repository}`);
  }

  if (settings.includePullRequestNumber) {
    lines.push(`Pull request: #${pullRequest.pullRequestNumber}`);
  }

  if (settings.includePullRequestUrl) {
    const shouldIncludePullRequestUrl =
      !settings.disablePullRequestUrlForPrivateRepositories || pullRequest.visibility !== "private";

    if (shouldIncludePullRequestUrl) {
      lines.push(`URL: ${pullRequest.url}`);
    }
  }

  if (lines[lines.length - 1] !== "") {
    lines.push("");
  }

  if (comments.length === 0) {
    lines.push("No visible unresolved review comments were found.");
    lines.push("");
    lines.push('Tip: open the "Files changed" tab and expand review threads before copying.');

    if (postText) {
      lines.push("", postText);
    }

    return lines.join("\n");
  }

  lines.push(
    `Found ${comments.length} visible unresolved review comment${comments.length === 1 ? "" : "s"}.`,
  );
  lines.push("");

  comments.forEach((comment, index) => {
    const location = formatLocation(comment, settings);
    const shouldIncludeCommentUrl =
      settings.includeCommentLinks &&
      comment.url &&
      (!settings.disableCommentLinksForPrivateRepositories || pullRequest.visibility !== "private");

    lines.push(`## ${index + 1}. ${location}`);

    if (settings.includeReviewerName && comment.author) {
      lines.push(`by @${comment.author}`);
    }

    if (shouldIncludeCommentUrl) {
      lines.push(`Comment URL: ${comment.url}`);
      lines.push("");
    }

    lines.push("");
    lines.push(formatBlockquote(comment.body));
    lines.push("");
  });

  lines.push("---");

  if (postText) {
    lines.push("", postText);
  }

  return lines.join("\n");
}

function normalizeOptionalText(value: string): string {
  return value.trimEnd();
}

function buildHeading(pullRequest: PullRequestDescriptor, settings: ReviewContextSettings): string {
  const headingParts: string[] = [];

  if (settings.includeRepositoryName) {
    headingParts.push(pullRequest.repository);
  }

  if (settings.includePullRequestNumber) {
    headingParts.push(`#${pullRequest.pullRequestNumber}`);
  }

  if (headingParts.length === 0) {
    return "# GitHub PR comments";
  }

  return `# ${headingParts.join(" ")} - GitHub PR comments`;
}

function formatLocation(comment: VisibleReviewComment, settings: ReviewContextSettings): string {
  const lineReference = formatLineReference(comment);

  if (
    settings.includeFilePath &&
    settings.includeLineNumber &&
    comment.filePath &&
    lineReference
  ) {
    return `${comment.filePath}:${lineReference}`;
  }

  if (settings.includeFilePath && comment.filePath) {
    return comment.filePath;
  }

  if (settings.includeLineNumber && lineReference) {
    return `Line ${lineReference}`;
  }

  return "Unknown location";
}

function formatLineReference(comment: VisibleReviewComment): string | null {
  const { lineRanges, lineRange, lineNumber } = comment;

  if (lineRanges.length > 0) {
    return lineRanges
      .map((range) => (range.start === range.end ? String(range.end) : `${range.start}-${range.end}`))
      .join(", ");
  }

  if (lineRange) {
    if (lineRange.start === lineRange.end) {
      return String(lineRange.end);
    }

    return `${lineRange.start}-${lineRange.end}`;
  }

  if (lineNumber) {
    return String(lineNumber);
  }

  return null;
}

function formatBlockquote(text: string): string {
  return text
    .split("\n")
    .map((line) => `> ${line}`)
    .join("\n");
}
