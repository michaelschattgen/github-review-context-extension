import type { GitHubPullRequestInfo } from "./github-url";
import type { VisibleReviewComment } from "./extract-visible-review-comments";

export function formatReviewComments(
  pullRequestInfo: GitHubPullRequestInfo,
  comments: VisibleReviewComment[],
): string {
  const lines: string[] = [
    "# GitHub PR Review Context",
    "",
    `Repository: ${pullRequestInfo.owner}/${pullRequestInfo.repo}`,
    `Pull request: #${pullRequestInfo.pullNumber}`,
    `URL: ${pullRequestInfo.url}`,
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
    lines.push("");

    if (comment.author) {
      lines.push(`Reviewer: ${comment.author}`);
      lines.push("");
    }

    if (comment.url) {
      lines.push(`Comment URL: ${comment.url}`);
      lines.push("");
    }

    lines.push("Comment:");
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
