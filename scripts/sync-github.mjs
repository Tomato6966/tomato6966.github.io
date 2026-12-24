// Writes a snapshot of public GitHub + npm numbers to src/data/github.json.
// Runs in CI before the build (and locally via `npm run sync`), so visitors never
// hit an API rate limit. Anything that fails keeps the committed value.
//
// Private repositories and the contribution calendar need a personal token:
//     PROFILE_TOKEN=$(gh auth token) npm run sync
// Only language and a rounded size are stored for private repositories, never names
// or descriptions, because this file and the website are public.
import { readFile, writeFile } from "node:fs/promises";

const USER = "Tomato6966";
const ORG = "Mivator";
const OUT = new URL("../src/data/github.json", import.meta.url);

const previous = await readFile(OUT, "utf-8").then(JSON.parse).catch(() => ({}));
const token = process.env.PROFILE_TOKEN || process.env.GITHUB_TOKEN;
const headers = { Accept: "application/vnd.github+json", "User-Agent": "portfolio-sync" };
if (token) headers.Authorization = `Bearer ${token}`;

async function json(url, init, tries = 4) {
    const res = await fetch(url, init);
    if (res.status === 429 && tries > 1) {
        await new Promise((r) => setTimeout(r, 4000));
        return json(url, init, tries - 1);
    }
    if (!res.ok) throw new Error(`${res.status} ${url}`);
    return res.json();
}

async function pages(url) {
    const all = [];
    for (let page = 1; page <= 20; page++) {
        const batch = await json(`${url}${url.includes("?") ? "&" : "?"}per_page=100&page=${page}`, { headers });
        all.push(...batch);
        if (batch.length < 100) break;
    }
    return all;
}

async function keep(label, fallback, load) {
    try {
        return await load();
    } catch (error) {
        console.warn(`${label}: kept the committed value (${error.message})`);
        return fallback;
    }
}

/** All-time downloads: npm serves at most 18 months per request. */
async function allTime(name) {
    let total = 0;
    const end = new Date();
    for (let from = new Date("2016-01-01"); from <= end; ) {
        const to = new Date(from);
        to.setUTCMonth(to.getUTCMonth() + 17);
        const day = (d) => d.toISOString().slice(0, 10);
        const range = await json(`https://api.npmjs.org/downloads/range/${day(from)}:${day(to > end ? end : to)}/${name}`);
        total += range.downloads.reduce((sum, d) => sum + d.downloads, 0);
        from = new Date(to.getTime() + 86_400_000);
    }
    return total;
}

const user = await keep("profile", null, () => json(`https://api.github.com/users/${USER}`, { headers }));

const repos = await keep("repositories", previous.repos ?? [], async () =>
    (await pages(`https://api.github.com/users/${USER}/repos?type=owner`))
        .filter((r) => !r.private)
        .map((r) => ({
            name: r.name,
            stars: r.stargazers_count,
            forks: r.forks_count,
            language: r.language,
            description: r.description?.trim() || null,
            url: r.html_url,
            pushedAt: r.pushed_at.slice(0, 10),
            fork: r.fork,
            archived: r.archived,
        }))
        .sort((a, b) => b.stars - a.stars || a.name.localeCompare(b.name)),
);

const packages = await keep("npm", previous.packages ?? [], async () => {
    const found = await json(`https://registry.npmjs.org/-/v1/search?text=maintainer:${USER.toLowerCase()}&size=100`);
    const list = [];
    for (const { package: p } of found.objects) {
        const month = await json(`https://api.npmjs.org/downloads/point/last-month/${p.name}`);
        list.push({ name: p.name, description: p.description ?? null, version: p.version, monthly: month.downloads, total: await allTime(p.name) });
    }
    return list.sort((a, b) => b.total - a.total);
});

let { privateRepos = [], contributions = null } = previous;
if (process.env.PROFILE_TOKEN) {
    privateRepos = await keep("private repositories", privateRepos, async () => {
        const mine = await pages("https://api.github.com/user/repos?visibility=private&affiliation=owner");
        const org = await pages(`https://api.github.com/orgs/${ORG}/repos?type=private`);
        const round = (kb) => Number(kb.toPrecision(1));
        return [...mine, ...org]
            .filter((r) => r.private && !r.fork && r.size > 0)
            .map((r) => ({ language: r.language, kb: round(r.size) }))
            .sort((a, b) => b.kb - a.kb);
    });
    contributions = await keep("contributions", contributions, async () => {
        const query = `{ user(login:"${USER}") { contributionsCollection { contributionCalendar {
            totalContributions weeks { contributionDays { contributionCount } } } } } }`;
        const res = await json("https://api.github.com/graphql", { method: "POST", headers, body: JSON.stringify({ query }) });
        const calendar = res.data.user.contributionsCollection.contributionCalendar;
        return { total: calendar.totalContributions, weeks: calendar.weeks.map((w) => w.contributionDays.map((d) => d.contributionCount)) };
    });
}

const data = {
    syncedAt: new Date().toISOString().slice(0, 10),
    followers: user?.followers ?? previous.followers ?? 0,
    repos,
    packages,
    privateRepos,
    contributions,
};
await writeFile(OUT, JSON.stringify(data) + "\n");
console.log(`${repos.length} public, ${privateRepos.length} private repositories, ${packages.length} npm packages`);
