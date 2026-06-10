import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Card } from './Card';

const meta = {
  component: Card,
  parameters: { layout: 'centered' },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: (
      <>
        <Card.Title>Card Title</Card.Title>
        <Card.Content>This is the card body content.</Card.Content>
      </>
    ),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Card Title')).toBeVisible();
    await expect(canvas.getByText('This is the card body content.')).toBeVisible();
  },
};

export const WithIcon: Story = {
  args: {
    children: (
      <>
        <Card.Icon>★</Card.Icon>
        <Card.Title>Card with Icon</Card.Title>
        <Card.Content>Icon appears above the title.</Card.Content>
      </>
    ),
  },
};

export const WithTag: Story = {
  args: {
    children: (
      <>
        <Card.Tag>New</Card.Tag>
        <Card.Title>Tagged Card</Card.Title>
        <Card.Content>This card has a tag.</Card.Content>
      </>
    ),
  },
};

export const WithStatus: Story = {
  args: {
    children: (
      <>
        <Card.Title>Card with Status</Card.Title>
        <Card.Content>Status shown below content.</Card.Content>
        <Card.Status>Active</Card.Status>
      </>
    ),
  },
};

export const AsLink: Story = {
  args: {
    url: 'https://example.com',
    children: (
      <>
        <Card.Title>Linked Card</Card.Title>
        <Card.Content>This card renders as an anchor tag.</Card.Content>
      </>
    ),
  },
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link');
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute('href', 'https://example.com');
    await expect(link).toHaveAttribute('target', '_blank');
  },
};

export const FullComposition: Story = {
  args: {
    children: (
      <>
        <Card.Icon size="medium">★</Card.Icon>
        <Card.Tag>Featured</Card.Tag>
        <Card.Title>Full Card</Card.Title>
        <Card.Content>All sub-components composed together.</Card.Content>
        <Card.Status>Published</Card.Status>
      </>
    ),
  },
};
