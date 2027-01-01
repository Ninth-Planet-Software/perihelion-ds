# Using perihelion-ds in an app

How to install the design system in a React app, load its styles, and use its components and helpers.

## Requirements

- React 19 and React DOM 19. They're peer dependencies, so the app supplies them.
- A bundler that understands ES modules and CSS imports, such as Vite or Next.js.

`lucide-react` is installed with the package; components that take an icon expect a Lucide icon.

## Install

Each release is a packed file attached to a [GitHub Release](https://github.com/Ninth-Planet-Software/perihelion-ds/releases). Install it by its URL, with the version in both places:

```bash
npm install https://github.com/Ninth-Planet-Software/perihelion-ds/releases/download/v0.1.3/perihelion-ds-0.1.3.tgz
```

That puts the URL in `package.json` and pins the app to that version. It's already built, so nothing builds on install, and no account or token is needed: the repository is public. pnpm and Yarn take the same URL.

To upgrade, install the newer release's URL; each release's notes show it, and list the changes since the one before. npm doesn't know about newer releases, so `npm outdated` and `npm update` won't show or fetch them.

### Trying out unreleased changes

To test changes before a release, pack the package and install the file:

```bash
# In perihelion-ds: builds, then writes perihelion-ds-<version>.tgz
pnpm pack

# In the app
npm install ../perihelion-ds/perihelion-ds-0.1.3.tgz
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

Sub-components hang off their parent, such as `Card.Title` and `Button.Link`. Those a [Next.js Server Component](#nextjs-app-router) can render are also exported under their own names, which it needs:

| On the parent    | Own name        |
| ---------------- | --------------- |
| `Button.Link`    | `ButtonLink`    |
| `Card.Icon`      | `CardIcon`      |
| `Card.Tag`       | `CardTag`       |
| `Card.Title`     | `CardTitle`     |
| `Card.Content`   | `CardContent`   |
| `Card.Status`    | `CardStatus`    |
| `Menu.Link`      | `MenuLink`      |
| `Menu.Group`     | `MenuGroup`     |
| `Menu.Separator` | `MenuSeparator` |
| `Nav.Link`       | `NavLink`       |
| `StatGroup.Stat` | `Stat`          |

The others, `Button.Primary`, `Button.Tertiary`, `Button.Icon`, `Menu.Item`, `Menu.RadioGroup`, `Menu.Radio`, `Modal.Title`, `Modal.Content` and `Modal.Actions`, need a function such as `onClick`, or go inside a component that does, so they only work in client components, where the dot syntax works.

| Component       | What it's for                                                                                                                                           |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Avatar          | A person's photo or initials in a circle                                                                                                                |
| Badge           | A short status label (`tone`), or a category label (`category`)                                                                                         |
| Breadcrumbs     | The trail of pages leading to this one                                                                                                                  |
| Button          | Actions; `Button.Primary` for the main one, `Button.Tertiary` for low emphasis; `Button.Link` styles a link as a button                                 |
| Card            | A boxed piece of content, optionally a link to a page in the app or on another site                                                                     |
| Checkbox        | A single checkbox with its label                                                                                                                        |
| Combobox        | A text input that suggests options as you type, optionally offering to add new ones                                                                     |
| DataTable       | Rows with sortable columns, paging, and columns that hide on narrow screens                                                                             |
| ExternalLink    | A link that opens in a new tab, with an icon and screen reader note                                                                                     |
| Eyebrow         | A small uppercase label above a heading or value                                                                                                        |
| Field           | A label, hint and error for any control; TextInput and the other inputs use it                                                                          |
| FilterChips     | Filters as chips: one at a time, or several with `multiple`                                                                                             |
| Icon            | A Lucide icon at a token size                                                                                                                           |
| Menu            | A button that opens a menu of actions, links and choices; a bottom Sheet on phones                                                                      |
| Modal           | A dialog over the page                                                                                                                                  |
| Nav             | A navigation landmark with a list of links, as pills or with `variant="underline"`; as a sidebar, it can collapse to icons or open in a Sheet on phones |
| PageHeader      | The page's heading, with eyebrow, subtitle, breadcrumbs and actions                                                                                     |
| ProfileSwitcher | A menu button for switching between profiles, built on Menu and Avatar                                                                                  |
| RadioGroup      | Radio buttons in a fieldset, with a legend, and optional hint and error                                                                                 |
| Select          | A styled native select with a label, and optional hint and error                                                                                        |
| Sheet           | A panel that slides in from any edge: bottom, top, start or end                                                                                         |
| StatGroup       | A row of figures with labels and optional details                                                                                                       |
| Textarea        | A multi-line text input with a label, and optional hint and error                                                                                       |
| TextInput       | A one-line text input with a label, and optional hint and error                                                                                         |
| ThemeToggle     | Light, Dark and System theme choice                                                                                                                     |
| Tooltip         | A short description shown on hover and keyboard focus                                                                                                   |
| Wizard          | Steps one at a time, with numbered progress and per-step validation                                                                                     |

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

`ThemeToggle` works with server rendering. The server can't know the visitor's choice, so its HTML marks no option as chosen, and CSS shows the option for `<html data-theme>` as selected until React hydrates, so nothing flickers. It needs no `ssr: false`.

To build your own control, use `useThemeChoice()`. Like `useState`, it returns the current choice and a function to change it: `const [themeChoice, chooseTheme] = useThemeChoice();`. With server rendering, `themeChoice` is `'system'` on the server and while hydrating, then the page's real choice. `applyThemeChoice` and `currentThemeChoice` work without React.

`perihelion-ds/theme` exports `themeScript`, `THEME_STORAGE_KEY`, `applyThemeChoice`, `currentThemeChoice` and the `ThemeChoice` type. The package root exports them too, for client code; server code must use `perihelion-ds/theme`.

If the app stores the choice under its own key, pass the same key to `ThemeToggle` (`storageKey`), `useThemeChoice` and `themeScript`. The default is `THEME_STORAGE_KEY`.

### Brands

The accent colours come from the brand. Amber is the default; `data-brand="coral"` or `data-brand="indigo"` on `<html>` switches to another.

```html
<html lang="en" data-brand="coral"></html>
```

### Use your own brand

Every accent role (primary buttons, links, the focus ring, accent badges) points at the `--brand-50` to `--brand-950` scale. To use your own colours, redefine the scale in the app's CSS:

```css
/* brand.css */
:root {
  --brand-50: #f0fdfa;
  --brand-100: #ccfbf1;
  --brand-200: #99f6e4;
  --brand-300: #5eead4;
  --brand-400: #2dd4bf;
  --brand-500: #14b8a6;
  --brand-600: #0d9488;
  --brand-700: #0f766e;
  --brand-800: #115e59;
  --brand-900: #134e4a;
  --brand-950: #042f2e;
}
```

Import it after the package's stylesheet, so it wins:

```tsx
import 'perihelion-ds/styles.css';
import './brand.css';
```

- Define all 11 steps. Any you leave out stay amber.
- Keep the overrides out of `@layer`. The package's CSS isn't in a layer, so it beats any layered rule.
- To offer several brands, use `[data-brand='acme']` in place of `:root`, and set `data-brand="acme"` on `<html>`. It doesn't work on a nested element.

Dark mode needs nothing extra: it uses different steps of the same scale.

| Use                               | Light | Dark |
| --------------------------------- | ----- | ---- |
| Primary button, links, focus ring | 700   | 300  |
| Hovered primary button and links  | 800   | 200  |
| Pressed primary button            | 900   | 100  |
| Accent border                     | 600   | 400  |
| Subtle accent background          | 50    | 950  |
| Subtle accent text                | 800   | 300  |
| Subtle accent border              | 700   | 400  |

Check your scale's contrast, since the package only tests its own brands. Text needs 4.5:1 (WCAG AA):

- **Primary button text:** white on 700, 800 and 900 in light; `--color-gray-950` on 300, 200 and 100 in dark.
- **Links:** 700 and 800 in light, 300 and 200 in dark, on both `--page-bg-color` and `--surface-bg-color`.
- **Accent badges:** 800 on 50 in light, 300 on 950 in dark.

The focus ring and accent border need 3:1 against the page and surface.

## Router links

Breadcrumbs, Card, Nav, Menu and `Button.Link` render a plain `<a>` by default. For client-side navigation, pass the router's link component as `linkComponent`:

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

## Link cards

`url` makes a Card a link. `Card.Title` holds the link, so give a link card a title:

```tsx
<Card url="/blog/my-post" linkComponent={Link}>
  <Card.Tag>Blog</Card.Tag>
  <Card.Title>My post</Card.Title>
  <Card.Content>A summary of the post.</Card.Content>
</Card>
```

- A path such as `/blog/my-post`, a relative URL, or a URL on the same site opens in the same tab, through `linkComponent`.
- A URL on another site, such as `https://example.com`, opens in a new tab, as a plain `<a>` with an icon and hidden text that say so. While server rendering, the page's address isn't known, so a full URL on the same site starts as a new-tab link and changes once the page loads: use a path for the app's own pages.

The link's target stretches over the card, so clicking anywhere on it follows the link, and its focus ring goes round the whole card. The link itself is only the title, not the whole card: screen readers announce it by the title, not by everything in the card, and other links and buttons in the card stay clickable on their own. Text in a link card can't be selected by dragging.

## Next.js App Router

The components are client components: the package root starts with `"use client"`. A Server Component can render them, with props that can be sent from the server, such as strings, numbers, elements and other client components. It can't:

- **Use a sub-component through its parent**, such as `Card.Title`, because it can't read a property of a client module. Import the sub-component by its own name, `CardTitle` (see [Import components](#import-components)). In Next.js 16, `Card.Title` comes out as `undefined`, and `next build` (or the page, in `next dev`) fails with an error that doesn't point at the cause:

  ```text
  Error: Element type is invalid: expected a string (for built-in components) or a class/function (for composite components) but got: undefined. You likely forgot to export your component from the file it's defined in, or you might have mixed up default and named imports.
  ```

  Other Next.js versions may say "You cannot dot into a client module from a server component" instead. Either way, switch to the named export.

- **Pass a function**, such as `onClick` or `onChange`. Use those components from a file that starts with `"use client"`. A component is a function too, so `linkComponent` and `icon` need the step below.
- **Call a function from the package root**. The theme helpers have their own entry, `perihelion-ds/theme`, for server code (see [Light and dark](#light-and-dark)).

A Server Component can't pass Next.js `Link` itself as `linkComponent`: to the server it's a function, and the build fails with "Functions cannot be passed directly to Client Components". Re-export it from a file of the app's own that starts with `"use client"`, and pass that:

```tsx
// app/AppLink.tsx
'use client';

export { default as AppLink } from 'next/link';
```

```tsx
// app/blog/page.tsx, a Server Component
import { ButtonLink, Card, CardContent, CardTitle } from 'perihelion-ds';
import { AppLink } from '../AppLink';

export default function BlogPage() {
  return (
    <>
      <Card url="/blog/my-post" linkComponent={AppLink}>
        <CardTitle>My post</CardTitle>
        <CardContent>A summary of the post.</CardContent>
      </Card>
      <ButtonLink href="/blog" linkComponent={AppLink}>
        All posts
      </ButtonLink>
    </>
  );
}
```

In a client component, pass `Link` directly, as in [Router links](#router-links).

Icon props, such as `icon` on `NavLink`, `MenuLink` and `Icon`, take a Lucide icon component, so they have the same problem. Re-export the icons a Server Component passes from a `"use client"` file too:

```tsx
// app/icons.ts
'use client';

export { House, Newspaper } from 'lucide-react';
```

Then `import { House } from './icons'` and pass `icon={House}`. Rendering an icon as an element, such as `<CardIcon><House /></CardIcon>`, needs no re-export.

Components that need the current path, such as Nav with `navCurrent(pathname, href)`, go in a client component, because `usePathname()` is a client hook; see [Router links](#router-links).

## Customising

Components read the tokens as CSS custom properties, such as `--accent-subtle-bg-color`, `--space-3` and `--radius-md`. Override one in the app's CSS, imported after `perihelion-ds/styles.css`, to change it everywhere it's used. For accent colours, see [Use your own brand](#use-your-own-brand).

Properties that are the same in light and dark, such as fonts, spacing and radii, need one rule:

```css
:root {
  --radius-md: 0.25rem;
}
```

Colour roles (`--page-bg-color`, `--body-text-color`, `--border-color` and so on) have a value per theme. Set both with `light-dark()`, light first:

```css
:root {
  --page-bg-color: light-dark(#fafaf9, #0c0a09);
}
```

It follows `data-theme`, or the visitor's OS when that isn't set. A single value, such as `--page-bg-color: #fafaf9`, applies in both themes.

`light-dark()` only takes colours. To give a shadow a different colour in each theme, use it for the colour inside the shadow:

```css
:root {
  --shadow-sm: 0 0.125rem 0.25rem light-dark(rgb(0 0 0 / 10%), rgb(0 0 0 / 40%));
}
```

Override the roles, not the raw `--color-*` palette, so light and dark themes keep working. The full token list is in Storybook under Foundations.
