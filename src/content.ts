import type { IconName } from "./shared/Icons";

export const links = {
    github: "https://github.com/Tomato6966",
    portfolio: "https://tomato6966.github.io/portfolio/",
    source: "https://github.com/Tomato6966/tomato6966.github.io",
};

export const shot = (name: string) => `${import.meta.env.BASE_URL}shots/${name}.webp`;
export const radioIcons = `${import.meta.env.BASE_URL}radio/`;

export interface Product {
    id: string;
    name: string;
    icon: IconName;
    url: string;
    domain: string;
    blurb: string;
    points: string[];
    /** [tab label, file in public/shots] */
    shots: [string, string][];
    signIn?: boolean;
}

/** The Mivator family. */
export const products: Product[] = [
    {
        id: "bot",
        name: "Mivator Bot & Dashboard",
        icon: "bot",
        url: "https://mivator.com",
        domain: "mivator.com",
        blurb: "A free multipurpose Discord bot, managed through a real-time web dashboard.",
        points: ["Anti-nuke & security", "Tickets", "Welcome images", "Temporary voice hubs", "Leaderboards"],
        shots: [
            ["Overview", "mivator-overview"],
            ["Security", "mivator-antinuke"],
            ["Welcome", "mivator-welcome"],
            ["Tickets", "mivator-tickets"],
        ],
    },
    {
        id: "music",
        name: "Mivator Music",
        icon: "music",
        url: "https://music.mivator.com",
        domain: "music.mivator.com",
        blurb: "The bot's live music player in your browser, in sync with your voice channel.",
        points: ["Synced lyrics", "Filters & equalizer", "Playlists", "Queue control"],
        shots: [
            ["Lounge", "music-lounge"],
            ["Now playing", "music-player"],
        ],
        signIn: true,
    },
    {
        id: "finance",
        name: "Mivator Finance",
        icon: "chart",
        url: "https://finance.mivator.com",
        domain: "finance.mivator.com",
        blurb: "Market research in one place: stocks, funds, calendars and calculators.",
        points: ["Stock research", "Comparisons", "Earnings & economic calendar", "Simulations", "Terminal"],
        shots: [
            ["Stock research", "finance-stock"],
            ["Simulations", "finance-sim"],
        ],
        signIn: true,
    },
    {
        id: "tracker",
        name: "Portfolio Tracker",
        icon: "wallet",
        url: "https://parqet.mivator.com",
        domain: "parqet.mivator.com",
        blurb: "Portfolio intelligence with allocation analytics and benchmark insights.",
        points: ["Allocation", "Benchmarks", "Broker file & CSV import"],
        // No screenshot yet: real portfolio data does not belong on a public page.
        shots: [],
        signIn: true,
    },
];

export interface Project {
    name: string;
    icon: IconName;
    blurb: string;
    live: string;
    repo: string;
    shot: string;
}

export const projects: Project[] = [
    {
        name: "Lavalink Client",
        icon: "music",
        blurb: "An easy, flexible lavalink v4 client, for beginners and proficients.",
        live: "https://tomato6966.github.io/lavalink-client/",
        repo: "lavalink-client",
        shot: "lavalink-1",
    },
    {
        name: "Investment Simulator",
        icon: "chart",
        blurb: "Backtest and project portfolios with real market data.",
        live: "https://tomato6966.github.io/investment-portfolio-simulator/",
        repo: "investment-portfolio-simulator",
        shot: "sim-2",
    },
    {
        name: "FinanzWissen",
        icon: "globe",
        blurb: "A Finanzfluss community project that teaches personal finance (German).",
        live: "https://tomato6966.github.io/finanzwissen/",
        repo: "finanzwissen",
        shot: "finanz-3",
    },
    {
        name: "Portfolio Performance Enhanced",
        icon: "wallet",
        blurb: "Deep analytics for Portfolio Performance CSV exports, with your data staying private.",
        live: "https://portfolio-performance-enhanced.netlify.app/",
        repo: "portfolio-performance-enhanced",
        shot: "ppe-1",
    },
    {
        name: "Financial Goals",
        icon: "spark",
        blurb: "Plan and visualise money goals, with a compound interest calculator.",
        live: "https://tomato6966.github.io/financial-goals-visualiser/",
        repo: "financial-goals-visualiser",
        shot: "goals-1",
    },
    {
        name: "Deposit Heatmap",
        icon: "box",
        blurb: "Your Portfolio Performance deposits as a heatmap.",
        live: "https://tomato6966.github.io/portfolio-einzahlungs-heatmap/",
        repo: "portfolio-einzahlungs-heatmap",
        shot: "heatmap-2",
    },
];

export const skills: { icon: IconName; title: string; text: string }[] = [
    { icon: "code", title: "Fullstack web", text: "Node or Bun, Next.js or Remix, TypeScript, Prisma or Drizzle." },
    { icon: "cloud", title: "Cloud & Kubernetes", text: "Running the infrastructure the software lives on." },
    { icon: "spark", title: "LLM integration", text: "Generative AI inside real applications, where it earns its place." },
    { icon: "bot", title: "Discord bots", text: "Since 2017, from single features to bots with real traffic." },
];
