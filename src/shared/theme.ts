"use client";

/* The dashboard's theming system: theme groups, dark / pastel, three shapes and a background switch. */
import { useSyncExternalStore } from "react";

import { fusionThemeGroup, generateRandomThemeColors, hslToHex, rainbowThemeGroup, themeGroups, type ThemeGroup, type ThemeStyle } from "./themes";

export type Mode = "dark" | "pastel";

export interface Prefs {
    group: string;
    mode: Mode;
    style: ThemeStyle | null;
    animation: boolean;
    unlocked: boolean;
}

/** Both sites live on the same origin, so a chosen theme carries over between them. */
const KEY = "chrissy-theme";
export const CSS_KEY = "chrissy-theme-css";

const DEFAULTS: Prefs = { group: "peach", mode: "dark", style: "pill", animation: true, unlocked: false };
const randomHue = Math.floor(Math.random() * 360);

export function groupsFor(unlocked: boolean): ThemeGroup[] {
    if (!unlocked) return themeGroups;
    const random: ThemeGroup = {
        name: "secret-random",
        displayName: "🎲 Random",
        accentColor: hslToHex(randomHue, 85, 65),
        dark: generateRandomThemeColors(randomHue, false),
        pastel: generateRandomThemeColors(randomHue, true),
    };
    return [...themeGroups, random, rainbowThemeGroup, fusionThemeGroup];
}

/** Colours canvases draw with, kept in step with the CSS variables. */
export const palette = { accent: "#d38573", text: "#ffffff", mute: "#eab8a9", card: "#261b15", pastel: false };

const rgb = (hex: string) => {
    const n = parseInt(hex.slice(1, 7), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const luminance = (hex: string) => {
    const [r, g, b] = rgb(hex);
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
};
const mix = (hex: string, to: number, amount: number) =>
    `#${rgb(hex)
        .map((c) => Math.round(c + (to - c) * amount).toString(16).padStart(2, "0"))
        .join("")}`;

export function themeVars(prefs: Prefs) {
    const groups = groupsFor(prefs.unlocked);
    const group = groups.find((g) => g.name === prefs.group) ?? groups.find((g) => g.name === DEFAULTS.group)!;
    const colors = group[prefs.mode];
    const pastel = prefs.mode === "pastel";

    // Accent used for text and art has to stay readable on the current background.
    let accent = group.accentColor;
    if (pastel && luminance(accent) > 0.75) accent = colors.primaryButton;
    else if (pastel && luminance(accent) > 0.45) accent = mix(accent, 0, 0.35);
    else if (!pastel && luminance(accent) < 0.38) accent = mix(accent, 255, 0.35);

    const vars: Record<string, string> = {};
    for (const [key, value] of Object.entries(colors)) {
        vars[`--${key.replace(/([A-Z])/g, "-$1").toLowerCase()}`] = value;
    }
    vars["--accent"] = accent;
    vars["--accent-2"] = mix(accent, pastel ? 0 : 255, 0.35);
    vars["--on-primary"] = colors.primaryButton.startsWith("#") && luminance(colors.primaryButton) > 0.62 ? "#0b0d14" : "#ffffff";

    return { group, vars, style: prefs.style ?? group.defaultStyle ?? "default", accent, colors, pastel };
}

let prefs: Prefs = DEFAULTS;
let preview: Partial<Prefs> = {};
let loaded = false;
let snapshot = { prefs, shown: prefs };
const listeners = new Set<() => void>();
const serverSnapshot = snapshot;

function apply() {
    const shown = { ...prefs, ...preview };
    const theme = themeVars(shown);
    const root = document.documentElement;
    const attributes = {
        "data-theme-group": theme.group.name,
        "data-theme-style": theme.style,
        "data-mode": shown.mode,
        "data-animation": shown.animation ? "on" : "off",
    };
    for (const [name, value] of Object.entries(attributes)) root.setAttribute(name, value);
    for (const [name, value] of Object.entries(theme.vars)) root.style.setProperty(name, value);
    root.style.colorScheme = theme.pastel ? "light" : "dark";

    Object.assign(palette, { accent: theme.accent, text: theme.colors.textColor, mute: theme.colors.textSecondary, card: theme.colors.cardBackground, pastel: theme.pastel });
    snapshot = { prefs, shown };
    listeners.forEach((listener) => listener());
    return { attributes, vars: theme.vars, scheme: root.style.colorScheme };
}

function load() {
    if (loaded || typeof window === "undefined") return;
    loaded = true;
    try {
        prefs = { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") };
    } catch {
        prefs = DEFAULTS;
    }
    apply();
}

export function setTheme(patch: Partial<Prefs>) {
    load();
    // Picking a group also takes over the shape it was designed with.
    const group = patch.group && groupsFor(prefs.unlocked).find((g) => g.name === patch.group);
    prefs = { ...prefs, ...(group && group.defaultStyle ? { style: group.defaultStyle } : {}), ...patch };
    preview = {};
    const css = apply();
    try {
        localStorage.setItem(KEY, JSON.stringify(prefs));
        localStorage.setItem(CSS_KEY, JSON.stringify(css));
    } catch {
        /* private mode: the theme just is not remembered */
    }
}

export function previewTheme(patch: Partial<Prefs> | null) {
    preview = patch ?? {};
    apply();
}

export function subscribeTheme(listener: () => void) {
    listeners.add(listener);
    load();
    return () => void listeners.delete(listener);
}

export function useTheme() {
    return useSyncExternalStore(subscribeTheme, () => snapshot, () => serverSnapshot);
}
