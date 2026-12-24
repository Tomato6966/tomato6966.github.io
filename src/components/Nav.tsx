import Icon from "../shared/Icons";
import { RadioButton } from "../shared/Radio";
import { useTheme } from "../shared/theme";
import ThemePicker from "../shared/ThemePicker";
import { links, radioIcons, shot } from "../content";

const logos: Record<string, string> = { pink: "pink", "hot-pink": "pink", aqua: "blue", silver: "blue", emerald: "green", platinum: "green", gold: "yellow" };

export default function Nav({ onSearch }: { onSearch: () => void }) {
    const { shown } = useTheme();
    return (
        <header className="sticky top-3 z-40">
            <nav className="card wrap flex items-center justify-between gap-2 px-3 py-2">
                <a href="#top" className="flex items-center gap-2.5 font-bold">
                    <img src={shot(`logo-${logos[shown.group] ?? "discord"}`)} alt="" width={28} height={28} />
                    <span className="max-[380px]:hidden">Chrissy</span>
                </a>
                <div className="hidden gap-1 text-sm text-mute lg:flex">
                    {[
                        ["Music", "#music"],
                        ["Mivator", "#mivator"],
                        ["Projects", "#projects"],
                        ["Numbers", "#numbers"],
                        ["Map", "#map"],
                    ].map(([label, href]) => (
                        <a key={href} href={href} className="rounded-(--radius-button) px-3 py-1.5 hover:bg-ghost hover:text-fg">
                            {label}
                        </a>
                    ))}
                    <a href={links.portfolio} className="rounded-(--radius-button) px-3 py-1.5 hover:bg-ghost hover:text-fg">
                        About
                    </a>
                </div>
                <div className="flex items-center gap-1.5">
                    <button type="button" onClick={onSearch} className="btn btn-ghost !px-3 !py-2" aria-label="Search">
                        <Icon name="search" />
                        <kbd className="hidden font-mono text-[11px] text-mute lg:inline">⌘K</kbd>
                    </button>
                    <RadioButton icons={radioIcons} />
                    <ThemePicker />
                    <a className="btn btn-ghost !px-3 !py-2" href={links.github} aria-label="GitHub profile">
                        <Icon name="github" />
                    </a>
                </div>
            </nav>
        </header>
    );
}
