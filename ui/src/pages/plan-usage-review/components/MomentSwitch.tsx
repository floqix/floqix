import { TabStyles } from '@/components/common/lib/tabStyles';
import { UsageStory } from '../lib/usageStory';
import type { UsageMoment } from '../lib/usageStory';

// The line over a demo: what to try (hint), in grey, and the moments of the made-up
// account's week it can show (see UsageStory.MOMENTS), drawn as the app's tabs across a
// grey track, the one shown (moment) white. Picking another reports it through onChange.
// Screen readers hear them as a group of radio buttons.
interface MomentSwitchProps {
  hint: string;
  moment: UsageMoment;
  onChange: (moment: UsageMoment) => void;
}

export function MomentSwitch({ hint, moment, onChange }: MomentSwitchProps) {
  function handlePick(picked: UsageMoment) {
    onChange(picked);
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <p className="min-w-0 flex-1 text-small text-muted-foreground">{hint}</p>
      <div role="radiogroup" aria-label="Moment to show" className={`${TabStyles.LIST} grid-cols-3`}>
        {UsageStory.MOMENTS.map((choice) => (
          <button
            key={choice.moment}
            type="button"
            role="radio"
            aria-checked={choice.moment === moment}
            data-state={choice.moment === moment ? 'active' : 'inactive'}
            onClick={() => handlePick(choice.moment)}
            className={`${TabStyles.TAB} px-3 whitespace-nowrap`}
          >
            {choice.label}
          </button>
        ))}
      </div>
    </div>
  );
}
