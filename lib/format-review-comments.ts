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

  lines.push(buildHeading(pullRequest, settings), "");

  if (settings.includeRepositoryName) {
    lines.push(`Repository: ${pullRequest.owner}/${pullRequest.repository}`);
  }

  if (settings.includePullRequestNumber) {
    lines.push(`Pull request: #${pullRequest.pullRequestNumber}`);
  }

  if (settings.includePullRequestUrl) {
    lines.push(`URL: ${pullRequest.url}`);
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
  if (preText) {
    lines.push(preText, "");
  }

  comments.forEach((comment, index) => {
    const location = formatLocation(comment, settings);

    lines.push(`## ${index + 1}. ${location}`);

    if (settings.includeReviewerName && comment.author) {
      lines.push(`by @${comment.author}`);
    }

    if (settings.includeCommentLinks && comment.url) {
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
  if (
    settings.includeFilePath &&
    settings.includeLineNumber &&
    comment.filePath &&
    comment.lineNumber
  ) {
    return `${comment.filePath}:${comment.lineNumber}`;
  }

  if (settings.includeFilePath && comment.filePath) {
    return comment.filePath;
  }

  if (settings.includeLineNumber && comment.lineNumber) {
    return `Line ${comment.lineNumber}`;
  }

  return "Unknown location";
}

function formatBlockquote(text: string): string {
  return text
    .split("\n")
    .map((line) => `> ${line}`)
    .join("\n");
}
