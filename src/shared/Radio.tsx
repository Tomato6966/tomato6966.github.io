"use client";

import { useEffect, useRef, useState } from "react";

import Icon from "./Icons";
import { isOn, setVolume, stations, stop, toggle, useRadio } from "./radio";

/** `icons` is the folder holding the station covers; the two sites keep them in different places. */
type Props = { icons: string };

const Bars = () => (
    <span className="eq" aria-hidden="true">
        <i />
        <i />
        <i />
    </span>
);

function Volume() {
    const { volume } = useRadio();
    return (
        <label className="flex items-center gap-2 text-mute">
            <Icon name="volume" />
            <span className="sr-only">Volume</span>
            <input type="range" min="0" max="1" step="0.05" value={volume} onChange={(e) => setVolume(Number(e.target.value))} className="h-8 w-full min-w-0 cursor-pointer accent-(--accent)" />
        </label>
    );
}

function Station({ icons, station, className }: Props & { station: (typeof stations)[number]; className: string }) {
    const { id, status } = useRadio();
    const current = id === station.id;
    const on = current && isOn(status);
    const note = current && status === "loading" ? "Connecting…" : current && status === "error" ? "Not reachable right now" : station.text;
    return (
        <button type="button" aria-pressed={on} onClick={() => toggle(station.id)} className={`group flex w-full cursor-pointer items-center gap-3 text-left ${className}`}>
            <img src={`${icons}${station.id}.webp`} alt="" width={40} height={40} loading="lazy" decoding="async" className="size-10 shrink-0 rounded-(--radius-button) object-cover" />
            <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{station.name}</span>
                <span className="block truncate text-xs text-mute">{note}</span>
            </span>
            <span className="grid size-7 shrink-0 place-items-center text-accent">
                {on && status === "playing" ? <Bars /> : <Icon name={on ? "pause" : "play"} className={on ? "" : "opacity-50 group-hover:opacity-100"} />}
            </span>
        </button>
    );
}

/** Every station as a tile, for a page section. */
export function RadioPanel({ icons }: Props) {
    return (
        <div>
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {stations.map((station) => (
                    <li key={station.id} className="card lift">
                        <Station icons={icons} station={station} className="p-3" />
                    </li>
                ))}
                <li className="card flex items-center px-4 py-3">
                    <span className="w-full">
                        <Volume />
                    </span>
                </li>
            </ul>
        </div>
    );
}

/** The navigation button: the radio is reachable from anywhere on the page. */
export function RadioButton({ icons }: Props) {
    const { status } = useRadio();
    const [open, setOpen] = useState(false);
    const box = useRef<HTMLDivElement>(null);
    const on = isOn(status);

    useEffect(() => {
        if (!open) return;
        const close = (e: Event) => {
            if (e instanceof KeyboardEvent ? e.key !== "Escape" : box.current?.contains(e.target as Node)) return;
            setOpen(false);
        };
        window.addEventListener("pointerdown", close);
        window.addEventListener("keydown", close);
        return () => {
            window.removeEventListener("pointerdown", close);
            window.removeEventListener("keydown", close);
        };
    }, [open]);

    return (
        <div ref={box} className="relative">
            <button type="button" className="btn btn-ghost !px-3 !py-2" aria-expanded={open} aria-label={on ? "Radio, playing" : "Radio"} onClick={() => setOpen(!open)}>
                {status === "playing" ? <Bars /> : <Icon name="radio" />}
            </button>
            {open && (
                <div className="card absolute top-12 right-0 z-50 w-72 max-h-[calc(100dvh-6rem)] overflow-y-auto overscroll-contain !bg-card p-2 text-left shadow-2xl max-sm:fixed max-sm:top-16 max-sm:right-0">
                    <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-widest text-mute">Mivator radio</p>
                    <ul className="max-h-[55vh] overflow-y-auto">
                        {stations.map((station) => (
                            <li key={station.id}>
                                <Station icons={icons} station={station} className="rounded-(--radius-button) p-1.5 hover:bg-ghost" />
                            </li>
                        ))}
                    </ul>
                    <div className="mt-1 flex items-center gap-3 border-t border-edge px-2 pt-2">
                        <span className="min-w-0 flex-1">
                            <Volume />
                        </span>
                        <button type="button" className="btn btn-ghost !px-3 !py-1 !text-xs" onClick={stop} disabled={!on}>
                            Stop
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
