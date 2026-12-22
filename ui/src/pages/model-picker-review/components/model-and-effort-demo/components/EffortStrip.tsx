import { Tabs } from 'radix-ui';
import { TabStyles } from '@/components/common/lib/tabStyles';
import { MaxWarning } from '@/pages/model-picker-review/components/MaxWarning';
import { DemoModels } from '@/pages/model-picker-review/lib/demoModels';
import type { DemoEffort } from '@/pages/model-picker-review/lib/interfaces/DemoEffort';
import type { DemoModel } from '@/pages/model-picker-review/lib/interfaces/DemoModel';

// The strip's columns, one for each level the model has: four for Opus 4.6, which has no
// Extra high, and five for the rest.
const COLUMNS: Record<number, string> = { 4: 'grid-cols-4', 5: 'grid-cols-5' };

// The effort levels at the foot of the model menu, under a small grey heading: the
// levels the picked model has (model), as a strip of tabs drawn as the Performance
// page's (see TabStyles), with the level in use (effort) white, and under the strip what
// that level is for, after the amber triangle at Max. Clicking a level hands its value to
// onPick and leaves the menu open. A model with no levels says so in place of the strip.
interface EffortStripProps {
  model: DemoModel;
  effort: DemoEffort | undefined;
  onPick: (value: string) => void;
}

export function EffortStrip({ model, effort, onPick }: EffortStripProps) {
  const levels = DemoModels.levelsOf(model);

  return (
    <div className="flex flex-col gap-1.5 px-1 pb-1">
      <p className="px-1 pt-1.5 text-micro-wide text-passive">Effort</p>
      {effort ? (
        <>
          <Tabs.Root value={effort.value} onValueChange={onPick}>
            <Tabs.List aria-label="Effort level" className={`${COLUMNS[levels.length] ?? 'grid-cols-5'} ${TabStyles.LIST}`}>
              {levels.map((level) => (
                <Tabs.Trigger key={level.value} value={level.value} className={TabStyles.TAB}>
                  {level.name}
                </Tabs.Trigger>
              ))}
            </Tabs.List>
          </Tabs.Root>
          <p className="flex items-center gap-1 px-1 text-caption text-muted-foreground">
            {effort.value === 'max' && <MaxWarning />}
            {effort.description}
          </p>
        </>
      ) : (
        <p className="px-1 text-caption text-muted-foreground">{model.name} has no effort levels.</p>
      )}
    </div>
  );
}
