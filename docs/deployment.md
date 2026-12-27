# Deployment

perihelion-ds is online in two forms: the package, as GitHub Releases, and a public site on GitHub Pages. Both update when `develop` is merged into `main`.

## The site

https://ninth-planet-software.github.io/perihelion-ds/

| Path           | What it is                                                                  |
| -------------- | --------------------------------------------------------------------------- |
| `/`            | Storybook: every component, its docs, the gallery and the tokens            |
| `/playground/` | The playground page (`index.html`, `src/App.tsx`): components used together |

`.github/workflows/site.yml` publishes it. It runs on every push to `main`, and can be run by hand from the Actions tab (Site, then Run workflow) to republish without a merge. It:

1. Runs `pnpm build-storybook` and `pnpm build-playground`. Both generate the token CSS first, since it's gitignored.
2. Copies `playground-dist/` into `storybook-static/playground/`.
3. Uploads that folder and deploys it to GitHub Pages.

Pages is set to deploy from GitHub Actions (the repository's Settings, then Pages), and the `github-pages` environment allows deployments from `main`.

Pull requests don't get preview sites. CI builds Storybook and the playground on every pull request, so a change that breaks either build fails before it reaches the site.

### How the builds differ

| Command                 | Output              | What it is                                                   |
| ----------------------- | ------------------- | ------------------------------------------------------------ |
| `pnpm build`            | `dist/`             | The package: `perihelion-ds.js`, `styles.css` and type files |
| `pnpm build-storybook`  | `storybook-static/` | Storybook as a static site                                   |
| `pnpm build-playground` | `playground-dist/`  | The playground as a static site                              |

- **Library:** `vite.config.ts` builds in library mode from `src/index.ts`, and the types plugin writes the `.d.ts` files.
- **Playground:** `--mode playground` drops library mode and the types plugin, builds `index.html`, and uses relative asset paths (`base: './'`), so it works at `/perihelion-ds/playground/` or any other folder.
- **Storybook:** `.storybook/main.ts` removes the types plugin (`unplugin-dts`) from the Storybook build, so the site has no type files.

To check the site locally, build both and serve them together:

```bash
pnpm build-storybook && pnpm build-playground
cp -R playground-dist storybook-static/playground
npx serve storybook-static     # or any static server
```

## The package

See the Releasing section of the README. `.github/workflows/release.yml` creates a GitHub Release for each new version in `package.json`, with the packed `.tgz` attached.
