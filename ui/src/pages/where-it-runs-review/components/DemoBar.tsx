import { Tabs } from 'radix-ui';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { TabStyles } from '@/components/common/lib/tabStyles';

// The line over a demo: what to try in it (hint), in grey; whether it shows New project
// for someone who has added nothing yet or some containers and hosts (someAdded), which
// its two tabs switch (onSomeAddedChange); and Start over, which puts it back on its
// first step (onStartOver).
//
// Its look: the hint in 12px grey, filling the line; the tabs as the app draws its tabs
// (see TabStyles), 240px wide; and Start over, a page's small grey button.
interface DemoBarProps {
  hint: string;
  someAdded: boolean;
  onSomeAddedChange: (someAdded: boolean) => void;
  onStartOver: () => void;
}

export function DemoBar({ hint, someAdded, onSomeAddedChange, onStartOver }: DemoBarProps) {
  function handleAddedChange(value: string) {
    onSomeAddedChange(value === 'some');
  }

  function handleStartOver() {
    onStartOver();
  }

  return (
    <div className="flex items-center gap-4">
      <p className="min-w-0 flex-1 text-small text-muted-foreground">{hint}</p>
      <Tabs.Root value={someAdded ? 'some' : 'none'} onValueChange={handleAddedChange}>
        <Tabs.List aria-label="What has been added" className={`w-[240px] grid-cols-2 ${TabStyles.LIST}`}>
          <Tabs.Trigger value="none" className={TabStyles.TAB}>
            Nothing added
          </Tabs.Trigger>
          <Tabs.Trigger value="some" className={TabStyles.TAB}>
            Some added
          </Tabs.Trigger>
        </Tabs.List>
      </Tabs.Root>
      <button type="button" onClick={handleStartOver} className={DIALOG_BUTTONS_SMALL.secondary}>
        Start over
      </button>
    </div>
  );
}
