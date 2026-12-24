import { useEffect, useMemo, useRef, useState } from "react";

import { links, products, projects } from "../content";
import { github } from "../data/github";
import Icon, { type IconName } from "../shared/Icons";
import { socials } from "../shared/Socials";

interface Entry {
    label: string;
    hint: string;
    url: string;
    icon: IconName;
    words: string;
}

const entry = (icon: IconName, label: string, hint: string, url: string, extra = ""): Entry => ({
    icon,
    label,
    hint,
    url,
    words: `${label} ${hint} ${extra}`.toLowerCase(),
});

const entries: Entry[] = [
    ...products.map((p) => entry(p.icon, p.name, p.domain, p.url, p.blurb)),
    entry("globe", "About me", "Page", links.portfolio, "story portfolio milrato"),
    ...projects.map((p) => entry(p.icon, p.name, "Live app", p.live, p.blurb)),
    ...github.packages.map((p) => entry("npm", p.name, "npm package", `https://www.npmjs.com/package/${p.name}`, p.description ?? "")),
    ...socials.map((s) => entry(s.icon, s.label, "Social", s.href)),
    ...github.repos.filter((r) => !r.fork).map((r) => entry("code", r.name, `★ ${r.stars}`, r.url, `${r.language ?? ""} ${r.description ?? ""}`)),
];

export default function Palette({ open, onClose }: { open: boolean; onClose: () => void }) {
    const dialog = useRef<HTMLDialogElement>(null);
    const list = useRef<HTMLUListElement>(null);
    const [query, setQuery] = useState("");
    const [cursor, setCursor] = useState(0);

    const results = useMemo(() => {
        const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
        return entries.filter((e) => terms.every((t) => e.words.includes(t))).slice(0, 40);
    }, [query]);

    useEffect(() => {
        const el = dialog.current!;
        if (open && !el.open) {
            setQuery("");
            setCursor(0);
            el.showModal();
        } else if (!open && el.open) el.close();
    }, [open]);

    useEffect(() => {
        list.current?.children[cursor]?.scrollIntoView({ block: "nearest" });
    }, [cursor]);

    const run = (item: Entry) => {
        onClose();
        window.open(item.url, "_blank", "noopener");
    };

    return (
        <dialog
            ref={dialog}
            onClose={onClose}
            onClick={(e) => e.target === e.currentTarget && onClose()}
            aria-label="Search"
            className="card mx-auto mt-[12vh] w-[min(36rem,92vw)] !bg-card p-0 text-fg"
        >
            <div className="flex items-center gap-3 border-b border-edge px-4">
                <Icon name="search" className="text-mute" />
                <input
                    autoFocus
                    value={query}
                    placeholder="Search products, projects, packages…"
                    aria-label="Search products, projects and packages"
                    className="w-full bg-transparent py-4 outline-none focus-visible:outline-none"
                    onChange={(e) => {
                        setQuery(e.target.value);
                        setCursor(0);
                    }}
                    onKeyDown={(e) => {
                        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                            e.preventDefault();
                            const step = e.key === "ArrowDown" ? 1 : -1;
                            setCursor((c) => (c + step + results.length) % Math.max(results.length, 1));
                        }
                        if (e.key === "Enter" && results[cursor]) run(results[cursor]);
                    }}
                />
            </div>
            <ul ref={list} className="max-h-[50vh] overflow-y-auto p-1.5">
                {results.map((item, i) => (
                    <li key={item.url + item.label}>
                        <button
                            type="button"
                            onClick={() => run(item)}
                            onPointerMove={() => setCursor(i)}
                            className={`flex w-full cursor-pointer items-center gap-3 rounded-(--radius-button) px-3 py-2.5 text-left text-sm ${i === cursor ? "btn-primary" : ""}`}
                        >
                            <Icon name={item.icon} className="shrink-0" />
                            <span className="truncate">{item.label}</span>
                            <span className="ml-auto shrink-0 font-mono text-[11px] opacity-60">{item.hint}</span>
                        </button>
                    </li>
                ))}
                {!results.length && <li className="px-4 py-6 text-sm text-mute">Nothing matches “{query}”.</li>}
            </ul>
        </dialog>
    );
}
