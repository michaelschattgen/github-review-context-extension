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
  {
    key: "includeResolvedComments",
    label: "Include resolved comments",
    description: "Useful when you want full PR review history, not just open threads.",
  },
];

export const perCommentSettingFields: ReviewContextBooleanSettingField[] = [
  {
    key: "includeReviewerName",
    label: "Include reviewer name",
    description: "Shows who left each review comment.",
  },
  {
    key: "includeFilePath",
    label: "Include file path",
    description: "Shows the file for each review comment when it is available.",
  },
  {
    key: "includeLineNumber",
    label: "Include line number",
    description: "Shows the line number for each review comment when it is available.",
  },
  {
    key: "includeCommentLinks",
    label: "Include comment URL",
    description: "Keeps direct GitHub links next to each copied review comment.",
  },
];
