import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { computedTokenColor } from '@util/computedTokenColor';
import { Wizard, type WizardStep } from './Wizard';

const onComplete = fn();
const onCancel = fn();

/** A three-step wizard whose first step needs a name before Next works. */
function WizardExample({ withCancel = false }: { withCancel?: boolean }) {
  const [name, setName] = useState('');
  const [showError, setShowError] = useState(false);
  const steps: WizardStep[] = [
    {
      label: 'Job',
      content: (
        <label style={{ display: 'flex', flexDirection: 'column' }}>
          Job title
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          {showError && <span>Enter a job title</span>}
        </label>
      ),
      validate: () => {
        setShowError(name === '');
        return name !== '';
      },
    },
    { label: 'Company', content: <p>Company details</p> },
    { label: 'Rating', content: <p>How interested are you?</p> },
  ];
  return (
    <Wizard
      steps={steps}
      onComplete={onComplete}
      onCancel={withCancel ? onCancel : undefined}
      finishLabel="Save job"
    />
  );
}

const meta = {
  component: Wizard,
  parameters: { layout: 'padded' },
  args: { steps: [], onComplete },
  render: () => <WizardExample />,
  beforeEach: () => {
    onComplete.mockClear();
    onCancel.mockClear();
  },
} satisfies Meta<typeof Wizard>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Next moves on once the step is valid; the progress list marks steps done
 * and current. The last step's button finishes.
 */
export const Default: Story = {
  play: async ({ canvas }) => {
    const progress = canvas.getByRole('list', { name: 'Progress' });
    const items = within(progress).getAllByRole('listitem');
    await expect(items).toHaveLength(3);
    await expect(items[0]).toHaveAttribute('aria-current', 'step');
    await expect(
      canvas.getByRole('region', { name: 'Step 1 of 3: Job' })
    ).toBeInTheDocument();
    // Nothing to go back to yet.
    await expect(canvas.queryByRole('button', { name: 'Back' })).toBeNull();

    // Next is blocked until the step is valid.
    await userEvent.click(canvas.getByRole('button', { name: 'Next' }));
    await expect(canvas.getByText('Enter a job title')).toBeInTheDocument();
    await expect(items[0]).toHaveAttribute('aria-current', 'step');

    await userEvent.type(canvas.getByLabelText(/Job title/), 'Designer');
    await userEvent.click(canvas.getByRole('button', { name: 'Next' }));
    const companyStep = canvas.getByRole('region', {
      name: 'Step 2 of 3: Company',
    });
    // Focus moves to the new step, so screen readers announce it.
    await expect(companyStep).toHaveFocus();
    await expect(items[1]).toHaveAttribute('aria-current', 'step');
    // The current marker is the solid accent.
    const marker = items[1].querySelector('[aria-hidden="true"]')!;
    await expect(getComputedStyle(marker).backgroundColor).toBe(
      computedTokenColor('--accent-bg-color')
    );

    await userEvent.click(canvas.getByRole('button', { name: 'Next' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Save job' }));
    await expect(onComplete).toHaveBeenCalledOnce();
  },
};

/** Done steps are buttons, to go back to them. Later steps aren't, so each is validated on the way. */
export const RevisitSteps: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('button', { name: /Company/ })).toBeNull();
    await userEvent.type(canvas.getByLabelText(/Job title/), 'Designer');
    await userEvent.click(canvas.getByRole('button', { name: 'Next' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Next' }));

    const jobButton = canvas.getByRole('button', { name: 'Job (done)' });
    await userEvent.click(jobButton);
    await expect(
      canvas.getByRole('region', { name: 'Step 1 of 3: Job' })
    ).toHaveFocus();
    // What was typed is kept.
    await expect(canvas.getByLabelText(/Job title/)).toHaveValue('Designer');

    await userEvent.click(canvas.getByRole('button', { name: 'Next' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Back' }));
    await expect(
      canvas.getByRole('region', { name: 'Step 1 of 3: Job' })
    ).toHaveFocus();
  },
};

/** With onCancel, a Cancel button. */
export const WithCancel: Story = {
  render: () => <WizardExample withCancel />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Cancel' }));
    await expect(onCancel).toHaveBeenCalledOnce();
  },
};

/** On a phone, the progress list wraps and the buttons stay reachable. */
export const Mobile: Story = {
  globals: { viewport: { value: 'mobile2', isRotated: false } },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(
      canvasElement.clientWidth
    );
  },
};
