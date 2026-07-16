import { useEffect, useState } from "react";

import {
  defaultPopupPreferences,
  getPopupPreferences,
  updatePopupPreferences,
  type PopupPreferences,
} from "./popup-preferences";

export function usePopupPreferences() {
  const [preferences, setPreferences] = useState<PopupPreferences>(defaultPopupPreferences);

  useEffect(() => {
    void loadPreferences();
  }, []);

  async function loadPreferences() {
    setPreferences(await getPopupPreferences());
  }

  async function setPreference(key: keyof PopupPreferences, value: boolean) {
    const optimisticPreferences = {
      ...preferences,
      [key]: value,
    } as PopupPreferences;

    setPreferences(optimisticPreferences);

    const nextPreferences = await updatePopupPreferences({
      [key]: value,
    });

    setPreferences(nextPreferences);
  }

  return {
    preferences,
    setPreference,
  };
}
