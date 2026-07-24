import type { PullRequestDescriptor } from "./github/pull-request";
import type { VisibleReviewComment } from "./extract-visible-review-comments";
import type { ReviewContextSettings } from "./settings/review-context-settings";

type FormatReviewCommentsOptions = {
  settings: ReviewContextSettings;
};

type ReviewCommentThread = {
  comments: VisibleReviewComment[];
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
  const threads = groupCommentsByThread(comments);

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
    lines.push("No review comments are selected.");
    lines.push("");
    lines.push('Tip: open the "Files changed" tab and expand review threads before copying.');

    if (postText) {
      lines.push("", postText);
    }

    return lines.join("\n");
  }

  lines.push(
    `Found ${comments.length} selected review comment${comments.length === 1 ? "" : "s"} in ${threads.length} review thread${threads.length === 1 ? "" : "s"}.`,
  );
  lines.push("");

  threads.forEach((thread, index) => {
    const firstComment = thread.comments[0];
    const location = formatLocation(firstComment, settings);

    lines.push(`## ${index + 1}. ${location}`);

    if (thread.comments.length > 1) {
      lines.push(`${thread.comments.length} selected comments in this thread.`, "");
    }

    let replyNumber = 0;
    const replyCount = thread.comments.filter((comment) => comment.isReply).length;

    thread.comments.forEach((comment) => {
      if (comment.isReply) {
        replyNumber++;
      }

      const showThreadRole = thread.comments.length > 1 || comment.isReply;

      if (showThreadRole) {
        lines.push(
          comment.isReply
            ? `### Reply${replyCount > 1 ? ` ${replyNumber}` : ""}`
            : "### Comment",
        );
      }

      appendComment(lines, pullRequest, comment, settings);
    });
  });

  lines.push("---");

  if (postText) {
    lines.push("", postText);
  }

  return lines.join("\n");
}

function groupCommentsByThread(comments: VisibleReviewComment[]): ReviewCommentThread[] {
  const threads = new Map<string, ReviewCommentThread>();

  comments.forEach((comment, index) => {
    const key = comment.threadKey ?? `comment:${index}`;
    const thread = threads.get(key);

    if (thread) {
      thread.comments.push(comment);
      return;
    }

    threads.set(key, { comments: [comment] });
  });

  return Array.from(threads.values());
}

function appendComment(
  lines: string[],
  pullRequest: PullRequestDescriptor,
  comment: VisibleReviewComment,
  settings: ReviewContextSettings,
): void {
  const shouldIncludeCommentUrl =
    settings.includeCommentLinks &&
    comment.url &&
    (!settings.disableCommentLinksForPrivateRepositories || pullRequest.visibility !== "private");

  if (settings.includeReviewerName && comment.author) {
    lines.push(`by @${comment.author}`);
  }

  if (shouldIncludeCommentUrl) {
    lines.push(`Comment URL: ${comment.url}`);
  }

  lines.push("", formatBlockquote(comment.body), "");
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
    return "# GitHub Review Context";
  }

  return `# ${headingParts.join(" ")} - GitHub Review Context`;
}

function formatLocation(comment: VisibleReviewComment, settings: ReviewContextSettings): string {
  const lineReference = formatLineReference(comment);

  if (settings.includeFilePath && settings.includeLineNumber && comment.filePath && lineReference) {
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
      .map((range) =>
        range.start === range.end ? String(range.end) : `${range.start}-${range.end}`,
      )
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
