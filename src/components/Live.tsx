/* A numbered index of what can be opened today, each with its own line drawing. */
import { compact, github, npm } from "../data/github";
import Icon from "../shared/Icons";
import Heading from "./Heading";

const bars = [22, 46, 30, 62, 40, 54, 26];
const candles = [
    [18, 58, 20],
    [34, 46, 24],
    [50, 52, 16],
    [66, 36, 28],
    [82, 42, 18],
    [98, 24, 30],
    [114, 30, 20],
    [130, 14, 28],
];

/** Small technical drawings in the theme's accent; they move on their own. */
const art = {
    bot: (
        <>
            <rect x="24" y="14" width="112" height="72" rx="6" />
            <path d="M24 30h112M32 22h2M40 22h2M48 22h2" />
            {[42, 58, 74].map((y, i) => (
                <g key={y}>
                    <path d={`M36 ${y}h48`} />
                    <rect x="102" y={y - 5} width="22" height="10" rx="5" />
                    <circle className="art-switch" style={{ animationDelay: `${i * -1.3}s` }} cx="107" cy={y} r="3" fill="currentColor" />
                </g>
            ))}
        </>
    ),
    music: (
        <>
            <circle cx="48" cy="50" r="34" />
            <circle cx="48" cy="50" r="24" strokeDasharray="2 5" className="art-turn" />
            <circle cx="48" cy="50" r="9" />
            {bars.map((h, i) => (
                <rect key={i} className="art-bar" style={{ animationDelay: `${i * -0.4}s` }} x={92 + i * 8} y={84 - h} width="4" height={h} fill="currentColor" fillOpacity="0.35" />
            ))}
        </>
    ),
    finance: (
        <>
            <path d="M12 24h136M12 48h136M12 72h136" strokeDasharray="2 4" strokeOpacity="0.5" />
            {candles.map(([x, y, h]) => (
                <g key={x}>
                    <path d={`M${x + 3} ${y - 8}v${h + 16}`} />
                    <rect x={x} y={y} width="6" height={h} fill="currentColor" fillOpacity="0.35" />
                </g>
            ))}
            <path className="draw-line" d="M14 76C40 62 56 66 76 52s40-14 68-36" />
        </>
    ),
    tracker: (
        <>
            {Array.from({ length: 25 }, (_, i) => {
                const a = Math.PI * (1 + i / 24);
                const r = i % 6 === 0 ? 34 : 39;
                return <path key={i} d={`M${80 + Math.cos(a) * r} ${70 + Math.sin(a) * r}L${80 + Math.cos(a) * 46} ${70 + Math.sin(a) * 46}`} />;
            })}
            <circle cx="80" cy="70" r="26" strokeOpacity="0.3" />
            <circle cx="80" cy="70" r="26" strokeWidth="6" strokeDasharray="60 164" transform="rotate(180 80 70)" />
            <path className="art-needle" d="M80 70V34" />
            <circle cx="80" cy="70" r="4" fill="currentColor" />
        </>
    ),
    library: (
        <>
            {[
                [26, 22],
                [26, 50],
                [26, 78],
                [134, 30],
                [134, 70],
            ].map(([x, y]) => (
                <g key={`${x}-${y}`}>
                    <path className="art-flow" d={`M80 50C${(80 + x) / 2} 50 ${(80 + x) / 2} ${y} ${x} ${y}`} strokeDasharray="4 4" />
                    <circle cx={x} cy={y} r="6" />
                </g>
            ))}
            <path d="M80 34l14 8v16l-14 8-14-8V42zM66 42l14 8 14-8M80 50v16" />
        </>
    ),
    source: (
        <>
            <path d="M16 62h128M38 62c10 0 10-30 22-30h30c12 0 12 30 22 30M70 62c10 0 10 22 22 22h24" />
            {[
                [22, 62],
                [38, 62],
                [68, 32],
                [86, 32],
                [112, 62],
                [138, 62],
                [96, 84],
                [116, 84],
            ].map(([x, y], i) => (
                <circle key={`${x}-${y}`} className="art-commit" style={{ animationDelay: `${i * -0.45}s` }} cx={x} cy={y} r="4" fill="var(--background)" />
            ))}
        </>
    ),
};

export default function Live() {
    const items: { name: string; where: string; href: string; art: keyof typeof art }[] = [
        { name: "Bot & dashboard", where: "mivator.com", href: "#bot", art: "bot" },
        { name: "Music player", where: "music.mivator.com", href: "#music", art: "music" },
        { name: "Finance", where: "finance.mivator.com", href: "#finance", art: "finance" },
        { name: "Portfolio tracker", where: "parqet.mivator.com", href: "#tracker", art: "tracker" },
        { name: "lavalink-client", where: `${compact(npm.total)} npm downloads across my packages`, href: "#numbers", art: "library" },
        { name: "Open source", where: `${github.repos.filter((r) => !r.fork).length} public repositories`, href: "#map", art: "source" },
    ];

    return (
        <section id="live" className="sec !pb-0">
            <Heading eyebrow="Live now" title="What's running?">
                The bot, the tools that grew around it, and the code other people build on.
            </Heading>
            <ul className="cells grid grid-cols-1 !border-0 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((item, i) => (
                    <li key={item.name} className="flex">
                        <a href={item.href} className="cell-link pad group flex w-full flex-col py-6">
                            <span className="font-mono text-xs text-mute">{String(i + 1).padStart(2, "0")}</span>
                            <svg viewBox="0 0 160 100" className="mx-auto my-4 h-28 w-full text-accent" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
                                {art[item.art]}
                            </svg>
                            <span className="flex items-end justify-between gap-3">
                                <span>
                                    <span className="block text-lg font-medium">{item.name}</span>
                                    <span className="block text-xs text-mute">{item.where}</span>
                                </span>
                                <Icon name="down" className="shrink-0 transition-transform group-hover:translate-y-1" />
                            </span>
                        </a>
                    </li>
                ))}
            </ul>
        </section>
    );
}
