# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
pnpm dev              # Playground page, src/App.tsx (localhost:5173)
pnpm storybook        # Storybook dev server (localhost:6006)
pnpm build            # tsc + vite build
pnpm check-package    # Check dist/ works with React Server Components
pnpm build-storybook  # Build Storybook static site (storybook-static/)
pnpm build-playground # Build the playground as a site (playground-dist/)
pnpm lint             # ESLint
pnpm format           # Prettier: format every file
pnpm format:check     # Prettier: check without writing
pnpm preview          # Preview production build
```

### Testing

Tests run through Storybook stories via `@storybook/addon-vitest`. Storybook must be running (or vitest spawns it internally) — tests execute in a headless Chromium browser via Playwright.

```bash
pnpm vitest                         # Run all story-based tests
pnpm vitest --reporter=verbose      # Verbose output
```

There is no separate unit test setup — all tests are story-driven. Accessibility checks are wired via `@storybook/addon-a11y` but set to `todo` mode (violations shown, not failing).

## Branches and pull requests

`develop` is the default branch, for day-to-day work. `main` holds released code only.

- Branch every change from an up-to-date `develop`, and open its pull request against `develop` (`gh pr create --base develop`). Never branch from `main` or open a feature PR against it.
- Never commit or push directly to `develop` or `main`; changes reach them through pull requests.
- Make docs edits in the same pull request as the change they describe, not in a separate or follow-up one. Before opening it, update everything the change makes out of date: `docs/`, `README.md` and this file.
- A release is a pull request from `develop` into `main`, opened only when the user asks for a release. Before it, bump the version on a branch from `develop` (`pnpm version <patch|minor|major> --no-git-tag-version`, then commit) and merge that into `develop` like any other change.
- After a pull request merges, pull `develop` and delete the local branch. Delete the remote branch only when asked.

## Architecture

This is a React 19 component library / design system in early scaffold stage using Vite 8, TypeScript 6, and Storybook 10.

**Testing model:** `vite.config.ts` defines a single vitest `project` named `storybook` that uses `storybookTest()` to discover and run `.stories.*` files as tests inside a real browser (Playwright/Chromium, headless). This means each Story variant is automatically a test case — no separate test files needed.

**Component co-location:** Stories, components, and their CSS are co-located (e.g., `Button.tsx`, `Button.stories.ts`, `button.css` in the same directory). Components export named exports; stories use `satisfies Meta<typeof Component>` pattern.

**Public API:** `src/index.ts` is the package's entry point. Export each new component, and any types and helpers apps need, from it, and export a sub-component under its own name as well as on its parent (`CardTitle` and `Card.Title`) if a React Server Component can render it: one with no function props. Server Components can't read a property of a client module, and can't pass functions, so the others only work in client components, where the dot syntax does; internal pieces (ChoiceGroup, NewTabNotice, NavContext, MenuContext, the tooltip, modal and menu hooks, useMediaQuery) stay unexported. It imports `global.css`, so tokens and base styles go into the build's `dist/styles.css`, which apps import as `perihelion-ds/styles.css`. `pnpm build` outputs ES modules only, with per-file types: `dist/perihelion-ds.js` (the root, which the build marks `"use client"` with an output banner, since Vite strips directives) and `dist/theme.js` (`perihelion-ds/theme`, from `src/theme.ts`: the theme helpers, with no directive, so Server Components can call `themeScript()`). Keep React out of `src/theme.ts` and what it imports. React, React DOM and `lucide-react` stay external, and React is a peer dependency. `pnpm check-package` (in CI and `prepack`) checks both under the `react-server` condition.

**TypeScript:** Composite project setup — `tsconfig.app.json` covers `src/` (target ES2023, bundler module resolution, `noEmit`), `tsconfig.node.json` covers Vite/Storybook config files. Both are referenced from the root `tsconfig.json`. Strict unused-locals/parameters checking is enabled.

**Prettier:** `.prettierrc.json` sets single quotes, es5 trailing commas, 2-space indents and the default 80-column width. Run `pnpm format`; don't override the config with CLI flags. Formatting-only commits go in `.git-blame-ignore-revs`.

**Pre-commit hook:** Husky runs lint-staged on every commit (`.husky/pre-commit`). Staged `.ts`, `.tsx` and `.js` files get `eslint --fix` then `prettier --write`; staged CSS, JSON, Markdown, YAML and HTML get `prettier --write`. Fixes are re-staged; an ESLint error stops the commit. `pnpm install` sets the hook up (the `prepare` script).

**CI:** `.github/workflows/ci.yml` runs on every pull request and on pushes to `develop` and `main`. One job runs `pnpm format:check`, `pnpm lint`, `pnpm build`, `pnpm check-package`, `pnpm build-storybook` and `pnpm build-playground`; the other installs Chromium (cached by Playwright version) and runs `pnpm vitest run`. Each job stops after 10 minutes, and the Chromium install after 5; a normal run takes about a minute. The pnpm version comes from `packageManager` in `package.json`.

**Releases:** `.github/workflows/release.yml` runs on every push to `main`, which only happens when `develop` is merged in. If `package.json` has a version with no GitHub Release yet, it runs `pnpm pack` (its `prepack` script builds) and creates the release, tagged `v<version>`, with the `.tgz` attached; otherwise it does nothing. Apps install that file by URL; nothing is published to npm, and `private: true` keeps it that way.

**Site:** `.github/workflows/site.yml` also runs on every push to `main` (or by hand). It builds Storybook and the playground (`vite build --mode playground`, which drops the library build and the types plugin), puts the playground at `/playground/`, and deploys to GitHub Pages at https://ninth-planet-software.github.io/perihelion-ds/. `.storybook/main.ts` removes the types plugin from the Storybook build. Details in `docs/deployment.md`.

**ESLint:** Flat config (`eslint.config.js`) with TypeScript-ESLint, react-hooks, react-refresh, and storybook plugin. Applies only to `.ts`/`.tsx` files.

**Package manager:** pnpm with workspace config (`pnpm-workspace.yaml`).
