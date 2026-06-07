import { useState, useCallback } from "react";

const DEFAULT_SETTINGS = {
  ttsProvider: "auto" as "auto" | "google" | "elevenlabs" | "dashscope",
  googleVoice: "ar-EG-SalmaNeural",
  elevenLabsVoiceId: "pNInz6obpgDQGcFmaJgB",
  narratorSpeed: 1.0,
  narratorAutoPlay: false,
  architectSignature: "",
  cloudProvider: "aws" as string,
  multiAgentGuard: "strict" as string,
  isolationMode: "container" as string,
  backupMode: false,
  webhookUrl: "",
  webhookEnabled: false,
};

export type SettingsType = typeof DEFAULT_SETTINGS;

function loadSettings(): SettingsType {
  try {
    const raw = localStorage.getItem("caeos_settings");
    if (raw) return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch (_) {}
  return DEFAULT_SETTINGS;
}

function persistSettings(s: SettingsType) {
  try { localStorage.setItem("caeos_settings", JSON.stringify(s)); } catch (_) {}
}

export function useSettings() {
  const [settings, setSettings] = useState<SettingsType>(loadSettings);

  const updateSettings = useCallback((newSettings: SettingsType) => {
    setSettings(newSettings);
    persistSettings(newSettings);
  }, []);

  const patchSettings = useCallback((patch: Partial<SettingsType>) => {
    setSettings(prev => {
      const next = { ...prev, ...patch };
      persistSettings(next);
      return next;
    });
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    persistSettings(DEFAULT_SETTINGS);
  }, []);

  return { settings, updateSettings, patchSettings, resetSettings, DEFAULT_SETTINGS };
}
