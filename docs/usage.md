# Using perihelion-ds in an app

How to install the design system in a React app, load its styles, and use its components and helpers.

## Requirements

- React 19 and React DOM 19. They're peer dependencies, so the app supplies them.
- A bundler that understands ES modules and CSS imports, such as Vite or Next.js.

`lucide-react` is installed with the package; components that take an icon expect a Lucide icon.

## Install

Each release is a packed file attached to a [GitHub Release](https://github.com/Ninth-Planet-Software/perihelion-ds/releases). Install it by its URL, with the version in both places:

```bash
npm install https://github.com/Ninth-Planet-Software/perihelion-ds/releases/download/v0.1.1/perihelion-ds-0.1.1.tgz
```

That puts the URL in `package.json` and pins the app to that version. It's already built, so nothing builds on install, and no account or token is needed: the repository is public. pnpm and Yarn take the same URL.

To upgrade, install the newer release's URL; each release's notes show it, and list the changes since the one before. npm doesn't know about newer releases, so `npm outdated` and `npm update` won't show or fetch them.

### Trying out unreleased changes

To test changes before a release, pack the package and install the file:

```bash
# In perihelion-ds: builds, then writes perihelion-ds-<version>.tgz
pnpm pack

# In the app
npm install ../perihelion-ds/perihelion-ds-0.1.1.tgz
```

Reinstall the release URL afterwards.

## Load the styles

Import the stylesheet once, at the app's entry point or root layout. It holds the tokens, the base page styles, the light, dark and brand themes, and every component's styles.

```tsx
import 'perihelion-ds/styles.css';
```

The base styles set the page background, text colour and font on `body`, so the app doesn't need its own.

## Import components

Components and their helpers come from the package root:

```tsx
import { Button, Card, Nav, PageHeader } from 'perihelion-ds';
```

The components are client components: the package root starts with `"use client"`. In a framework with React Server Components, such as the Next.js App Router, a Server Component can render them and pass them serialisable props, but can't call the package root's functions. Use them, and pass them functions such as `onClick`, from a client component. The theme helpers have their own entry for server code; see [Themes](#light-and-dark).

Sub-components hang off their parent: `Button.Primary`, `Button.Icon`, `Button.Link`, `Menu.Item`, `Menu.Link`, `Menu.RadioGroup`, `Menu.Radio`, `Menu.Group`, `Menu.Separator`, `Nav.Link`, `StatGroup.Stat`, `Modal.Title`, `Modal.Content`, `Modal.Actions`, `Card.Tag`.

| Component       | What it's for                                                                                                   |
| --------------- | --------------------------------------------------------------------------------------------------------------- |
| Avatar          | A person's photo or initials in a circle                                                                        |
| Badge           | A short status label (`tone`), or a category label (`category`)                                                 |
| Breadcrumbs     | The trail of pages leading to this one                                                                          |
| Button          | Actions; `Button.Link` styles a link as a button                                                                |
| Card            | A boxed piece of content, optionally a link                                                                     |
| Checkbox        | A single checkbox with its label                                                                                |
| Combobox        | A text input that suggests options as you type, optionally offering to add new ones                             |
| DataTable       | Rows with sortable columns, paging, and columns that hide on narrow screens                                     |
| ExternalLink    | A link that opens in a new tab, with an icon and screen reader note                                             |
| Eyebrow         | A small uppercase label above a heading or value                                                                |
| Field           | A label, hint and error for any control; TextInput and the other inputs use it                                  |
| FilterChips     | Filters as chips: one at a time, or several with `multiple`                                                     |
| Icon            | A Lucide icon at a token size                                                                                   |
| Menu            | A button that opens a menu of actions, links and choices; a bottom Sheet on phones                              |
| Modal           | A dialog over the page                                                                                          |
| Nav             | A navigation landmark with a list of links; as a sidebar, it can collapse to icons or open in a Sheet on phones |
| PageHeader      | The page's heading, with eyebrow, subtitle, breadcrumbs and actions                                             |
| ProfileSwitcher | A menu button for switching between profiles, built on Menu and Avatar                                          |
| RadioGroup      | Radio buttons in a fieldset, with a legend, and optional hint and error                                         |
| Select          | A styled native select with a label, and optional hint and error                                                |
| Sheet           | A panel that slides in from any edge: bottom, top, start or end                                                 |
| StatGroup       | A row of figures with labels and optional details                                                               |
| Textarea        | A multi-line text input with a label, and optional hint and error                                               |
| TextInput       | A one-line text input with a label, and optional hint and error                                                 |
| ThemeToggle     | Light, Dark and System theme choice                                                                             |
| Tooltip         | A short description shown on hover and keyboard focus                                                           |
| Wizard          | Steps one at a time, with numbered progress and per-step validation                                             |

Each component's props, variants and examples are in [Storybook](https://ninth-planet-software.github.io/perihelion-ds/).

## Themes

### Light and dark

With no setting, the page follows the visitor's OS. `data-theme="light"` or `data-theme="dark"` on `<html>` forces one.

`ThemeToggle` handles this. `includeSystem={false}` offers only Light and Dark, and `display="menu"` shows one button that opens a menu instead of a row of buttons. Either way, it sets `data-theme`, saves the choice in `localStorage`, and keeps other open tabs in step. Choosing System removes both.

```tsx
import { ThemeToggle } from 'perihelion-ds';

<ThemeToggle />;
```

To stop a visitor who chose dark from seeing a flash of the light theme, add `themeScript()` to the top of `<head>`. It applies the saved choice before the page first paints.

Import it from `perihelion-ds/theme`. That entry doesn't use React and isn't a client module, so a Server Component, such as a Next.js root layout, can call it.

```tsx
// Next.js root layout (app/layout.tsx), a Server Component
import { themeScript } from 'perihelion-ds/theme';

<html lang="en" suppressHydrationWarning>
  <head>
    <script dangerouslySetInnerHTML={{ __html: themeScript() }} />
  </head>
  <body>{children}</body>
</html>;
```

`suppressHydrationWarning` is needed because the script can set `data-theme` before React hydrates.

To build your own control, use `useThemeChoice()`. Like `useState`, it returns the current choice and a function to change it: `const [themeChoice, chooseTheme] = useThemeChoice();`. `applyThemeChoice` and `currentThemeChoice` work without React.

`perihelion-ds/theme` exports `themeScript`, `THEME_STORAGE_KEY`, `applyThemeChoice`, `currentThemeChoice` and the `ThemeChoice` type. The package root exports them too, for client code; server code must use `perihelion-ds/theme`.

If the app stores the choice under its own key, pass the same key to `ThemeToggle` (`storageKey`), `useThemeChoice` and `themeScript`. The default is `THEME_STORAGE_KEY`.

### Brands

The accent colours come from the brand. Amber is the default; `data-brand="coral"` or `data-brand="indigo"` on `<html>` switches to another.

```html
<html lang="en" data-brand="coral"></html>
```

## Router links

Breadcrumbs, Nav, Menu and `Button.Link` render a plain `<a>` by default. For client-side navigation, pass the router's link component as `linkComponent`:

```tsx
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Nav, navCurrent } from 'perihelion-ds';

function MainNav() {
  const pathname = usePathname();

  return (
    <Nav label="Main" linkComponent={Link}>
      <Nav.Link href="/" current={navCurrent(pathname, '/')}>
        Home
      </Nav.Link>
      <Nav.Link href="/blog" current={navCurrent(pathname, '/blog')}>
        Blog
      </Nav.Link>
    </Nav>
  );
}
```

The link component receives `href`, `className`, `aria-current`, `role`, `tabIndex` and `children` (`LinkComponentProps`). A router whose link takes `to` instead of `href`, such as React Router, needs a small wrapper:

```tsx
import { Link } from 'react-router';
import type { LinkComponentProps } from 'perihelion-ds';

function RouterLink({ href, ...props }: LinkComponentProps) {
  return <Link to={href} {...props} />;
}
```

`navCurrent(pathname, href)` marks a link as the current `'page'`, or as the `'section'` the page is in: `/blog` is the section for `/blog/my-post`. Home (`/`) only matches itself.

## Customising

Components read the tokens as CSS custom properties, such as `--accent-subtle-bg-color`, `--space-3` and `--radius-md`. Override a themed property in the app's CSS to change it everywhere it's used:

```css
:root {
  --radius-md: 0.5rem;
}
```

Override the role properties (`--page-bg-color`, `--body-text-color`, `--border-color` and so on), not the raw `--color-*` palette, so light and dark themes keep working. The full token list is in Storybook under Foundations.
