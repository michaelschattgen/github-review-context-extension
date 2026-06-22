import { useEffect, useState } from "react";

import {
  defaultReviewContextSettings,
  getReviewContextSettings,
  updateReviewContextSettings,
  type ReviewContextSettings,
} from "./review-context-settings";

export function useReviewContextSettings() {
  const [settings, setSettings] = useState<ReviewContextSettings>(defaultReviewContextSettings);

  useEffect(() => {
    void loadSettings();
  }, []);

  async function loadSettings() {
    setSettings(await getReviewContextSettings());
  }

  async function setSetting(key: keyof ReviewContextSettings, value: boolean) {
    const nextSettings = await updateReviewContextSettings({
      [key]: value,
    });

    setSettings(nextSettings);
  }

  return {
    settings,
    setSetting,
  };
}
