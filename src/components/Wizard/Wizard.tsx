import { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import clsx from 'clsx';
import styles from './Wizard.module.css';
import { Button } from '@components/Button/Button';
import { Icon } from '@components/Icon/Icon';

export interface WizardStep {
  /** A short name, shown in the progress list. */
  label: string;
  content: React.ReactNode;
  /**
   * Runs on Next (or Finish). Return false to stay on this step, e.g. after
   * showing the errors that stop it.
   */
  validate?: () => boolean;
}

interface WizardProps {
  steps: WizardStep[];
  /** Called on Finish, once the last step validates. */
  onComplete: () => void;
  /** Adds a Cancel button that calls this. */
  onCancel?: () => void;
  /** Labels the last step's button. Default "Finish". */
  finishLabel?: string;
  /** Names the progress list for screen readers. Default "Progress". */
  progressLabel?: string;
}

/**
 * Steps one at a time, with a numbered progress list. Earlier steps can be
 * revisited from the list; later ones are reached with Next, so each step
 * is validated on the way.
 */
function Wizard({
  steps,
  onComplete,
  onCancel,
  finishLabel = 'Finish',
  progressLabel = 'Progress',
}: WizardProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const panelRef = useRef<HTMLElement>(null);
  const hasMoved = useRef(false);
  const currentStep = steps[currentIndex];
  const isFirst = currentIndex === 0;
  const isLast = currentIndex === steps.length - 1;

  // After moving between steps, focus the new step so screen readers hear
  // its name and keyboard users start at its top. Not on first render.
  useEffect(() => {
    if (hasMoved.current) {
      panelRef.current?.focus();
    }
  }, [currentIndex]);

  if (!currentStep) {
    return null;
  }

  const goTo = (index: number) => {
    hasMoved.current = true;
    setCurrentIndex(index);
  };

  const goNext = () => {
    if (currentStep.validate && !currentStep.validate()) {
      return;
    }
    if (isLast) {
      onComplete();
    } else {
      goTo(currentIndex + 1);
    }
  };

  return (
    <div className={styles.wizard}>
      <ol className={styles.wizardProgress} aria-label={progressLabel}>
        {steps.map((step, index) => {
          const isDone = index < currentIndex;
          const isCurrent = index === currentIndex;
          const marker = (
            <span className={styles.wizardMarker} aria-hidden="true">
              {isDone ? <Icon icon={Check} size="sm" /> : index + 1}
            </span>
          );
          return (
            <li
              key={step.label}
              className={clsx(styles.wizardProgressItem, {
                [styles.wizardProgressDone]: isDone,
                [styles.wizardProgressCurrent]: isCurrent,
              })}
              aria-current={isCurrent ? 'step' : undefined}
            >
              {isDone ? (
                <button
                  type="button"
                  className={styles.wizardProgressButton}
                  onClick={() => goTo(index)}
                >
                  {marker}
                  {step.label}
                  <span className="visually-hidden"> (done)</span>
                </button>
              ) : (
                <span className={styles.wizardProgressText}>
                  {marker}
                  {step.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>

      <section
        ref={panelRef}
        tabIndex={-1}
        className={styles.wizardPanel}
        aria-label={`Step ${currentIndex + 1} of ${steps.length}: ${currentStep.label}`}
      >
        {currentStep.content}
      </section>

      <div className={styles.wizardActions}>
        {!isFirst && (
          <Button onClick={() => goTo(currentIndex - 1)}>Back</Button>
        )}
        <div className={styles.wizardActionsEnd}>
          {onCancel && <Button onClick={onCancel}>Cancel</Button>}
          <Button.Primary onClick={goNext}>
            {isLast ? finishLabel : 'Next'}
          </Button.Primary>
        </div>
      </div>
    </div>
  );
}

export { Wizard };
