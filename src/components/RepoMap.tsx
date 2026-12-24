import { useCallback, useEffect, useRef, useState } from "react";

import { github, ownRepos, type Repo } from "../data/github";
import Icon, { paths, type IconName } from "../shared/Icons";
import { palette } from "../shared/theme";
import { type Draw, motionAllowed, useCanvas } from "../shared/useCanvas";
import Heading from "./Heading";

/* Every repository as a satellite of its language. Private ones are anonymous locks. */

interface Node {
    hub: number;
    icon: IconName;
    size: number;
    ring: number;
    angle: number;
    repo?: Repo;
    private?: { language: string | null; kb: number };
}

const hubs = [
    { id: "js", label: "JavaScript", badge: "JS", wide: [0.23, 0.52], narrow: [0.5, 0.17] },
    { id: "ts", label: "TypeScript", badge: "TS", wide: [0.57, 0.3], narrow: [0.5, 0.45] },
    { id: "other", label: "Other", badge: "{ }", wide: [0.56, 0.78], narrow: [0.27, 0.65] },
    { id: "private", label: "Private", badge: "", wide: [0.82, 0.55], narrow: [0.63, 0.83] },
];

const kinds: [IconName, RegExp][] = [
    ["music", /music|lavalink|erela|radio|song|audio|rythm|deez|lyrics/i],
    ["chart", /financ|portfolio|invest|monte|heatmap|goal|asset/i],
    ["bot", /bot|discord|handler|ticket|modmail/i],
    ["globe", /web|dashboard|page|site|io$/i],
];
const kindOf = (r: Repo) => kinds.find(([, test]) => test.test(`${r.name} ${r.description ?? ""}`))?.[0] ?? "code";

/** Fill rings around a hub: first ring holds 7, each further ring a few more. */
function orbit<T>(items: T[]) {
    const placed: { item: T; ring: number; angle: number }[] = [];
    for (let ring = 0, i = 0; i < items.length; ring++) {
        const capacity = Math.min(7 + ring * 6, items.length - i);
        for (let slot = 0; slot < capacity; slot++, i++) {
            placed.push({ item: items[i], ring, angle: (slot / capacity) * Math.PI * 2 + ring * 0.7 });
        }
    }
    return placed;
}

const nodes: Node[] = [
    ...[0, 1, 2].flatMap((hub) =>
        orbit(ownRepos.filter((r) => (r.language === "JavaScript" ? 0 : r.language === "TypeScript" ? 1 : 2) === hub)).map(
            ({ item, ring, angle }) => ({ hub, ring, angle, repo: item, icon: kindOf(item), size: 6 + Math.sqrt(item.stars) * 0.75 }),
        ),
    ),
    ...orbit(github.privateRepos).map(({ item, ring, angle }) => ({
        hub: 3,
        ring,
        angle,
        private: item,
        icon: "lock" as const,
        size: 6 + Math.log10(item.kb + 1) * 1.3,
    })),
];

const icons = new Map<string, Path2D>();
function glyph(ctx: CanvasRenderingContext2D, name: IconName, x: number, y: number, size: number, color: string) {
    const d = paths[name as keyof typeof paths];
    let path = icons.get(d);
    if (!path) icons.set(d, (path = new Path2D(d)));
    ctx.save();
    ctx.translate(x - size / 2, y - size / 2);
    ctx.scale(size / 24, size / 24);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke(path);
    ctx.restore();
}

const ease = (t: number) => 1 - (1 - Math.min(Math.max(t, 0), 1)) ** 3;

