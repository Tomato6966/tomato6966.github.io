import { useState } from "react";

import { products, shot, type Product } from "../content";
import Icon from "../shared/Icons";
import { setTheme, useTheme } from "../shared/theme";
import { themeGroups } from "../shared/themes";
import Heading from "./Heading";

/** Decorative: the tracker has no public screenshot, and real portfolio data stays private. */
function TrackerArt() {
    return (
        <svg viewBox="0 0 400 225" className="h-full w-full text-accent" role="img" aria-label="Illustration of a portfolio chart">
            {[60, 110, 160].map((y) => (
                <line key={y} x1="20" x2="380" y1={y} y2={y} stroke="currentColor" strokeOpacity="0.15" strokeDasharray="3 5" />
            ))}
            <path className="draw-line" d="M20 180 60 165 95 172 130 135 165 145 200 108 235 118 270 82 310 92 345 55 380 40" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
            <path className="draw-line" d="M20 182 80 170 140 160 200 146 260 132 320 120 380 104" fill="none" stroke="currentColor" strokeOpacity="0.4" strokeWidth="2" />
            <g transform="translate(78 62)" fill="none" strokeWidth="11" stroke="currentColor">
                <circle r="30" strokeOpacity="0.2" />
                <circle r="30" strokeDasharray="95 189" transform="rotate(-90)" />
                <circle r="30" strokeOpacity="0.55" strokeDasharray="50 189" strokeDashoffset="-98" transform="rotate(-90)" />
            </g>
        </svg>
    );
}

function ProductCard({ product, wide }: { product: Product; wide: boolean }) {
    const [tab, setTab] = useState(0);
    return (
        <article id={product.id} className={`card lift reveal flex flex-col overflow-hidden ${wide ? "lg:col-span-2 lg:grid lg:grid-cols-[1fr_1.5fr]" : ""}`}>
            <div className="flex flex-col p-6 sm:p-7">
                <span className="grid size-11 place-items-center rounded-(--radius-button) bg-ghost text-2xl text-accent">
                    <Icon name={product.icon} />
                </span>
                <h3 className="mt-4 text-2xl font-medium tracking-tight">{product.name}</h3>
                <p className="mt-2 text-mute">{product.blurb}</p>
                <ul className="mt-4 flex flex-wrap gap-1.5">
                    {product.points.map((point) => (
                        <li key={point} className="chip">{point}</li>
                    ))}
                </ul>
                <div className="mt-auto flex flex-wrap items-center gap-3 pt-6">
                    <a href={product.url} target="_blank" rel="noreferrer" className="btn btn-primary">
                        {product.domain} <Icon name="out" />
                    </a>
                    {product.signIn && <span className="text-xs text-mute">Sign in with Discord</span>}
                </div>
            </div>
            <div className="flex flex-col justify-center gap-3 p-3 sm:p-4">
                {product.shots.length > 1 && (
                    <div className="flex flex-wrap gap-1.5" role="group" aria-label={`${product.name} screenshots`}>
                        {product.shots.map(([label], i) => (
                            <button key={label} type="button" aria-pressed={tab === i} onClick={() => setTab(i)} className={`btn min-h-8 !px-3 !py-1 !text-xs ${tab === i ? "btn-primary" : "btn-ghost"}`}>
                                {label}
                            </button>
                        ))}
                    </div>
                )}
                <div className="relative aspect-[3/2] overflow-hidden rounded-(--radius-card) border border-edge bg-bg">
                    {product.shots.map(([label, name], i) => (
                        <a key={name} href={shot(name)} target="_blank" rel="noreferrer" tabIndex={tab === i ? 0 : -1} aria-hidden={tab !== i} className={`absolute inset-0 transition-opacity duration-500 ${tab === i ? "opacity-100" : "pointer-events-none opacity-0"}`}>
                            <img src={shot(name)} alt={`${product.name}: ${label}`} loading="lazy" decoding="async" className="size-full object-cover object-top" />
                        </a>
                    ))}
                    {!product.shots.length && <TrackerArt />}
                </div>
            </div>
        </article>
    );
}

/* Theme group → the dashboard screenshot taken in that theme. */
const taken = ["aqua", "emerald", "hot-pink", "peach", "pink", "red", "silver", "secret-rainbow", "secret-fusion"];

function ThemeShowcase() {
    const { shown } = useTheme();
    const pastel = shown.mode === "pastel";
    const name = pastel ? (shown.group === "coal" ? "coal-pastel" : "default-pastel") : taken.includes(shown.group) ? shown.group : "default";
    return (
        <article className="card reveal mt-5 grid overflow-hidden lg:grid-cols-[1fr_1.5fr]">
            <div className="p-6 sm:p-7">
                <span className="grid size-11 place-items-center rounded-(--radius-button) bg-ghost text-2xl text-accent">
                    <Icon name="palette" />
                </span>
                <h3 className="mt-4 text-2xl font-bold tracking-tight">The dashboard&apos;s themes, on this page</h3>
                <p className="mt-2 text-mute">Pick one and the whole site changes, along with the screenshot.</p>
                <ul className="mt-5 flex flex-wrap gap-2.5">
                    {themeGroups.map((group) => (
                        <li key={group.name}>
                            <button type="button" title={group.displayName} aria-label={`${group.displayName} theme`} aria-pressed={shown.group === group.name} onClick={() => setTheme({ group: group.name })} className="size-8 cursor-pointer rounded-full border-2 border-edge transition-transform hover:scale-125 aria-pressed:scale-110 aria-pressed:border-fg" style={{ background: group.accentColor }} />
                        </li>
                    ))}
                </ul>
                <button type="button" className="btn btn-ghost mt-5" onClick={() => setTheme({ mode: pastel ? "dark" : "pastel" })}>
                    <Icon name={pastel ? "moon" : "sun"} /> {pastel ? "Dark" : "Pastel"} mode
                </button>
            </div>
            <div className="p-3 sm:p-4">
                <img src={shot(`theme-${name}`)} alt={`Mivator dashboard in the ${name} theme`} loading="lazy" decoding="async" className="aspect-[3/2] w-full rounded-(--radius-card) border border-edge object-cover object-top" />
            </div>
        </article>
    );
}

export default function Ecosystem() {
    return (
        <section id="mivator" className="sec">
            <Heading eyebrow="What I'm building" title="The Mivator family">
                One bot, and the tools that grew around it.
            </Heading>
            <div className="pad pt-8">
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                    {/* the music player has its own section above */}
                    {products
                        .filter((product) => product.id !== "music")
                        .map((product, i) => (
                            <ProductCard key={product.id} product={product} wide={i === 0} />
                        ))}
                </div>
                <ThemeShowcase />
            </div>
        </section>
    );
}
