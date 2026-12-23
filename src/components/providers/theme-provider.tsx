"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  DEFAULT_THEME_STATE,
  THEME_STORAGE_KEY,
  parseStoredTheme,
  resolveCustomTheme,
  type CustomTheme,
  type ThemeMode,
  type ThemeState,
} from "@/lib/theme";

interface ThemeContextValue {
  mode: ThemeMode;
  custom: CustomTheme;
  isDark: boolean;
  setMode: (mode: ThemeMode) => void;
  setCustom: (patch: Partial<CustomTheme>) => void;
  applyPreset: (preset: CustomTheme) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cachedState: ThemeState = DEFAULT_THEME_STATE;

function readStoredRaw(): string | null {
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    return null;
  }
}

function getClientSnapshot(): ThemeState {
  const raw = readStoredRaw();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedState = parseStoredTheme(raw);
  }
  return cachedState;
}

function getServerSnapshot(): ThemeState {
  return DEFAULT_THEME_STATE;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === THEME_STORAGE_KEY || event.key === null) {
      cachedRaw = undefined;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function writeTheme(next: ThemeState) {
  const serialized = JSON.stringify(next);
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, serialized);
  } catch {
    // Storage can be blocked (private mode); the theme still applies for this tab.
  }
  cachedRaw = serialized;
  cachedState = next;
  listeners.forEach((listener) => listener());
  applyTheme(next);
}

export function applyTheme(state: ThemeState) {
  const root = document.documentElement;
  const customResolved =
    state.mode === "custom" ? resolveCustomTheme(state.custom) : null;
  const dark = state.mode === "night" || Boolean(customResolved?.dark);

  root.classList.toggle("dark", dark);
  root.dataset.theme = state.mode;
  root.style.colorScheme = dark ? "dark" : "light";

  const tokenNames = [
    "--background",
    "--foreground",
    "--surface",
    "--muted",
    "--border",
    "--forest",
    "--forest-bg",
    "--leaf",
    "--leaf-bg",
    "--harvest",
  ];

  if (customResolved) {
    for (const [name, value] of Object.entries(customResolved.vars)) {
      root.style.setProperty(name, value);
    }
  } else {
    for (const name of tokenNames) root.style.removeProperty(name);
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const state = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot,
  );

  useEffect(() => {
    applyTheme(state);
  }, [state]);

  const setMode = useCallback((mode: ThemeMode) => {
    writeTheme({ ...getClientSnapshot(), mode });
  }, []);

  const setCustom = useCallback((patch: Partial<CustomTheme>) => {
    const current = getClientSnapshot();
    writeTheme({ ...current, custom: { ...current.custom, ...patch } });
  }, []);

  const applyPreset = useCallback((preset: CustomTheme) => {
    const current = getClientSnapshot();
    writeTheme({
      ...current,
      mode: "custom",
      custom: { accent: preset.accent, background: preset.background },
    });
  }, []);

  const value = useMemo<ThemeContextValue>(() => {
    const resolved = resolveCustomTheme(state.custom);
    return {
      mode: state.mode,
      custom: state.custom,
      isDark: state.mode === "night" || (state.mode === "custom" && resolved.dark),
      setMode,
      setCustom,
      applyPreset,
    };
  }, [state, setMode, setCustom, applyPreset]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
