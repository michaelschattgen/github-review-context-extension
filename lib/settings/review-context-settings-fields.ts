import type { ReviewContextSettings } from "./review-context-settings";

export type ReviewContextSettingField = {
  key: keyof ReviewContextSettings;
  label: string;
  description: string;
};

export const reviewContextSettingFields: ReviewContextSettingField[] = [
  {
    key: "includeResolvedComments",
    label: "Include resolved comments",
    description: "Useful when you want full PR review history, not just open threads.",
  },
  {
    key: "includeCommentLinks",
    label: "Include comment links",
    description: "Keeps direct GitHub links next to each copied review comment.",
  },
];
