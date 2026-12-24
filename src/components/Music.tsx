import { useEffect, useRef, useState } from "react";

import { radioIcons, shot } from "../content";
import Band from "../shared/Band";
import Icon from "../shared/Icons";
import { RadioPanel } from "../shared/Radio";
import { motionAllowed } from "../shared/useCanvas";
import Heading from "./Heading";

const slides = [
    { file: "music-lounge", name: "Lounge", caption: "The lounge: playlists, radio and mixes, with the queue beside them." },
    { file: "music-player", name: "Now playing", caption: "Now playing: a large cover, with the queue or synced lyrics next to it." },
];

/** Each of these can be found in the player itself. */
const features = [
    { title: "Synced lyrics", text: "Line by line, in time with the song." },
    { title: "Filters & equalizer", text: "Nightcore, vaporwave, karaoke, rotation and a 15-band equalizer." },
    { title: "Queue & history", text: "Search, add and reorder, and bring back what played before." },
    { title: "Playlists", text: "Your own, public or private, plus your Spotify library once connected." },
    { title: "Radio & mixes", text: "Radio stations, charts and music mixes to start from." },
    { title: "Autoplay", text: "Keeps queueing songs when the queue runs empty." },
];

/** The screenshots, one at a time, with a caption and a pager. */
function Stage() {
    const [index, setIndex] = useState(0);
    const [playing, setPlaying] = useState(true);
    const stage = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const node = stage.current;
        if (!playing || !node) return;
        let seen = false;
        const observer = new IntersectionObserver(([entry]) => (seen = entry.isIntersecting));
        observer.observe(node);
        const timer = setInterval(() => seen && motionAllowed() && setIndex((i) => (i + 1) % slides.length), 6000);
        return () => {
            clearInterval(timer);
            observer.disconnect();
        };
    }, [playing, index]);

    const go = (step: number) => {
        setPlaying(false);
        setIndex((index + step + slides.length) % slides.length);
    };
    const control = "btn btn-ghost !size-9 !p-0";

    return (
        <div ref={stage}>
            <div className="relative aspect-[14/9] overflow-hidden rounded-(--radius-card) border border-edge bg-card">
                {slides.map((slide, i) => (
                    <a key={slide.file} href={shot(slide.file)} target="_blank" rel="noreferrer" tabIndex={i === index ? 0 : -1} aria-hidden={i !== index} className={`absolute inset-0 transition-opacity duration-700 ${i === index ? "opacity-100" : "pointer-events-none opacity-0"}`}>
                        <img src={shot(slide.file)} alt={`Mivator music player: ${slide.name}`} loading="lazy" decoding="async" className="size-full object-cover object-top" />
                    </a>
                ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
                <p className="text-mute">{slides[index].caption}</p>
                <div className="ml-auto flex items-center gap-2">
                    <button type="button" className={control} onClick={() => setPlaying(!playing)} aria-label={playing ? "Pause the slideshow" : "Play the slideshow"}>
                        <Icon name={playing ? "pause" : "play"} />
                    </button>
                    <span className="min-w-12 text-center font-mono text-xs tabular-nums">
                        {index + 1} of {slides.length}
                    </span>
                    <button type="button" className={control} onClick={() => go(-1)} aria-label="Previous screenshot">
                        <Icon name="left" />
                    </button>
                    <button type="button" className={control} onClick={() => go(1)} aria-label="Next screenshot">
                        <Icon name="right" />
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function Music() {
    return (
        <section id="music" className="sec !pb-0">
            <Heading
                eyebrow="music.mivator.com"
                title="The music player, in your browser"
                action={
                    <span className="flex flex-wrap items-center gap-3">
                        <a href="https://music.mivator.com" target="_blank" rel="noreferrer" className="btn btn-primary">
                            Open the player <Icon name="out" />
                        </a>
                        <span className="text-xs text-mute">Sign in with Discord</span>
                    </span>
                }
            >
                Control what plays in your voice channel from any tab, in sync with the bot. It runs on lavalink-client, the
                library I publish on npm.
            </Heading>
            <div className="border-b border-edge">
                <Band variant="wave" className="h-24 sm:h-32" />
            </div>
            <div className="pad py-8">
                <Stage />
            </div>
            <div id="radio" className="pad border-t border-edge py-8">
                <h3 className="text-2xl font-medium tracking-tight">Or just listen right here</h3>
                <p className="mt-2 mb-5 text-mute">Mivator&apos;s own radio stations, live. They keep playing while you scroll.</p>
                <RadioPanel icons={radioIcons} />
            </div>
            <ol className="cells grid grid-cols-1 !border-b-0 sm:grid-cols-2 lg:grid-cols-3">
                {features.map((f, i) => (
                    <li key={f.title} className="pad py-7">
                        <span className="font-mono text-xs text-accent">{String(i + 1).padStart(2, "0")}</span>
                        <h3 className="mt-6 text-lg font-medium">{f.title}</h3>
                        <p className="mt-2 text-sm text-mute">{f.text}</p>
                    </li>
                ))}
            </ol>
        </section>
    );
}
