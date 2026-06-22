import type { PullRequestDescriptor } from "./github/pull-request";
import type { VisibleReviewComment } from "./extract-visible-review-comments";

type FormatReviewCommentsOptions = {
  includeCommentLinks?: boolean;
};

export function formatReviewComments(
  pullRequest: PullRequestDescriptor,
  comments: VisibleReviewComment[],
  options: FormatReviewCommentsOptions = {},
): string {
  const { includeCommentLinks = true } = options;
  const lines: string[] = [
    `# ${pullRequest.repository} [#${pullRequest.pullRequestNumber}] - GitHub PR comments`,
    ``,
    `Repository: ${pullRequest.owner}/${pullRequest.repository}`,
    `Pull request: #${pullRequest.pullRequestNumber}`,
    `URL: ${pullRequest.url}`,
    "",
  ];

  if (comments.length === 0) {
    lines.push("No visible unresolved review comments were found.");
    lines.push("");
    lines.push('Tip: open the "Files changed" tab and expand review threads before copying.');
    return lines.join("\n");
  }

  lines.push(
    `Found ${comments.length} visible unresolved review comment${comments.length === 1 ? "" : "s"}.`,
  );
  lines.push("");

  comments.forEach((comment, index) => {
    const location = formatLocation(comment);

    lines.push(`## ${index + 1}. ${location}`);

    if (comment.author) {
      lines.push(`by @${comment.author}`);
    }

    if (includeCommentLinks && comment.url) {
      lines.push(`Comment URL: ${comment.url}`);
      lines.push("");
    }

    lines.push("");
    lines.push(formatBlockquote(comment.body));
    lines.push("");
  });

  lines.push("---");
  lines.push("");
  lines.push("Please update the pull request to address the unresolved review comments above.");

  return lines.join("\n");
}

function formatLocation(comment: VisibleReviewComment): string {
  if (comment.filePath && comment.lineNumber) {
    return `${comment.filePath}:${comment.lineNumber}`;
  }

  if (comment.filePath) {
    return comment.filePath;
  }

  if (comment.lineNumber) {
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
