import Icon, { type IconName } from "./Icons";

export const socials: { label: string; href: string; icon: IconName }[] = [
    { label: "GitHub", href: "https://github.com/Tomato6966", icon: "github" },
    { label: "Discord server", href: "https://discord.mivator.com", icon: "discord" },
    { label: "X / Twitter", href: "https://x.com/MilratoDev", icon: "x" },
    { label: "npm", href: "https://www.npmjs.com/~tomato6966", icon: "npm" },
    { label: "Mivator", href: "https://mivator.com", icon: "globe" },
];

export default function Socials({ labels = false, className = "" }: { labels?: boolean; className?: string }) {
    return (
        <ul className={`flex flex-wrap gap-2 ${className}`}>
            {socials.map((s) => (
                <li key={s.label}>
                    <a href={s.href} target="_blank" rel="noreferrer" aria-label={s.label} title={s.label} className="btn btn-ghost social">
                        <Icon name={s.icon} />
                        {labels && <span>{s.label}</span>}
                    </a>
                </li>
            ))}
        </ul>
    );
}
