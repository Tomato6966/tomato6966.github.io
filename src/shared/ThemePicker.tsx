"use client";

import { useEffect, useRef, useState } from "react";

import Icon from "./Icons";
import { groupsFor, previewTheme, setTheme, useTheme } from "./theme";

const shapes = [
    ["default", "Classic"],
    ["pill", "Pill"],
    ["sharp", "Sharp"],
] as const;

export default function ThemePicker() {
    const { prefs } = useTheme();
    const [open, setOpen] = useState(false);
    const box = useRef<HTMLDivElement>(null);
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
    const groups = groupsFor(prefs.unlocked);
    const active = groups.find((g) => g.name === prefs.group) ?? groups[1];

    useEffect(() => {
        if (!open) return;
        const close = (e: Event) => {
            if (e instanceof KeyboardEvent ? e.key !== "Escape" : box.current?.contains(e.target as Node)) return;
            setOpen(false);
        };
        window.addEventListener("pointerdown", close);
        window.addEventListener("keydown", close);
        return () => {
            clearTimeout(timer.current);
            previewTheme(null);
            window.removeEventListener("pointerdown", close);
            window.removeEventListener("keydown", close);
        };
    }, [open]);

    // Hovering a theme shows it on the whole page, as in the dashboard.
    const hover = (group: string | null) => {
        clearTimeout(timer.current);
        timer.current = setTimeout(() => previewTheme(group ? { group } : null), group ? 120 : 80);
    };

    const segment = (selected: boolean) => `btn !px-3 !py-1.5 text-xs flex-1 ${selected ? "btn-primary" : "btn-ghost"}`;
    const heading = "mb-2 text-[11px] font-semibold uppercase tracking-widest text-mute";

    return (
        <div ref={box} className="relative">
            <button type="button" className="btn btn-ghost !px-3 !py-2" aria-expanded={open} aria-label="Change theme" onClick={() => setOpen(!open)}>
                <Icon name="palette" style={{ color: "var(--accent)" }} />
                <span className="hidden text-xs lg:inline">{active.displayName}</span>
            </button>
            {open && (
                <div className="card absolute top-12 right-0 z-50 w-72 max-h-[calc(100dvh-6rem)] overflow-y-auto overscroll-contain !bg-card p-3 text-left shadow-2xl max-sm:fixed max-sm:top-20 max-sm:right-3">
                    <p className={heading}>Mode</p>
                    <div className="mb-3 flex gap-2">
                        {(["dark", "pastel"] as const).map((mode) => (
                            <button key={mode} type="button" aria-pressed={prefs.mode === mode} className={segment(prefs.mode === mode)} onClick={() => setTheme({ mode })}>
                                <Icon name={mode === "dark" ? "moon" : "sun"} /> {mode === "dark" ? "Dark" : "Pastel"}
                            </button>
                        ))}
                    </div>
                    <p className={heading}>Style &amp; forms</p>
                    <div className="mb-3 flex gap-2">
                        {shapes.map(([style, label]) => (
                            <button key={style} type="button" aria-pressed={prefs.style === style} className={segment((prefs.style ?? active.defaultStyle ?? "default") === style)} onClick={() => setTheme({ style })}>
                                {label}
                            </button>
                        ))}
                    </div>
                    <label className="mb-3 flex cursor-pointer items-center justify-between text-xs">
                        <span>
                            <span className="block font-semibold">Background animation</span>
                            <span className="text-mute">Particles &amp; interactive glow</span>
                        </span>
                        <input type="checkbox" role="switch" className="switch" checked={prefs.animation} onChange={(e) => setTheme({ animation: e.target.checked })} />
                    </label>
                    <p className={`${heading} border-t border-edge pt-3`}>Themes</p>
                    <ul className="max-h-64 space-y-1 overflow-y-auto pr-1" onPointerLeave={() => hover(null)}>
                        {groups.map((group) => (
                            <li key={group.name}>
                                <button
                                    type="button"
                                    aria-pressed={group.name === prefs.group}
                                    onPointerEnter={(e) => e.pointerType === "mouse" && hover(group.name)}
                                    onClick={() => {
                                        clearTimeout(timer.current);
                                        setTheme({ group: group.name });
                                        setOpen(false);
                                    }}
                                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-(--radius-button) px-3 py-1.5 text-xs font-medium ring-white/30 aria-pressed:ring-1"
                                    style={{ backgroundColor: `color-mix(in srgb, ${group[prefs.mode].primaryButton} 16%, transparent)` }}
                                >
                                    <span className="size-3 rounded-full border border-edge" style={{ background: group.accentColor }} />
                                    {group.displayName}
                                    {group.name === prefs.group && <Icon name="check" className="ml-auto" />}
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}
