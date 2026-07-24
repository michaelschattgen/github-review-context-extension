import type { ReviewContextSettings } from "./review-context-settings";

export type ReviewContextBooleanSettingField = {
  key: BooleanSettingKey;
  label: string;
  description: string;
};

type BooleanSettingKey = {
  [Key in keyof ReviewContextSettings]: ReviewContextSettings[Key] extends boolean ? Key : never;
}[keyof ReviewContextSettings];

export const generalSettingFields: ReviewContextBooleanSettingField[] = [
  {
    key: "autoLoadHiddenComments",
    label: "Automatically load hidden comments",
    description:
      "Recursively load GitHub's hidden review conversations and select unresolved comments.",
  },
  {
    key: "includeRepositoryName",
    label: "Include repository name",
    description: "Adds the owner and repository to the copied output header.",
  },
  {
    key: "includePullRequestNumber",
    label: "Include pull request number",
    description: "Keeps the PR number in the copied summary header.",
  },
  {
    key: "includePullRequestUrl",
    label: "Include pull request URL",
    description: "Adds a direct link back to the GitHub pull request.",
  },
];

export const perCommentSettingFields: ReviewContextBooleanSettingField[] = [
  {
    key: "includeReviewerName",
    label: "Include reviewer name",
    description: "Show who left each review comment.",
  },
  {
    key: "includeFilePath",
    label: "Include file path",
    description: "Show the file for each review comment when available.",
  },
  {
    key: "includeLineNumber",
    label: "Include line number",
    description: "Show the line number for each review comment when available.",
  },
  {
    key: "includeCommentLinks",
    label: "Include comment URL",
    description: "Add direct GitHub links next to copied review comments.",
  },
];
