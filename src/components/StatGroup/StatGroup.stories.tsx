import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Infinity as InfinityIcon } from 'lucide-react';
import lightColorTokens from '../../../tokens/semantic/light/color.json';
import darkColorTokens from '../../../tokens/semantic/dark/color.json';
import { Icon } from '@components/Icon/Icon';
import { computedTokenColor } from '@util/computedTokenColor';
import {
  brandThemes,
  contrastRatio,
  referenceHex,
} from '../../foundations/tokenUtils';
import { StatGroup } from './StatGroup';

const meta = {
  component: StatGroup,
  parameters: { layout: 'padded' },
  args: { children: null },
  argTypes: { children: { control: false } },
} satisfies Meta<typeof StatGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

const exampleStats = (
  <>
    <StatGroup.Stat label="Posts written" value={128} detail="this year" />
    <StatGroup.Stat label="Projects shipped" value={12} detail="and counting" />
    <StatGroup.Stat label="Open issues" value={7} />
  </>
);

/**
 * A description list: each label is a <dt> and its value a <dd>, so screen
 * readers pair them. The label is a muted Eyebrow; the value uses Heading 2.
 */
export const Default: Story = {
  args: { children: exampleStats },
  play: async ({ canvasElement }) => {
    const list = canvasElement.querySelector('dl')!;
    const terms = list.querySelectorAll('dt');
    await expect(terms).toHaveLength(3);
    await expect([...terms].map((term) => term.textContent)).toEqual([
      'Posts written',
      'Projects shipped',
      'Open issues',
    ]);
    // Each label is followed by its value.
    const postsValue = terms[0].nextElementSibling!;
    await expect(postsValue.tagName).toBe('DD');
    await expect(postsValue.textContent).toBe('128');

    // Label: a muted Eyebrow, at the page's 16px.
    const labelStyles = getComputedStyle(terms[0]);
    await expect(labelStyles.color).toBe(
      computedTokenColor('--muted-text-color')
    );
    await expect(labelStyles.textTransform).toBe('uppercase');
    await expect(parseFloat(labelStyles.fontSize)).toBeGreaterThanOrEqual(16);

    // Value: Heading 2's size and weight, heading colour, tabular numbers.
    const heading = document.createElement('h2');
    document.body.append(heading);
    const headingStyles = getComputedStyle(heading);
    const valueStyles = getComputedStyle(postsValue);
    await expect(valueStyles.fontSize).toBe(headingStyles.fontSize);
    await expect(valueStyles.fontWeight).toBe(headingStyles.fontWeight);
    heading.remove();
    await expect(valueStyles.color).toBe(
      computedTokenColor('--heading-text-color')
    );
    await expect(valueStyles.fontVariantNumeric).toBe('tabular-nums');
    // No default <dd> indent.
    await expect(valueStyles.marginInlineStart).toBe('0px');

    // A neutral detail is muted text.
    await expect(
      getComputedStyle(within(list).getByText('this year')).color
    ).toBe(computedTokenColor('--muted-text-color'));

    // On a desktop-width page, the three stats share one row.
    const statTops = [...terms].map(
      (term) => term.parentElement!.getBoundingClientRect().top
    );
    await expect(new Set(statTops).size).toBe(1);
  },
};

/**
 * The detail line can be coloured by meaning. The words say it too, since
 * colour alone doesn't reach everyone.
 */
export const DetailTones: Story = {
  args: {
    children: (
      <>
        <StatGroup.Stat
          label="Visitors"
          value="4,210"
          detail="+12% this month"
          detailTone="success"
        />
        <StatGroup.Stat
          label="Build time"
          value="3m 40s"
          detail="Slower than last week"
          detailTone="warning"
        />
        <StatGroup.Stat
          label="Failed builds"
          value={3}
          detail="Up from 0 yesterday"
          detailTone="danger"
        />
      </>
    ),
  },
  play: async ({ canvas }) => {
    for (const [text, tone] of [
      ['+12% this month', 'success'],
      ['Slower than last week', 'warning'],
      ['Up from 0 yesterday', 'danger'],
    ]) {
      await expect(getComputedStyle(canvas.getByText(text)).color).toBe(
        computedTokenColor(`--${tone}-text-color`)
      );
    }

    // Each tone, and muted text, passes WCAG AA on the card surface, for
    // every brand and theme.
    for (const tokens of [lightColorTokens, darkColorTokens]) {
      const surface = tokens.surface['bg-color'].$value;
      const textColors = {
        muted: tokens.muted['text-color'].$value,
        success: tokens.success['text-color'].$value,
        warning: tokens.warning['text-color'].$value,
        danger: tokens.danger['text-color'].$value,
      };
      for (const brand of brandThemes) {
        for (const [tone, textColor] of Object.entries(textColors)) {
          const ratio = contrastRatio(
            referenceHex(textColor, brand.hue),
            referenceHex(surface, brand.hue)
          );
          await expect(
            ratio,
            `${tone} on surface, ${brand.name}`
          ).toBeGreaterThanOrEqual(4.5);
        }
      }
    }
  },
};

/** A value can be an icon, which then needs a label for screen readers. */
export const IconValue: Story = {
  args: {
    children: (
      <StatGroup.Stat
        label="Years coding"
        value={<Icon icon={InfinityIcon} size="xl" label="Forever" />}
        detail="always learning"
      />
    ),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: 'Forever' })).toBeVisible();
  },
};

/** On a phone, stats stack in one column. */
export const OnMobile: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  args: { children: exampleStats },
  play: async ({ canvasElement }) => {
    const stats = [...canvasElement.querySelectorAll('dl > div')];
    const firstBox = stats[0].getBoundingClientRect();
    const secondBox = stats[1].getBoundingClientRect();
    await expect(secondBox.top).toBeGreaterThan(firstBox.bottom);
    await expect(secondBox.left).toBe(firstBox.left);
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
      document.documentElement.clientWidth
    );
  },
};
