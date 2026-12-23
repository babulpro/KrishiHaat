"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Check, Moon, Palette, RotateCcw, Sun } from "lucide-react";
import { useTheme } from "@/components/providers/theme-provider";
import {
  CUSTOM_PRESETS,
  DEFAULT_CUSTOM_THEME,
  THEME_MODE_LABELS,
  type ThemeMode,
} from "@/lib/theme";
import { cn } from "@/lib/utils";

const MODES: Array<{
  mode: ThemeMode;
  label: string;
  description: string;
  icon: typeof Sun;
}> = [
  { mode: "day", label: "Day", description: "Bright & fresh", icon: Sun },
  { mode: "night", label: "Night", description: "Easy on the eyes", icon: Moon },
  { mode: "custom", label: "Custom", description: "Your own colors", icon: Palette },
];

function ModeIcon({ mode, className }: { mode: ThemeMode; className?: string }) {
  const Icon = mode === "day" ? Sun : mode === "night" ? Moon : Palette;
  return <Icon className={className} />;
}

function ColorField({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label htmlFor={id} className="group block cursor-pointer">
      <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-muted">
        {label}
      </span>
      <span className="flex h-11 items-center gap-2 rounded-xl border border-border bg-surface px-2 shadow-sm transition group-hover:border-forest/40">
        <input
          id={id}
          type="color"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-7 w-7 shrink-0 cursor-pointer rounded-lg border-0 bg-transparent p-0 [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:rounded-md [&::-webkit-color-swatch]:border-0 [&::-moz-color-swatch]:rounded-md [&::-moz-color-swatch]:border-0"
        />
        <span className="truncate font-mono text-xs font-semibold uppercase text-foreground">
          {value}
        </span>
      </span>
    </label>
  );
}

function ThemeControls({ className }: { className?: string }) {
  const { mode, custom, setMode, setCustom, applyPreset } = useTheme();
  const activePresetId = CUSTOM_PRESETS.find(
    (preset) =>
      preset.accent.toLowerCase() === custom.accent.toLowerCase() &&
      preset.background.toLowerCase() === custom.background.toLowerCase(),
  )?.id;

  return (
    <div className={cn("w-full @container", className)}>
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted">
          Appearance
        </p>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-forest/10 px-2 py-0.5 text-[11px] font-bold text-forest">
          <ModeIcon mode={mode} className="h-3 w-3" />
          {THEME_MODE_LABELS[mode]}
        </span>
      </div>

      <div
        role="group"
        aria-label="Choose a theme mode"
        className="grid grid-cols-3 gap-2"
      >
        {MODES.map((item) => {
          const Icon = item.icon;
          const active = mode === item.mode;
          return (
            <button
              key={item.mode}
              type="button"
              onClick={() => setMode(item.mode)}
              aria-pressed={active}
              title={item.description}
              className={cn(
                "flex min-h-[3.25rem] flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2 text-xs font-bold transition",
                active
                  ? "border-forest bg-forest/10 text-forest shadow-sm"
                  : "border-border bg-surface text-muted hover:border-forest/30 hover:text-foreground",
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {mode === "custom" ? (
        <div className="mt-4 space-y-4 rounded-2xl border border-border bg-background/70 p-3">
          <div>
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-muted">
              Palette presets
            </p>
            <div className="flex flex-wrap gap-2">
              {CUSTOM_PRESETS.map((preset) => {
                const selected = activePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      applyPreset({
                        accent: preset.accent,
                        background: preset.background,
                      })
                    }
                    aria-label={`${preset.label} palette`}
                    aria-pressed={selected}
                    title={preset.label}
                    className={cn(
                      "relative flex h-10 w-10 items-center justify-center rounded-full border-2 shadow-sm transition hover:scale-105",
                      selected
                        ? "border-forest ring-2 ring-forest/25 ring-offset-2 ring-offset-surface"
                        : "border-border",
                    )}
                    style={{
                      background: `linear-gradient(135deg, ${preset.accent} 0 50%, ${preset.background} 50% 100%)`,
                    }}
                  >
                    {selected ? (
                      <Check
                        className="h-4 w-4 drop-shadow"
                        style={{ color: preset.background }}
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 @[230px]:grid-cols-2">
            <ColorField
              id="custom-theme-accent"
              label="Accent color"
              value={custom.accent}
              onChange={(accent) => setCustom({ accent })}
            />
            <ColorField
              id="custom-theme-background"
              label="Background"
              value={custom.background}
              onChange={(background) => setCustom({ background })}
            />
          </div>

          <p className="text-[11px] leading-5 text-muted">
            Pick any accent and background — text and surfaces adjust
            automatically for contrast.
          </p>

          <button
            type="button"
            onClick={() => applyPreset(DEFAULT_CUSTOM_THEME)}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2 text-xs font-bold text-forest transition hover:bg-forest/10"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset custom colors
          </button>
        </div>
      ) : null}
    </div>
  );
}

export function ThemeSwitcher({
  variant = "popover",
  className,
}: {
  variant?: "popover" | "inline";
  className?: string;
}) {
  const { mode } = useTheme();
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const open = openPath === pathname;

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpenPath(null);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenPath(null);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  if (variant === "inline") {
    return (
      <div
        className={cn(
          "rounded-2xl border border-border bg-surface/70 p-3",
          className,
        )}
      >
        <ThemeControls />
      </div>
    );
  }

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => setOpenPath(open ? null : pathname)}
        aria-label={`Change theme (current: ${THEME_MODE_LABELS[mode]})`}
        aria-haspopup="dialog"
        aria-expanded={open}
        title="Appearance: Day, Night, or Custom"
        className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface text-foreground shadow-sm transition hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-leaf"
      >
        <ModeIcon mode={mode} className="h-[18px] w-[18px]" />
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label="Theme settings"
          className="absolute right-0 top-full z-50 mt-2 w-[20rem] max-w-[calc(100vw-2rem)] rounded-2xl border border-border bg-surface p-4 shadow-2xl"
        >
          <ThemeControls />
        </div>
      ) : null}
    </div>
  );
}
