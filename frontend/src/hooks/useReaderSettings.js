import { useState, useEffect, useCallback } from "react";
import { READER_THEMES, FONT_OPTIONS } from "../data/mockTexts";

const SETTINGS_STORAGE_KEY = "lexi_reader_settings_v1";

export const DEFAULT_READER_SETTINGS = {
  fontId: "lexend",
  fontSize: 21,
  letterSpacing: 0.02,
  lineHeight: 1.9,
  themeId: "cream",
  focusMaskEnabled: false,
  focusMaskHeight: 110,
};

export function useReaderSettings() {
  const [settings, setSettings] = useState(() => {
    try {
      const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
      return raw
        ? { ...DEFAULT_READER_SETTINGS, ...JSON.parse(raw) }
        : DEFAULT_READER_SETTINGS;
    } catch {
      return DEFAULT_READER_SETTINGS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignora erro de storage
    }
  }, [settings]);

  const updateSetting = useCallback((key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_READER_SETTINGS);
  }, []);

  const activeTheme =
    READER_THEMES.find((t) => t.id === settings.themeId) || READER_THEMES[0];

  const activeFont =
    FONT_OPTIONS.find((f) => f.id === settings.fontId) || FONT_OPTIONS[0];

  return {
    settings,
    activeTheme,
    activeFont,
    updateSetting,
    resetSettings,
  };
}
