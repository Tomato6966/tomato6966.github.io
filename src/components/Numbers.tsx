import { compact, github, npm, ownRepos } from "../data/github";
import Icon from "../shared/Icons";
import Heading from "./Heading";

const full = (n: number) => new Intl.NumberFormat("en").format(n);

function Contributions() {
    const data = github.contributions;
    if (!data) return null;
    const max = Math.max(...data.weeks.flat(), 1);
    return (
        <div className="card reveal p-6 lg:col-span-2">
            <h3 className="font-bold">
                {full(data.total)} contributions <span className="font-normal text-mute">in the last year, private work included</span>
            </h3>
            {/* on narrow screens, start at the newest weeks */}
            <div className="mt-4 overflow-x-auto" ref={(el) => void (el && (el.scrollLeft = el.scrollWidth))}>
                <div className="flex min-w-[36rem] gap-[3px]" role="img" aria-label={`Heatmap of ${data.total} contributions over the last year`}>
                    {data.weeks.map((week, w) => (
                        <div key={w} className="flex flex-1 flex-col gap-[3px]">
                            {week.map((count, d) => (
                                <span
                                    key={d}
                                    className="aspect-square rounded-[2px]"
                                    style={{ background: count ? `color-mix(in srgb, var(--accent) ${Math.round(25 + 75 * Math.sqrt(count / max))}%, transparent)` : "var(--ghost-button)" }}
                                />
                            ))}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

function Languages() {
    const counts = new Map<string, number>();
    for (const r of [...ownRepos, ...github.privateRepos]) {
        if (r.language) counts.set(r.language, (counts.get(r.language) ?? 0) + 1);
    }
    const sorted = [...counts].sort((a, b) => b[1] - a[1]);
    const total = sorted.reduce((sum, [, n]) => sum + n, 0);
    const top = sorted.slice(0, 5);
    const rest = total - top.reduce((sum, [, n]) => sum + n, 0);
    const rows: [string, number][] = [...top, ["Other", rest]];
    return (
        <div className="card reveal p-6">
            <h3 className="font-bold">
                Languages <span className="font-normal text-mute">across public and private repositories</span>
            </h3>
            <ul className="mt-4 space-y-3">
                {rows.map(([name, n]) => (
                    <li key={name} className="text-sm">
                        <span className="flex justify-between">
                            <span>{name}</span>
                            <span className="text-mute tabular-nums">{Math.round((n / total) * 100)}%</span>
                        </span>
                        <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-ghost">
                            <span className="block h-full rounded-full bg-accent" style={{ width: `${(n / total) * 100}%` }} />
                        </span>
                    </li>
                ))}
            </ul>
        </div>
    );
}

export default function Numbers() {
    const biggest = Math.sqrt(github.packages[0]?.total || 1);
    const forks = ownRepos.reduce((sum, r) => sum + r.forks, 0);
    return (
        <section id="numbers" className="sec">
            <Heading eyebrow="By the numbers" title="Used out there">
                Pulled from GitHub and npm on {github.syncedAt}.
            </Heading>
            <div className="pad grid grid-cols-1 gap-5 pt-8 lg:grid-cols-2">
                <div className="card reveal p-6">
                    <p className="flex items-center gap-2 text-sm text-mute">
                        <Icon name="npm" className="text-accent" /> All my npm packages together
                    </p>
                    <p className="gradient-text mt-2 w-fit text-6xl font-extrabold tracking-tight tabular-nums">{full(npm.total)}</p>
                    <p className="text-mute">
                        downloads all time · {full(npm.monthly)} in the last month · {full(forks)} forks of my repositories
                    </p>
                    <ul className="mt-5 space-y-2.5">
                        {github.packages.map((p) => (
                            <li key={p.name}>
                                <a href={`https://www.npmjs.com/package/${p.name}`} target="_blank" rel="noreferrer" title={p.description ?? p.name} className="group block text-sm">
                                    <span className="flex justify-between gap-3">
                                        <span className="truncate font-mono text-xs group-hover:text-accent">{p.name}</span>
                                        <span className="shrink-0 text-mute tabular-nums">{compact(p.total)}</span>
                                    </span>
                                    <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-ghost">
                                        {/* square root, so the small packages stay visible next to the big one */}
                                        <span className="block h-full rounded-full bg-accent" style={{ width: `${Math.max(3, (Math.sqrt(p.total) / biggest) * 100)}%` }} />
                                    </span>
                                </a>
                            </li>
                        ))}
                    </ul>
                </div>
                <Languages />
                <Contributions />
            </div>
        </section>
    );
}
