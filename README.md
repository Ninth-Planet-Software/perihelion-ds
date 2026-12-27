# perihelion-ds

A React design system: components, design tokens, and light, dark and brand themes.

Browse the components in [Storybook](https://ninth-planet-software.github.io/perihelion-ds/), or try them together in the [playground](https://ninth-planet-software.github.io/perihelion-ds/playground/).

## Install

perihelion-ds needs React 19. Each release is a file attached to a [GitHub Release](https://github.com/Ninth-Planet-Software/perihelion-ds/releases); install it by its URL:

```bash
npm install https://github.com/Ninth-Planet-Software/perihelion-ds/releases/download/v0.1.1/perihelion-ds-0.1.1.tgz
```

To upgrade, install the newer release's URL. pnpm and Yarn take the same URL.

Then import the styles once, at the app's entry point or root layout, and use the components:

```tsx
import 'perihelion-ds/styles.css';
import { Button } from 'perihelion-ds';

<Button.Primary onClick={save}>Save</Button.Primary>;
```

[docs/usage.md](docs/usage.md) covers the rest: themes, router links and customising the tokens.

## Developing

You need the current Node LTS and pnpm 11. With Corepack enabled (`corepack enable`), pnpm picks up the version from `packageManager` in `package.json`.

```bash
git clone git@github.com:Ninth-Planet-Software/perihelion-ds.git
cd perihelion-ds
pnpm install                                  # also sets up the pre-commit hook
pnpm exec playwright install chromium         # browser for the story tests
pnpm tokens                                   # generates the token CSS
pnpm storybook                                # http://localhost:6006
```

| Command                 | What it does                                                      |
| ----------------------- | ----------------------------------------------------------------- |
| `pnpm storybook`        | Storybook, for building and viewing components                    |
| `pnpm dev`              | A playground page (`src/App.tsx`) using the components together   |
| `pnpm vitest run`       | Runs every story as a test in Chromium, with accessibility checks |
| `pnpm lint`             | ESLint                                                            |
| `pnpm format`           | Formats every file with Prettier                                  |
| `pnpm tokens`           | Generates the token CSS from `tokens/`                            |
| `pnpm build`            | Tokens, type check and the library build in `dist/`               |
| `pnpm build-storybook`  | Storybook as a static site in `storybook-static/`                 |
| `pnpm build-playground` | The playground as a static site in `playground-dist/`             |

The pre-commit hook runs ESLint and Prettier on staged files. Pull requests run the same checks in CI, plus the build and the story tests.

Each component lives in `src/components/<Name>/` with its CSS module and stories. Export new components from `src/index.ts`.

### Releasing

`develop` is the default branch. Branch from it and open pull requests against it; `main` only holds released code.

Releases are GitHub Releases with the packed package attached; apps install that file by its URL (see [docs/usage.md](docs/usage.md#install)). To release:

1. On a branch from `develop`, bump the version and open a pull request into `develop`:

   ```bash
   pnpm version minor --no-git-tag-version   # or patch or major
   git commit -am "Release 0.2.0"
   ```

2. Once that's merged, open a pull request from `develop` into `main`, and merge it.

Merging into `main` runs `.github/workflows/release.yml`. Seeing a version with no release yet, it builds and packs the package, and creates the release, tagged `v0.2.0`, with the file attached and notes listing the pull requests since the last release. A merge into `main` without a version bump releases nothing.

The same merge runs `.github/workflows/site.yml`, which publishes Storybook and the playground to [GitHub Pages](https://ninth-planet-software.github.io/perihelion-ds/), so the site shows the code on `main`. To republish without a merge, run the Site workflow from the Actions tab.

Use patch for fixes, minor for new components or props, and major for changes that break apps, such as a renamed or removed prop.

## Using Vite

Vite runs the dev server and builds the library (`pnpm build`). React support comes from [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react), which uses [Oxc](https://oxc.rs) and gives hot module replacement while you work. [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc), which uses [SWC](https://swc.rs/), is the other official option.

The React Compiler isn't enabled, because it slows the dev server and builds. To add it, see [the React Compiler installation guide](https://react.dev/learn/react-compiler/installation).
