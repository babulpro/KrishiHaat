export type ThemeMode = "day" | "night" | "custom";

export interface CustomTheme {
  accent: string;
  background: string;
}

export interface ThemeState {
  mode: ThemeMode;
  custom: CustomTheme;
}

export const THEME_STORAGE_KEY = "krishihaat-theme-v1";

export const DEFAULT_CUSTOM_THEME: CustomTheme = {
  accent: "#0f766e",
  background: "#eef7f4",
};

export const DEFAULT_THEME_STATE: ThemeState = {
  mode: "day",
  custom: DEFAULT_CUSTOM_THEME,
};

export interface CustomPreset {
  id: string;
  label: string;
  accent: string;
  background: string;
}

export const CUSTOM_PRESETS: CustomPreset[] = [
  { id: "forest", label: "Forest", accent: "#14532d", background: "#f3faf4" },
  { id: "ocean", label: "Ocean", accent: "#0e7490", background: "#eef8fc" },
  { id: "sunset", label: "Sunset", accent: "#c2410c", background: "#fff5ec" },
  { id: "berry", label: "Berry", accent: "#be123c", background: "#fff1f5" },
  { id: "lavender", label: "Lavender", accent: "#6d28d9", background: "#f4f1ff" },
  { id: "midnight", label: "Midnight", accent: "#38bdf8", background: "#0a1320" },
];

export const THEME_MODE_LABELS: Record<ThemeMode, string> = {
  day: "Day",
  night: "Night",
  custom: "Custom",
};

type Rgb = [number, number, number];

export function isThemeMode(value: unknown): value is ThemeMode {
  return value === "day" || value === "night" || value === "custom";
}

