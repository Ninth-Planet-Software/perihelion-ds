import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CircleCheck,
  CircleExclamationPoint,
  ExternalLink,
  Info,
  LayoutGrid,
  Menu,
  Moon,
  PanelLeft,
  Pencil,
  Plus,
  Search,
  Settings,
  Sun,
  Trash,
  TriangleExclamationPoint,
  User,
  X,
  type LucideIcon,
} from 'lucide-react';
import { Icon, type IconSize } from '@components/Icon/Icon';
import sizeTokens from '../../tokens/global/size.json';
import styles from './Icons.module.css';
import pageStyles from './DocsPage.module.css';
import tableStyles from './DocsTable.module.css';

// Documents the Icon component: sizes, accessibility, and the icons our apps
// use most. Sizes are read from the token JSON.

interface SizeToken {
  $value: string;
  $description?: string;
}

const iconSizes = ['sm', 'md', 'lg', 'xl'] as const satisfies IconSize[];
const sizeGroup = sizeTokens['icon-size'] as unknown as Record<
  IconSize,
  SizeToken
>;

function toPixels(remValue: string): number {
  return parseFloat(remValue) * 16;
}

interface CommonIcon {
  icon: LucideIcon;
  importName: string;
  use: string;
}

const commonIcons: CommonIcon[] = [
  { icon: Plus, importName: 'Plus', use: 'Add or create' },
  { icon: Pencil, importName: 'Pencil', use: 'Edit' },
  { icon: Trash, importName: 'Trash', use: 'Delete' },
  { icon: X, importName: 'X', use: 'Close or dismiss' },
  { icon: Check, importName: 'Check', use: 'Confirm or selected' },
  { icon: Search, importName: 'Search', use: 'Search' },
  {
    icon: ChevronUp,
    importName: 'ChevronUp',
    use: 'Collapse, or sort ascending',
  },
  {
    icon: ChevronDown,
    importName: 'ChevronDown',
    use: 'Expand, or sort descending',
  },
  {
    icon: ChevronLeft,
    importName: 'ChevronLeft',
    use: 'Back, or collapse a sidebar',
  },
  {
    icon: ChevronRight,
    importName: 'ChevronRight',
    use: 'Forward, or open a sidebar',
  },
  { icon: ArrowRight, importName: 'ArrowRight', use: 'Go to, or next step' },
  {
    icon: ExternalLink,
    importName: 'ExternalLink',
    use: 'Link that opens a new tab',
  },
  { icon: Menu, importName: 'Menu', use: 'Navigation menu' },
  { icon: PanelLeft, importName: 'PanelLeft', use: 'Show or hide a sidebar' },
  { icon: LayoutGrid, importName: 'LayoutGrid', use: 'Dashboard' },
  { icon: Settings, importName: 'Settings', use: 'Settings' },
  { icon: User, importName: 'User', use: 'Profile or account' },
  { icon: Sun, importName: 'Sun', use: 'Light theme' },
  { icon: Moon, importName: 'Moon', use: 'Dark theme' },
  { icon: Info, importName: 'Info', use: 'Information status' },
  { icon: CircleCheck, importName: 'CircleCheck', use: 'Success status' },
  {
    icon: TriangleExclamationPoint,
    importName: 'TriangleExclamationPoint',
    use: 'Warning status',
  },
  {
    icon: CircleExclamationPoint,
    importName: 'CircleExclamationPoint',
    use: 'Error status',
  },
];

const usageExample = `import { Trash } from 'lucide-react';
import { Icon } from '@components/Icon/Icon';

<Icon icon={Trash} size="sm" />`;

const customIconExample = `import { createLucideIcon } from 'lucide-react';

// Drawn on a 24 × 24 grid with a 2px stroke and round ends, like Lucide.
export const RingedPlanet = createLucideIcon('ringed-planet', [
  ['circle', { cx: '12', cy: '12', r: '5', key: 'planet' }],
  ['ellipse', { cx: '12', cy: '12', rx: '10', ry: '3.5', key: 'ring' }],
]);`;

