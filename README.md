# tomato6966.github.io

The front door to my work, live at [chrissy.mivator.com](https://chrissy.mivator.com) → [tomato6966.github.io](https://tomato6966.github.io/).
The longer story and the full repository list live in [Tomato6966/portfolio](https://github.com/Tomato6966/portfolio).

- The Mivator products with screenshots, side projects, npm and GitHub numbers
- The Mivator dashboard's theming system: theme groups, dark / pastel, classic / pill / sharp, background animation
- An animated map of every repository; private ones are anonymised (language and size only)
- `⌘K` / `Ctrl K` search

## Develop

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type check + production build into dist/
npm run sync     # refresh the GitHub and npm snapshot in src/data/github.json
PROFILE_TOKEN=$(gh auth token) npm run sync   # also private repositories and contributions
```

## Edit the content

| What | Where |
| --- | --- |
| Products, projects, skills | `src/content.ts` |
| Social links | `src/shared/Socials.tsx` |
| Themes (copied from the dashboard) | `src/shared/themes.ts` |
| Screenshots | `public/shots/*.webp` |

The deploy workflow runs `sync` before every build and once a week. It cannot see private repositories,
so those values stay as committed until you run the second command above.
The `portfolio` repository keeps a copy of `src/shared/` in `shared/`; keep the two in step.

## License

See [LICENSE](LICENSE).
