# Deployment plan

How to put perihelion-ds online for people to browse. Nothing is deployed yet, and the repo has no host config (no `vercel.json`, Netlify file or similar).

## What builds what

| Command                | Output              | What it is                                                         |
| ---------------------- | ------------------- | ------------------------------------------------------------------ |
| `pnpm build`           | `dist/`             | The npm package: `perihelion-ds.js`, `styles.css` and type files   |
| `pnpm build-storybook` | `storybook-static/` | Storybook as a static site: every component, its docs, the gallery |
| `pnpm dev`             | (nothing)           | The playground page (`index.html`, `src/App.tsx`), local only      |

`pnpm build` runs Vite in library mode, which builds from `src/index.ts` and skips `index.html`. So `dist/` has no web page in it, and deploying it would show nothing. The playground has no production build at all.

## Plan

### 1. Deploy Storybook as the public site

Storybook is the usual public face of a design system: it already shows every component, with docs, controls and the theme and brand toolbar.

The host should run:

```bash
pnpm install
pnpm tokens            # the generated token CSS is gitignored
pnpm build-storybook
```

and serve `storybook-static/` as a static site. Any static host works.

Checked on 2026-12-22: `pnpm build-storybook` succeeds, and the built site renders when served, with no page errors.

Things to tidy up when doing this:

- **Stray type files:** the types plugin in `vite.config.ts` also runs during the Storybook build, so `storybook-static/` gets 37 `.d.ts` files (`index.d.ts`, `components/`, `util/`). They're harmless but don't belong on the site. Turn the plugin off when Storybook is building, for example by checking the mode or an environment variable in `vite.config.ts`.
- **Run order:** check that `pnpm tokens` runs before the Storybook build on the host, or make `build-storybook` run it, as `build` does.
- **CI:** consider adding `pnpm build-storybook` to CI so a broken Storybook build fails a pull request before it reaches the site.

### 2. Decide about the playground

The playground is useful for trying components together outside Storybook, but it may not need to be public. If it does:

- It needs its own Vite build, separate from the library build. For example, a `playground` mode in `vite.config.ts` that drops `build.lib`, builds `index.html`, and writes to its own folder such as `playground-dist/`, with a `build:playground` script.
- **Where it lives:** either the same site as Storybook, at a path like `/playground` (set Vite's `base` to match), or a separate deployment.

### Open questions

- Which host to use.
- Whether the site is public or private, such as behind the host's access control.
- Whether pull requests should get preview deployments.
