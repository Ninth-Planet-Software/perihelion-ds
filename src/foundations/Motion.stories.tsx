import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent } from 'storybook/test';
import { Button } from '@components/Button/Button';
import motionTokens from '../../tokens/global/motion.json';
import styles from './Motion.module.css';
import pageStyles from './DocsPage.module.css';
import tableStyles from './DocsTable.module.css';

// Documents durations and easing curves. Values are read from the token JSON.

interface MotionToken<Value> {
  $value: Value;
  $description: string;
}

const durationSteps = ['fast', 'base', 'slow', 'slower'] as const;
const easingSteps = ['standard', 'enter', 'exit', 'linear'] as const;

const durations = motionTokens.duration as unknown as Record<
  (typeof durationSteps)[number],
  MotionToken<string>
>;
const easings = motionTokens.easing as unknown as Record<
  (typeof easingSteps)[number],
  MotionToken<number[]>
>;

interface MotionSampleProps {
  duration: string;
  easing: string;
  isPlaying: boolean;
}

function MotionSample({ duration, easing, isPlaying }: MotionSampleProps) {
  const sampleProperties = {
    '--motion-sample-duration': `var(${duration})`,
    '--motion-sample-easing': `var(${easing})`,
  } as React.CSSProperties;
  return (
    <span className={styles.motionTrack} aria-hidden="true">
      <span
        className={`${styles.motionDot} ${isPlaying ? styles.motionDotPlaying : ''}`}
        style={sampleProperties}
        data-testid={`motion-sample-${duration}-${easing}`}
      />
    </span>
  );
}

function Motion() {
  const [isPlaying, setIsPlaying] = useState(false);
  return (
    <div className={pageStyles.docsPage}>
      <h1>Motion</h1>
      <p>
        Durations and easing curves for transitions. When someone sets their
        system to reduce motion, <code>global.css</code> sets every duration to{' '}
        <code>0s</code>, so changes happen instantly.
      </p>

      <div className={styles.motionControls}>
        <Button.Primary onClick={() => setIsPlaying((playing) => !playing)}>
          {isPlaying ? 'Reset samples' : 'Play samples'}
        </Button.Primary>
      </div>

      <section
        className={pageStyles.docsSection}
        aria-labelledby="duration-heading"
      >
        <h2 id="duration-heading">Durations</h2>
        <div className={tableStyles.tableScroller}>
          <table className={tableStyles.docsTable}>
            <caption className="visually-hidden">
              Duration tokens, shown with the standard easing
            </caption>
            <thead>
              <tr>
                <th scope="col">Token</th>
                <th scope="col">Value</th>
                <th scope="col">Use</th>
                <th scope="col">Sample (standard easing)</th>
              </tr>
            </thead>
            <tbody>
              {durationSteps.map((step) => (
                <tr key={step}>
                  <th scope="row">
                    <code>--duration-{step}</code>
                  </th>
                  <td>
                    <code>{durations[step].$value}</code>
                  </td>
                  <td>{durations[step].$description}</td>
                  <td>
                    <MotionSample
                      duration={`--duration-${step}`}
                      easing="--easing-standard"
                      isPlaying={isPlaying}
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
        aria-labelledby="easing-heading"
      >
        <h2 id="easing-heading">Easing</h2>
        <div className={tableStyles.tableScroller}>
          <table className={tableStyles.docsTable}>
            <caption className="visually-hidden">
              Easing tokens, shown with the slower duration
            </caption>
            <thead>
              <tr>
                <th scope="col">Token</th>
                <th scope="col">Value</th>
                <th scope="col">Use</th>
                <th scope="col">Sample (slower duration)</th>
              </tr>
            </thead>
            <tbody>
              {easingSteps.map((step) => (
                <tr key={step}>
                  <th scope="row">
                    <code>--easing-{step}</code>
                  </th>
                  <td>
                    <code>cubic-bezier({easings[step].$value.join(', ')})</code>
                  </td>
                  <td>{easings[step].$description}</td>
                  <td>
                    <MotionSample
                      duration="--duration-slower"
                      easing={`--easing-${step}`}
                      isPlaying={isPlaying}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

const meta = {
  title: 'Foundations/Motion',
  component: Motion,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Motion>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Overview: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('table')).toHaveLength(2);

    // Each sample uses its token's timing.
    const slowSample = canvas.getByTestId(
      'motion-sample---duration-slow---easing-standard'
    );
    await expect(getComputedStyle(slowSample).transitionDuration).toBe('0.25s');
    const exitSample = canvas.getByTestId(
      'motion-sample---duration-slower---easing-exit'
    );
    await expect(getComputedStyle(exitSample).transitionTimingFunction).toBe(
      'cubic-bezier(0.3, 0, 1, 1)'
    );

    // Playing moves every dot to the end of its track; the button then resets.
    const playButton = canvas.getByRole('button', { name: 'Play samples' });
    await userEvent.click(playButton);
    await expect(playButton).toHaveAccessibleName('Reset samples');
    await expect(getComputedStyle(slowSample).transform).not.toBe('none');
    await userEvent.click(playButton);
    await expect(playButton).toHaveAccessibleName('Play samples');
  },
};
