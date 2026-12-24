import { useSyncExternalStore } from "react";

/*
 * Mivator's radio, the same stations as on mivator.com. There is one audio element for
 * the whole page, so every control shows the same state. Nothing is requested until
 * someone presses play.
 */
export const stations = [
    { id: "nonstop-pop", port: 8100, name: "NonStop Pop", text: "GTA V's NonStop Pop station" },
    { id: "los-santos-rock", port: 8110, name: "Los Santos Rock", text: "GTA V's Los Santos Rock station" },
    { id: "mivator-picked", port: 8130, name: "Mivator Picked", text: "Songs picked for Mivator" },
    { id: "hits", port: 8120, name: "5 Years All Hits", text: "Hits of the last five years" },
    { id: "phonk", port: 8140, name: "Phonk Only", text: "Phonk, nothing else" },
    { id: "oldies", port: 8150, name: "Oldies Good Vibes", text: "60s to 2000s hip-hop, rock and pop" },
    { id: "christmas", port: 8160, name: "Christmas Hits", text: "Christmas songs of all time" },
];

const STREAM = "https://mivator.com/api/proxy/radio?port=";
const KEY = "chrissy-radio";

export type Status = "off" | "loading" | "playing" | "error";
interface State {
    id: string | null;
    status: Status;
    volume: number;
}

const initial: State = { id: null, status: "off", volume: 0.5 };
let state = initial;
let audio: HTMLAudioElement | null = null;
let loaded = false;
const listeners = new Set<() => void>();

function set(patch: Partial<State>) {
    state = { ...state, ...patch };
    try {
        localStorage.setItem(KEY, JSON.stringify({ id: state.id, volume: state.volume }));
    } catch {
        /* private mode: the station just is not remembered */
    }
    listeners.forEach((listener) => listener());
}

function element() {
    if (audio) return audio;
    audio = new Audio();
    audio.preload = "none";
    audio.addEventListener("playing", () => set({ status: "playing" }));
    audio.addEventListener("waiting", () => state.status !== "off" && set({ status: "loading" }));
    audio.addEventListener("error", () => state.status !== "off" && set({ status: "error" }));
    audio.addEventListener("ended", () => set({ status: "off" }));
    // Paused from outside the page: headset button, another tab taking over, and so on.
    audio.addEventListener("pause", () => audio?.paused && state.status === "playing" && stop());
    return audio;
}

export function stop() {
    set({ status: "off" });
    if (!audio) return;
    audio.pause();
    // Drop the connection: a live stream should resume live, not from the buffer.
    audio.removeAttribute("src");
    audio.load();
}

export function play(id: string) {
    const station = stations.find((s) => s.id === id);
    if (!station) return;
    const player = element();
    player.volume = state.volume;
    set({ id, status: "loading" });
    player.src = STREAM + station.port;
    player.play().catch((error: Error) => {
        // AbortError: another station was picked before this one started.
        if (error.name !== "AbortError") set({ status: "error" });
    });
    if ("mediaSession" in navigator) {
        navigator.mediaSession.metadata = new MediaMetadata({ title: station.name, artist: "Mivator Radio" });
        navigator.mediaSession.setActionHandler("play", () => play(id));
        navigator.mediaSession.setActionHandler("pause", stop);
    }
}

export const isOn = (status: Status) => status === "loading" || status === "playing";

export const toggle = (id: string) => (state.id === id && isOn(state.status) ? stop() : play(id));

export function setVolume(volume: number) {
    if (audio) audio.volume = volume;
    set({ volume });
}

function subscribe(listener: () => void) {
    listeners.add(listener);
    if (!loaded) {
        loaded = true;
        try {
            const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<State>;
            state = { ...state, id: saved.id ?? null, volume: saved.volume ?? state.volume };
        } catch {
            /* nothing saved */
        }
    }
    return () => void listeners.delete(listener);
}

export function useRadio() {
    return useSyncExternalStore(subscribe, () => state, () => initial);
}
