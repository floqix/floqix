import { Tabs } from 'radix-ui';
import { TabStyles } from '@/components/common/lib/tabStyles';
import type { DemoTextBox, Situation } from '../../../lib/demoTextBox';

const SITUATIONS: { value: Situation; name: string }[] = [
  { value: 'empty', name: 'Empty box' },
  { value: 'draft', name: 'Text in the box' },
  { value: 'working', name: 'Claude at work' },
  { value: 'first-use', name: 'First time' },
  { value: 'no-microphone', name: 'No microphone' },
];

// The situations to try a demo's text box (box) in, as tabs across the top of the demo,
// drawn as the app's are. Each starts the demo over.
interface SituationTabsProps {
  box: DemoTextBox;
}

export function SituationTabs({ box }: SituationTabsProps) {
  // Radix hands back the value of the tab picked, one of the situations.
  function handleValueChange(value: string) {
    const picked = SITUATIONS.find((each) => each.value === value);
    if (picked) box.startFrom(picked.value);
  }

  return (
    <Tabs.Root value={box.situation()} onValueChange={handleValueChange}>
      <Tabs.List aria-label="Try it with" className={`${TabStyles.LIST} w-full max-w-3xl grid-cols-5`}>
        {SITUATIONS.map((each) => (
          <Tabs.Trigger key={each.value} value={each.value} className={TabStyles.TAB}>
            {each.name}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
    </Tabs.Root>
  );
}
