import { useRef, useState, type CSSProperties } from "react";

import { links, products, shot } from "../content";
import { compact, github, npm, totalStars } from "../data/github";
import Icon, { type IconName } from "../shared/Icons";
import Socials from "../shared/Socials";
import { setTheme, useTheme } from "../shared/theme";

interface Satellite {
    label: string;
    icon: IconName;
    href: string;
}

const inner: Satellite[] = products.slice(0, 2).map((p) => ({ label: p.name, icon: p.icon, href: `#${p.id}` }));
const outer: Satellite[] = [
    ...products.slice(2).map((p) => ({ label: p.name, icon: p.icon, href: `#${p.id}` })),
    { label: "Open source", icon: "code", href: "#map" },
    { label: "npm packages", icon: "box", href: "#numbers" },
    { label: "Web projects", icon: "globe", href: "#projects" },
];

/** inset is the fraction of the square the ring sits in from each edge. */
function Orbit({ items, inset, duration, reverse = false }: { items: Satellite[]; inset: number; duration: string; reverse?: boolean }) {
    return (
        <div
            className="orbit"
            style={{ "--inset": `${inset * 100}%`, "--duration": duration, "--direction": reverse ? "reverse" : "normal", "--counter": reverse ? "normal" : "reverse", "--radius": `calc(var(--size) * ${0.5 - inset})` } as CSSProperties}
        >
            {items.map((item, i) => (
                <div key={item.label} style={{ "--angle": `${(360 / items.length) * i}deg` } as CSSProperties}>
                    <a href={item.href} title={item.label} aria-label={item.label} className="card grid size-12 place-items-center !rounded-full !bg-card text-xl text-accent hover:!border-accent sm:size-14 sm:text-2xl">
                        <Icon name={item.icon} />
                    </a>
                </div>
            ))}
        </div>
    );
}

/** Five quick clicks on the avatar unlock the dashboard's secret themes. */
function Avatar() {
    const { prefs } = useTheme();
    const clicks = useRef<number[]>([]);
    const [unlocked, setUnlocked] = useState(false);

    const click = () => {
        const now = Date.now();
        clicks.current = [...clicks.current.filter((t) => now - t < 2500), now];
        if (clicks.current.length >= 5 && !prefs.unlocked) {
            setTheme({ unlocked: true, group: "secret-fusion" });
            setUnlocked(true);
        }
    };

    return (
        <>
            <button type="button" onClick={click} aria-label="Avatar" className="absolute inset-[34%] cursor-pointer overflow-hidden rounded-full border-2 border-accent shadow-[0_0_36px_-16px_var(--accent)]">
                <img src={shot("chrissy")} alt="Illustrated avatar of Chrissy" className="size-full object-cover object-[55%_30%]" />
            </button>
            {unlocked && (
                <p role="status" className="card absolute inset-x-0 bottom-0 mx-auto w-fit px-4 py-2 text-xs">
                    Secret themes unlocked. Look in the theme menu.
                </p>
            )}
        </>
    );
}

export default function Hero() {
    const stats = [
        [compact(npm.total), "npm downloads"],
        [compact(totalStars), "GitHub stars"],
        [String(github.repos.filter((r) => !r.fork).length + github.privateRepos.length), "repositories"],
        [compact(github.contributions?.total ?? 0), "contributions / year"],
        [compact(github.followers), "followers"],
    ];

    return (
        <section id="top" className="sec !pb-0">
            <div className="pad grid grid-cols-1 items-center gap-10 overflow-x-clip py-12 sm:py-16 lg:grid-cols-[1.15fr_1fr]">
                <div>
                    <p className="chip">
                        <span className="size-2 animate-pulse rounded-full bg-accent" /> Tomato6966 · Chrissy8283 · Vienna, Austria
                    </p>
                    <h1 className="mt-5 text-5xl leading-[1.02] font-medium tracking-[-0.045em] sm:text-7xl">
                        Hi, I&apos;m Chrissy.
                        <br />I build <span className="gradient-text">bots, music &amp; money tools</span>.
                    </h1>
                    <p className="mt-5 max-w-xl text-lg text-mute">
                        Fullstack developer behind Mivator and its live player at{" "}
                        <a href="https://music.mivator.com" className="text-fg underline decoration-accent underline-offset-4">
                            music.mivator.com
                        </a>
                        , lavalink-client and a pile of open source that other people build on.
                    </p>
                    <div className="mt-7 flex flex-wrap gap-3">
                        <a href="#live" className="btn btn-primary">
                            See what&apos;s live <Icon name="down" />
                        </a>
                        <a href="#music" className="btn btn-ghost">
                            <Icon name="music" /> Music player
                        </a>
                        <a href={links.portfolio} className="btn btn-ghost">
                            My story
                        </a>
                    </div>
                    <Socials className="mt-5" />
                </div>
                <div className="orbits relative mx-auto aspect-square w-(--size) [--size:min(30rem,100vw-4rem)]">
                    <Orbit items={inner} inset={0.2} duration="30s" />
                    <Orbit items={outer} inset={0.06} duration="55s" reverse />
                    <Avatar />
                </div>
            </div>
            <dl className="cells flex flex-wrap !border-b-0">
                {stats.map(([value, label]) => (
                    <div key={label} className="flex grow basis-2/5 flex-col-reverse items-center px-4 py-5 text-center sm:basis-1/4 lg:basis-0">
                        <dt className="text-xs text-mute">{label}</dt>
                        <dd className="text-3xl font-medium tracking-tight tabular-nums">{value}</dd>
                    </div>
                ))}
            </dl>
        </section>
    );
}
