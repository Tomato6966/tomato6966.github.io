import snapshot from "./github.json";

export interface Repo {
    name: string;
    stars: number;
    forks: number;
    language: string | null;
    description: string | null;
    url: string;
    pushedAt: string;
    fork: boolean;
    archived: boolean;
}

export interface Package {
    name: string;
    description: string | null;
    version: string;
    monthly: number;
    total: number;
}

export const github = snapshot as unknown as {
    syncedAt: string;
    followers: number;
    repos: Repo[];
    packages: Package[];
    /** Anonymised on purpose: language and rounded size only. */
    privateRepos: { language: string | null; kb: number }[];
    contributions: { total: number; weeks: number[][] } | null;
};

export const npm = {
    total: github.packages.reduce((sum, p) => sum + p.total, 0),
    monthly: github.packages.reduce((sum, p) => sum + p.monthly, 0),
};

/** Repositories that are not forks. */
export const ownRepos = github.repos.filter((r) => !r.fork);

export const totalStars = ownRepos.reduce((sum, r) => sum + r.stars, 0);

const byName = new Map(github.repos.map((r) => [r.name.toLowerCase(), r]));

export const repo = (name: string) => byName.get(name.toLowerCase());

export const compact = (n: number) =>
    new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n);