function Icons() {
  return (
    <div className={pageStyles.docsPage}>
      <h1>Icons</h1>
      <p>
        Icons come from <a href="https://lucide.dev/icons/">Lucide</a>, through
        the <code>lucide-react</code> package. Pass any Lucide icon to the{' '}
        <code>Icon</code> component, which sets its size and how screen readers
        treat it.
      </p>

      <section
        className={pageStyles.docsSection}
        aria-labelledby="icon-usage-heading"
      >
        <h2 id="icon-usage-heading">Using an icon</h2>
        <pre
          className={styles.codeSample}
          tabIndex={0}
          role="region"
          aria-label="Example: using an icon"
        >
          <code>{usageExample}</code>
        </pre>
        <p>
          Icons draw in <code>currentColor</code>, so they take the colour of
          the text around them. Set colour with a text colour token on the
          parent, never on the icon.
        </p>
      </section>

      <section
        className={pageStyles.docsSection}
        aria-labelledby="icon-size-heading"
      >
        <h2 id="icon-size-heading">Sizes</h2>
        <div className={tableStyles.tableScroller}>
          <table className={tableStyles.docsTable}>
            <caption className="visually-hidden">
              Icon sizes and the tokens they use
            </caption>
            <thead>
              <tr>
                <th scope="col">size</th>
                <th scope="col">Token</th>
                <th scope="col">Pixels</th>
                <th scope="col">Description</th>
                <th scope="col">Sample</th>
              </tr>
            </thead>
            <tbody>
              {iconSizes.map((size) => (
                <tr key={size}>
                  <th scope="row">
                    <code>{size}</code>
                  </th>
                  <td>
                    <code className={styles.tokenName}>--icon-size-{size}</code>
                  </td>
                  <td>{toPixels(sizeGroup[size].$value)}px</td>
                  <td>{sizeGroup[size].$description ?? ''}</td>
                  <td>
                    <Icon
                      icon={Settings}
                      size={size}
                      className={styles.sizeSample}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section
        className={pageStyles.docsSection}
        aria-labelledby="icon-a11y-heading"
      >
        <h2 id="icon-a11y-heading">Accessibility</h2>
        <p>
          An icon is hidden from screen readers unless you give it a{' '}
          <code>label</code>. Only label an icon that carries meaning nothing
          else on screen gives.
        </p>
        <div className={tableStyles.tableScroller}>
          <table className={tableStyles.docsTable}>
            <caption className="visually-hidden">When to label an icon</caption>
            <thead>
              <tr>
                <th scope="col">Situation</th>
                <th scope="col">Code</th>
                <th scope="col">Screen readers hear</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Next to text that says the same thing</th>
                <td>
                  <code>{'<Icon icon={Plus} />'}</code>
                </td>
                <td>Only the text</td>
              </tr>
              <tr>
                <th scope="row">
                  Carries meaning on its own, such as a status with no text
                </th>
                <td>
                  <code>
                    {'<Icon icon={TriangleExclamationPoint} label="Warning" />'}
                  </code>
                </td>
                <td>"Warning, image"</td>
              </tr>
              <tr>
                <th scope="row">The only content of a button</th>
                <td>
                  <code>
                    {'<Button.Icon icon={Trash} label="Delete" onClick={…} />'}
                  </code>
                </td>
                <td>
                  "Delete, button". The label also shows as a tooltip on hover
                  and focus
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section
        className={pageStyles.docsSection}
        aria-labelledby="common-icons-heading"
      >
        <h2 id="common-icons-heading">Common icons</h2>
        <p>
          The icons our apps use most. Use the same icon for the same action
          everywhere. Browse the full set at{' '}
          <a href="https://lucide.dev/icons/">lucide.dev/icons</a>.
        </p>
        <div className={tableStyles.tableScroller}>
          <table className={tableStyles.docsTable}>
            <caption className="visually-hidden">
              Common icons, their import names and uses
            </caption>
            <thead>
              <tr>
                <th scope="col">Import</th>
                <th scope="col">Icon</th>
                <th scope="col">Use for</th>
              </tr>
            </thead>
            <tbody>
              {commonIcons.map(({ icon, importName, use }) => (
                <tr key={importName}>
                  <th scope="row">
                    <code>{importName}</code>
                  </th>
                  <td>
                    <Icon icon={icon} />
                  </td>
                  <td>{use}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section
        className={pageStyles.docsSection}
        aria-labelledby="custom-icons-heading"
      >
        <h2 id="custom-icons-heading">Custom icons</h2>
        <p>
          Check Lucide first. If nothing fits, draw the icon in Lucide's style
          and build it with <code>createLucideIcon</code>, so it works with{' '}
          <code>Icon</code> like any other.
        </p>
        <pre
          className={styles.codeSample}
          tabIndex={0}
          role="region"
          aria-label="Example: a custom icon"
        >
          <code>{customIconExample}</code>
        </pre>
      </section>

      <section
        className={pageStyles.docsSection}
        aria-labelledby="icon-licence-heading"
      >
        <h2 id="icon-licence-heading">Licence</h2>
        <p>
          Lucide is open source under the ISC licence. Some icons come from the
          Feather project, under the MIT licence. Both allow commercial use and
          changes, as long as the licence notice stays with the code. The{' '}
          <code>lucide-react</code> package includes it.
        </p>
      </section>
    </div>
  );
}

const meta = {
  title: 'Foundations/Icons',
  component: Icons,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Icons>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Overview: Story = {
  play: async ({ canvas, canvasElement }) => {
    // Every data set is a table with column headers.
    const tables = canvas.getAllByRole('table');
    await expect(tables).toHaveLength(3);
    for (const table of tables) {
      await expect(
        table.querySelectorAll('th[scope="col"]').length
      ).toBeGreaterThan(1);
    }

    // Each size sample renders at its token's size.
    const sizeSamples = [
      ...canvasElement.querySelectorAll(`.${styles.sizeSample}`),
    ];
    await expect(
      sizeSamples.map((sample) => sample.getBoundingClientRect().width)
    ).toEqual(iconSizes.map((size) => toPixels(sizeGroup[size].$value)));

    // Every icon on the page is decorative: its name is in the table.
    const icons = [...canvasElement.querySelectorAll('svg')];
    await expect(icons).toHaveLength(iconSizes.length + commonIcons.length);
    for (const icon of icons) {
      await expect(icon).toHaveAttribute('aria-hidden', 'true');
    }
  },
};