export default function RepoMap() {
    const [filter, setFilter] = useState<number | null>(null);
    const [active, setActive] = useState<Node | null>(null);
    const positions = useRef(new Map<Node, { x: number; y: number; r: number }>());
    // Kept in refs: hovering must not restart the animation.
    const view = useRef<{ filter: number | null; active: Node | null; born: number | null; spin: number; last: number }>({ filter: null, active: null, born: null, spin: 0, last: 0 });
    useEffect(() => {
        view.current.filter = filter;
        view.current.active = active;
    }, [filter, active]);

    const draw = useCallback<Draw>((ctx, width, height, time) => {
        const v = view.current;
        const moving = motionAllowed();
        v.born ??= time;
        // The map holds still while something is selected under the pointer.
        if (!v.active) v.spin += Math.max(0, time - v.last);
        v.last = time;
        const age = moving ? time - v.born : 9;
        const narrow = width < 720;
        const scale = narrow ? Math.min(width / 400, height / 1020) : Math.min(width / 1150, height / 660);
        const centres = hubs.map((h) => {
            const [x, y] = narrow ? h.narrow : h.wide;
            return { x: x * width, y: y * height };
        });
        const tint = (hub: number) => (hub === 3 ? palette.mute : palette.accent);

        // Hubs are linked to each other.
        ctx.strokeStyle = palette.accent;
        ctx.globalAlpha = 0.18;
        ctx.setLineDash([4, 6]);
        ctx.lineDashOffset = -v.spin * 14;
        ctx.beginPath();
        for (const [a, b] of [[0, 1], [1, 3], [3, 2], [2, 0], [1, 2]]) {
            ctx.moveTo(centres[a].x, centres[a].y);
            ctx.lineTo(centres[b].x, centres[b].y);
        }
        ctx.stroke();
        ctx.setLineDash([]);

        nodes.forEach((node, i) => {
            const centre = centres[node.hub];
            const grow = ease(age * 1.1 - node.ring * 0.16);
            const radius = (64 + node.ring * 33) * scale * grow;
            const angle = node.angle + v.spin * (node.ring % 2 ? -0.07 : 0.09) / (1 + node.ring * 0.25);
            const x = centre.x + Math.cos(angle) * radius;
            const y = centre.y + Math.sin(angle) * radius;
            const r = Math.max(3, node.size * scale) * grow;
            positions.current.set(node, { x, y, r });
            const dim = v.filter !== null && v.filter !== node.hub;
            const selected = v.active === node;

            ctx.globalAlpha = dim ? 0.02 : selected ? 0.8 : 0.09;
            ctx.strokeStyle = tint(node.hub);
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(centre.x, centre.y);
            ctx.lineTo(x, y);
            ctx.stroke();

            // Now and then a pulse travels out along a spoke.
            const pulse = (v.spin * 0.45 + i * 0.137) % 4;
            if (moving && pulse < 1 && !dim) {
                ctx.globalAlpha = 1 - pulse;
                ctx.fillStyle = tint(node.hub);
                ctx.beginPath();
                ctx.arc(centre.x + (x - centre.x) * pulse, centre.y + (y - centre.y) * pulse, 1.8, 0, Math.PI * 2);
                ctx.fill();
            }

            ctx.globalAlpha = dim ? 0.12 : 1;
            ctx.beginPath();
            ctx.arc(x, y, r + (selected ? 3 : 0), 0, Math.PI * 2);
            ctx.fillStyle = palette.card;
            ctx.fill();
            ctx.lineWidth = selected ? 2 : 1.4;
            ctx.strokeStyle = tint(node.hub);
            ctx.stroke();
            if (r > 5) glyph(ctx, node.icon, x, y, r * 1.25, tint(node.hub));
        });

        hubs.forEach((hub, i) => {
            const { x, y } = centres[i];
            const dim = v.filter !== null && v.filter !== i;
            const r = 27 * Math.max(scale, 0.75);
            const beat = (v.spin * 0.6 + i * 0.25) % 1;
            ctx.globalAlpha = dim ? 0.15 : (1 - beat) * 0.5;
            ctx.strokeStyle = tint(i);
            ctx.beginPath();
            ctx.arc(x, y, r + beat * 18, 0, Math.PI * 2);
            ctx.stroke();
            ctx.globalAlpha = dim ? 0.2 : 1;
            ctx.fillStyle = tint(i);
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();
            if (hub.badge) {
                ctx.fillStyle = palette.card;
                ctx.font = `800 ${Math.round(r * 0.72)}px Geist, sans-serif`;
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.fillText(hub.badge, x, y + 1);
            } else glyph(ctx, "lock", x, y, r, palette.card);
            ctx.font = "600 12px Geist, sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            const count = nodes.filter((n) => n.hub === i).length;
            const label = `${hub.label} · ${count}`;
            const w = ctx.measureText(label).width + 16;
            ctx.fillStyle = palette.card;
            ctx.fillRect(x - w / 2, y + r + 3, w, 18);
            ctx.fillStyle = palette.text;
            ctx.fillText(label, x, y + r + 12);
        });
        ctx.globalAlpha = 1;
    }, []);

    const canvas = useCanvas(draw);

    const hit = (e: React.PointerEvent<HTMLCanvasElement>) => {
        const box = e.currentTarget.getBoundingClientRect();
        let best: Node | null = null;
        let bestDistance = 10;
        for (const [node, p] of positions.current) {
            if (filter !== null && node.hub !== filter) continue;
            const distance = Math.hypot(p.x - (e.clientX - box.left), p.y - (e.clientY - box.top)) - p.r;
            if (distance < bestDistance) [best, bestDistance] = [node, distance];
        }
        return best;
    };

    const repo = active?.repo;
    const hidden = active?.private;
    const size = hidden ? (hidden.kb >= 1000 ? `${Math.round(hidden.kb / 1000)} MB` : `${hidden.kb} KB`) : "";

    return (
        <section id="map" className="sec">
            <Heading eyebrow="Explore" title="The repository map">
                {ownRepos.length} public and {github.privateRepos.length} private repositories. Hover or tap one. Private
                ones only show language and rough size.
            </Heading>
            <div className="pad mb-4 flex flex-wrap gap-2 pt-8" role="group" aria-label="Filter the map">
                {hubs.map((hub, i) => (
                    <button key={hub.id} type="button" aria-pressed={filter === i} onClick={() => { setFilter(filter === i ? null : i); setActive(null); }} className={`btn !py-1.5 !text-xs ${filter === i ? "btn-primary" : "btn-ghost"}`}>
                        {hub.id === "private" ? <Icon name="lock" /> : <b>{hub.badge}</b>} {hub.label}
                    </button>
                ))}
            </div>
            <div className="pad">
            <div className="card reveal overflow-hidden">
                <canvas
                    ref={canvas}
                    role="img"
                    aria-label="Animated map of repositories by language. The public ones are also searchable with the Search button."
                    className={`block h-[56rem] w-full md:h-[40rem] ${active ? "cursor-pointer" : ""}`}
                    onPointerMove={(e) => e.pointerType === "mouse" && setActive(hit(e))}
                    onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
                    onPointerDown={(e) => setActive(hit(e))}
                    onClick={() => repo && matchMedia("(pointer: fine)").matches && window.open(repo.url, "_blank", "noopener")}
                />
                <div className="flex min-h-20 items-center justify-between gap-4 border-t border-edge px-5 py-4">
                    <div className="flex min-w-0 items-center gap-3">
                        <Icon name={active?.icon ?? "search"} className="shrink-0 text-2xl text-accent" />
                        <div className="min-w-0">
                            <p className="truncate font-bold">
                                {repo ? repo.name : hidden ? "Private repository" : "Pick a node"}
                                {repo && <span className="ml-2 font-mono text-xs font-normal text-mute">★ {repo.stars}</span>}
                            </p>
                            <p className="truncate text-sm text-mute">
                                {repo ? (repo.description ?? "No description.") : hidden ? `${hidden.language ?? "Mixed files"} · about ${size}` : "Icons show what a repository is about."}
                            </p>
                        </div>
                    </div>
                    {repo && (
                        <a href={repo.url} target="_blank" rel="noreferrer" className="btn btn-primary shrink-0">
                            Open <Icon name="out" />
                        </a>
                    )}
                </div>
            </div>
            </div>
        </section>
    );
}
