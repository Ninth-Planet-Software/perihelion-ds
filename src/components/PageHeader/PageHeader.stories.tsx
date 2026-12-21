import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, within } from 'storybook/test';
import { Plus } from 'lucide-react';
import { Breadcrumbs } from '@components/Breadcrumbs/Breadcrumbs';
import { Button } from '@components/Button/Button';
import { Icon } from '@components/Icon/Icon';
import { computedTokenColor } from '@util/computedTokenColor';
import { PageHeader } from './PageHeader';

const meta = {
  component: PageHeader,
  parameters: { layout: 'padded' },
  args: {
    eyebrow: 'Projects',
    title: 'Perihelion',
    subtitle: 'A design system for our apps.',
  },
  argTypes: {
    headingLevel: { options: [1, 2, 3, 4, 5, 6], control: { type: 'select' } },
    breadcrumbs: { control: false },
    actions: { control: false },
  },
} satisfies Meta<typeof PageHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

const breadcrumbs = (
  <Breadcrumbs
    items={[
      { label: 'Home', href: '/' },
      { label: 'Projects', href: '/projects' },
      { label: 'Perihelion' },
    ]}
  />
);

const actions = (
  <>
    <Button onClick={fn()}>Share</Button>
    <Button.Primary onClick={fn()}>
      <Icon icon={Plus} size="sm" /> New page
    </Button.Primary>
  </>
);

/** Eyebrow, title and subtitle, grouped with the heading in an <hgroup>. */
export const Default: Story = {
  play: async ({ canvas, canvasElement }) => {
    const heading = canvas.getByRole('heading', {
      level: 1,
      name: 'Perihelion',
    });
    const headingGroup = canvasElement.querySelector('hgroup');
    await expect(headingGroup).toContainElement(heading);
    // One heading: the eyebrow and subtitle are paragraphs, not headings.
    await expect(canvas.getAllByRole('heading')).toHaveLength(1);

    const eyebrow = canvas.getByText('Projects');
    const eyebrowStyles = getComputedStyle(eyebrow);
    await expect(eyebrow.tagName).toBe('P');
    await expect(eyebrowStyles.color).toBe(
      computedTokenColor('--accent-text-color')
    );
    await expect(eyebrowStyles.textTransform).toBe('uppercase');
    // Screen readers get the source text, not capitals.
    await expect(eyebrow.textContent).toBe('Projects');
    // At least 16px, like the rest of the page.
    await expect(parseFloat(eyebrowStyles.fontSize)).toBeGreaterThanOrEqual(16);

    const subtitle = canvas.getByText('A design system for our apps.');
    await expect(getComputedStyle(subtitle).color).toBe(
      computedTokenColor('--muted-text-color')
    );

    // Reading order: eyebrow, title, subtitle.
    const order = [eyebrow, heading, subtitle].map((element) =>
      [...headingGroup!.children].indexOf(element)
    );
    await expect(order).toEqual([0, 1, 2]);
  },
};

/** Only a title: no empty eyebrow or subtitle lines. */
export const TitleOnly: Story = {
  args: { eyebrow: undefined, subtitle: undefined },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(canvasElement.querySelectorAll('hgroup p')).toHaveLength(0);
  },
};

/** Breadcrumbs go above the headings. */
export const WithBreadcrumbs: Story = {
  args: { breadcrumbs },
  play: async ({ canvas }) => {
    const navigation = canvas.getByRole('navigation', { name: 'Breadcrumb' });
    const heading = canvas.getByRole('heading', { level: 1 });
    await expect(
      navigation.compareDocumentPosition(heading) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    await expect(navigation.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      heading.getBoundingClientRect().top
    );
  },
};

/** On wider screens, actions sit beside the headings. */
export const WithActions: Story = {
  args: { breadcrumbs, actions },
  play: async ({ canvas }) => {
    const heading = canvas.getByRole('heading', { level: 1 });
    const share = canvas.getByRole('button', { name: 'Share' });
    await expect(
      canvas.getByRole('button', { name: 'New page' })
    ).toBeVisible();
    await expect(share.getBoundingClientRect().left).toBeGreaterThan(
      heading.getBoundingClientRect().right
    );
  },
};

/** On phones, actions move below the headings, and a long title wraps. */
export const WithActionsOnMobile: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  args: {
    breadcrumbs,
    actions,
    title: 'A page title long enough to wrap on a phone',
  },
  play: async ({ canvas }) => {
    const subtitle = canvas.getByText('A design system for our apps.');
    const share = canvas.getByRole('button', { name: 'Share' });
    await expect(share.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      subtitle.getBoundingClientRect().bottom
    );
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
      document.documentElement.clientWidth
    );
  },
};

/** A lower heading level, for a header inside a page that already has an <h1>. */
export const HeadingLevel: Story = {
  args: { headingLevel: 2 },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('heading', { level: 1 })).toBeNull();
    const header = canvas.getByRole('heading', { level: 2 }).closest('header');
    await expect(
      within(header!).getByRole('heading', { level: 2, name: 'Perihelion' })
    ).toBeVisible();
  },
};
