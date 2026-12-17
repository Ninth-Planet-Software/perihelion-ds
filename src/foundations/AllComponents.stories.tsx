import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Button } from '@components/Button/Button';
import { Card } from '@components/Card/Card';
import styles from './AllComponents.module.css';

// Every component on one page, following the Theme and Brand toolbar menus.
// Add new components here as they're built. Modal is left out until its
// in-progress PR lands.

interface VariantProps {
  caption: string;
  children: React.ReactNode;
}

function Variant({ caption, children }: VariantProps) {
  return (
    <figure className={styles.variantFigure}>
      <figcaption className={styles.variantCaption}>{caption}</figcaption>
      {children}
    </figure>
  );
}

function AllComponents() {
  return (
    <div className={styles.allComponentsPage}>
      <h1>All components</h1>
      <p>Use the Theme and Brand toolbar menus to see every component in that combination.</p>

      <section className={styles.componentSection} aria-labelledby="button-heading">
        <h2 id="button-heading">Button</h2>
        <div className={styles.buttonRow}>
          <Variant caption="Default">
            <Button onClick={() => {}}>Default</Button>
          </Variant>
          <Variant caption="Primary">
            <Button.Primary onClick={() => {}}>Primary</Button.Primary>
          </Variant>
        </div>
      </section>

      <section className={styles.componentSection} aria-labelledby="card-heading">
        <h2 id="card-heading">Card</h2>
        <div className={styles.variantGrid}>
          <Variant caption="Basic">
            <Card>
              <Card.Title>Basic card</Card.Title>
              <Card.Content>Title and content only.</Card.Content>
            </Card>
          </Variant>
          <Variant caption="With icon, tag and status">
            <Card>
              <Card.Icon size="medium">★</Card.Icon>
              <Card.Tag>Featured</Card.Tag>
              <Card.Title>Full card</Card.Title>
              <Card.Content>All sub-components composed together.</Card.Content>
              <Card.Status>Published</Card.Status>
            </Card>
          </Variant>
          <Variant caption="As link (tab to it to see the accent line)">
            <Card url="https://example.com">
              <Card.Tag>External</Card.Tag>
              <Card.Title>Linked card</Card.Title>
              <Card.Content>Opens in a new tab.</Card.Content>
            </Card>
          </Variant>
        </div>
      </section>
    </div>
  );
}

const meta = {
  title: 'Overview/All Components',
  component: AllComponents,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof AllComponents>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Gallery: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 2, name: 'Button' })).toBeVisible();
    await expect(canvas.getByRole('heading', { level: 2, name: 'Card' })).toBeVisible();
    await expect(canvas.getAllByRole('button')).toHaveLength(2);
    await expect(canvas.getByRole('link', { name: /linked card/i })).toBeVisible();
  },
};