export function normalizeHex(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  const short = /^#?([0-9a-fA-F]{3})$/.exec(trimmed);
  if (short) {
    const [r, g, b] = short[1].split("");
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  const full = /^#?([0-9a-fA-F]{6})$/.exec(trimmed);
  return full ? `#${full[1]}`.toLowerCase() : fallback;
}

function hexToRgb(hex: string): Rgb {
  const clean = normalizeHex(hex, "#000000").slice(1);
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function rgbToHex([r, g, b]: Rgb): string {
  return `#${[r, g, b]
    .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0"))
    .join("")}`;
}

function mix(a: string, b: string, amount: number): string {
  const [ar, ag, ab] = hexToRgb(a);
  const [br, bg, bb] = hexToRgb(b);
  const t = Math.max(0, Math.min(1, amount));
  return rgbToHex([ar + (br - ar) * t, ag + (bg - ag) * t, ab + (bb - ab) * t]);
}

function channelLuminance(value: number): number {
  const c = value / 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex);
  return (
    0.2126 * channelLuminance(r) +
    0.7152 * channelLuminance(g) +
    0.0722 * channelLuminance(b)
  );
}

function contrast(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  const lighter = Math.max(la, lb);
  const darker = Math.min(la, lb);
  return (lighter + 0.05) / (darker + 0.05);
}

function ensureContrast(color: string, against: string, minimum: number): string {
  if (contrast(color, against) >= minimum) return color;
  const target = luminance(against) > 0.4 ? "#000000" : "#ffffff";
  let best = color;
  for (let step = 1; step <= 50; step += 1) {
    const candidate = mix(color, target, step / 50);
    best = candidate;
    if (contrast(candidate, against) >= minimum) return candidate;
  }
  return best;
}

export interface ResolvedCustomTheme {
  dark: boolean;
  vars: Record<string, string>;
}

export function resolveCustomTheme(custom: CustomTheme): ResolvedCustomTheme {
  const accent = normalizeHex(custom.accent, DEFAULT_CUSTOM_THEME.accent);
  const background = normalizeHex(custom.background, DEFAULT_CUSTOM_THEME.background);
  const dark = luminance(background) < 0.36;

  const surface = dark ? mix(background, "#ffffff", 0.07) : mix(background, "#ffffff", 0.74);
  const foreground = dark
    ? mix(background, "#f3faf6", 0.92)
    : mix(background, "#12241a", 0.9);
  const muted = mix(background, foreground, dark ? 0.62 : 0.56);
  const border = mix(background, foreground, dark ? 0.16 : 0.12);

  const forest = ensureContrast(accent, background, 4.5);
  const forestBg = ensureContrast(accent, "#ffffff", 4.5);
  const leafBase = mix(accent, "#ffffff", dark ? 0.35 : 0.12);
  const leaf = ensureContrast(leafBase, background, 3.2);
  const leafBg = ensureContrast(accent, "#ffffff", 4.5);
  const harvest = dark ? "#fbbf24" : "#f59e0b";

  return {
    dark,
    vars: {
      "--background": background,
      "--foreground": foreground,
      "--surface": surface,
      "--muted": muted,
      "--border": border,
      "--forest": forest,
      "--forest-bg": forestBg,
      "--leaf": leaf,
      "--leaf-bg": leafBg,
      "--harvest": harvest,
    },
  };
}

export function parseStoredTheme(raw: string | null): ThemeState {
  if (!raw) return DEFAULT_THEME_STATE;
  try {
    const parsed = JSON.parse(raw) as {
      mode?: unknown;
      custom?: { accent?: unknown; background?: unknown };
    };
    const mode = isThemeMode(parsed.mode) ? parsed.mode : "day";
    const custom: CustomTheme = {
      accent: normalizeHex(parsed.custom?.accent, DEFAULT_CUSTOM_THEME.accent),
      background: normalizeHex(
        parsed.custom?.background,
        DEFAULT_CUSTOM_THEME.background,
      ),
    };
    return { mode, custom };
  } catch {
    return DEFAULT_THEME_STATE;
  }
}

/**
 * Runs synchronously in <body> before content paints, so the saved theme is
 * applied without a flash of the wrong colors.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var raw=localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY,
)});if(!raw)return;var saved=JSON.parse(raw);if(!saved||!saved.mode)return;var root=document.documentElement;var mode=saved.mode;if(mode!=="day"&&mode!=="night"&&mode!=="custom")return;root.dataset.theme=mode;var dark=mode==="night";if(mode==="custom"){var c=saved.custom||{};var hex=function(v,f){if(typeof v!=="string")return f;v=v.trim();var m=/^#?([0-9a-fA-F]{3})$/.exec(v);if(m){var s=m[1];return("#"+s[0]+s[0]+s[1]+s[1]+s[2]+s[2]).toLowerCase();}m=/^#?([0-9a-fA-F]{6})$/.exec(v);return m?("#"+m[1]).toLowerCase():f;};var rgb=function(h){h=hex(h,"#000000").slice(1);return[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];};var hexOf=function(r){return"#"+r.map(function(v){return Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,"0");}).join("");};var mix=function(a,b,t){var x=rgb(a),y=rgb(b);return hexOf([x[0]+(y[0]-x[0])*t,x[1]+(y[1]-x[1])*t,x[2]+(y[2]-x[2])*t]);};var lum=function(h){var r=rgb(h);var f=function(v){v=v/255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4);};return 0.2126*f(r[0])+0.7152*f(r[1])+0.0722*f(r[2]);};var cr=function(a,b){var la=lum(a),lb=lum(b);return(Math.max(la,lb)+0.05)/(Math.min(la,lb)+0.05);};var ensure=function(color,against,min){if(cr(color,against)>=min)return color;var target=lum(against)>0.4?"#000000":"#ffffff";var best=color;for(var s=1;s<=50;s++){var cand=mix(color,target,s/50);best=cand;if(cr(cand,against)>=min)return cand;}return best;};var accent=hex(c.accent,"#0f766e"),bg=hex(c.background,"#eef7f4");dark=lum(bg)<0.36;var surface=dark?mix(bg,"#ffffff",0.07):mix(bg,"#ffffff",0.74);var fg=dark?mix(bg,"#f3faf6",0.92):mix(bg,"#12241a",0.9);var muted=mix(bg,fg,dark?0.62:0.56);var border=mix(bg,fg,dark?0.16:0.12);var forest=ensure(accent,bg,4.5);var forestBg=ensure(accent,"#ffffff",4.5);var leafBase=mix(accent,"#ffffff",dark?0.35:0.12);var leaf=ensure(leafBase,bg,3.2);var leafBg=ensure(accent,"#ffffff",4.5);var harvest=dark?"#fbbf24":"#f59e0b";var vars={"--background":bg,"--foreground":fg,"--surface":surface,"--muted":muted,"--border":border,"--forest":forest,"--forest-bg":forestBg,"--leaf":leaf,"--leaf-bg":leafBg,"--harvest":harvest};for(var k in vars)root.style.setProperty(k,vars[k]);}root.classList.toggle("dark",dark);root.style.colorScheme=dark?"dark":"light";}catch(e){}})();`;
