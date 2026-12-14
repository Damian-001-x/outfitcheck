# Contributing

Thanks for poking around. This is a small solo project, but it's tidy on purpose.

## Running locally

```bash
npm install
cp .env.example .env.local   # add GEMINI_API_KEY
npm run dev
```

## Before opening a PR

```bash
npm run check   # typecheck + production build
```

CI runs the same command on every push. If it's green locally, it'll be green there.

## Conventions

- **Commits:** [Conventional Commits](https://www.conventionalcommits.org/) — `feat:`, `fix:`, `docs:`, `chore:`
- **Branches:** `feat/short-description`, `fix/short-description`
- **Types:** no `any` in new code where a real type is possible; the server has one unavoidable catch-all
- **Styling:** Tailwind utilities in components; no new CSS files unless there's a reason

## Reporting a bug

Open an issue with: what you did, what you expected, what happened. A screenshot of the outfit helps for analysis bugs.
