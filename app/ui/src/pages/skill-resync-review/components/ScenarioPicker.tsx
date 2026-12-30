import { Pencil } from '@mynaui/icons-react';
import { RadioGroup } from 'radix-ui';
import { PageButtons } from '@/components/common/lib/pageButtons';
import type { DemoScenario } from '../lib/demo-scenario/demoScenario';
import { DemoScenarios } from '../lib/demo-scenario/demoScenarios';

// What a demo starts from, over it and not part of the design: a row of radio buttons drawn as a
// page's tabs are, each of which starts the demo again (onPick), and a button that does as if you
// had just edited code-review's SKILL.md (onEdit), which can't be pressed while anything syncs
// (busy). They wrap where the demo is narrow.
interface ScenarioPickerProps {
  picked: DemoScenario;
  busy: boolean;
  onPick: (scenario: DemoScenario) => void;
  onEdit: () => void;
}

export function ScenarioPicker({ picked, busy, onPick, onEdit }: ScenarioPickerProps) {
  function handleValueChange(label: string) {
    const scenario = DemoScenarios.of(label);
    if (scenario) onPick(scenario);
  }

  function handleEdit() {
    onEdit();
  }

  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
      <RadioGroup.Root value={picked.label} onValueChange={handleValueChange} aria-label="Start the demo from" className="flex flex-wrap gap-0.5 rounded-lg bg-secondary p-0.5">
        {DemoScenarios.ALL.map((scenario) => (
          <RadioGroup.Item
            key={scenario.label}
            value={scenario.label}
            className="h-6 cursor-pointer rounded-md px-2 text-small font-medium outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-[state=checked]:bg-card data-[state=checked]:text-foreground data-[state=checked]:shadow-elevation-sm data-[state=unchecked]:text-muted-foreground data-[state=unchecked]:hover:text-foreground"
          >
            {scenario.label}
          </RadioGroup.Item>
        ))}
      </RadioGroup.Root>
      <button type="button" disabled={busy} title="As if you had just edited its SKILL.md" onClick={handleEdit} className={busy ? PageButtons.QUIET_SM_UNAVAILABLE : PageButtons.QUIET_SM}>
        <Pencil size={14} aria-hidden="true" />
        Edit code-review
      </button>
    </div>
  );
}
