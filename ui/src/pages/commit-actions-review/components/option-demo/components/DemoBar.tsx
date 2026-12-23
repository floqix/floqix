import { Tabs } from 'radix-ui';
import { Checkbox } from '@/components/common/Checkbox';
import { TabStyles } from '@/components/common/lib/tabStyles';
import { DemoSettings } from '@/pages/commit-actions-review/lib/demoSettings';

// The line over a demo: what to try in it (hint), then the switches, which every demo
// shares (see DemoSettings): how wide the side panel is, whether the commits are pushed,
// and whether the panel has its coming tabs.
//
// Its look: the hint in 12px grey, then the widths as the app's tabs across the top and
// a checkbox for each of the others, 20px apart. In a narrow window the switches wrap
// under the hint.
interface DemoBarProps {
  hint: string;
}

export function DemoBar({ hint }: DemoBarProps) {
  const settings = DemoSettings.useDemoSettings();
  const { width, pushed, tabs } = settings.switches();

  function handleWidthChange(value: string) {
    settings.change({ width: Number(value) });
  }

  function handlePushedChange(checked: boolean | 'indeterminate') {
    settings.change({ pushed: checked === true });
  }

  function handleTabsChange(checked: boolean | 'indeterminate') {
    settings.change({ tabs: checked === true });
  }

  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-small text-muted-foreground">
      <p className="min-w-[240px] flex-1">{hint}</p>
      <div className="flex items-center gap-2">
        Panel width
        <Tabs.Root value={String(width)} onValueChange={handleWidthChange}>
          <Tabs.List aria-label="Panel width" className={`w-[180px] grid-cols-3 ${TabStyles.LIST}`}>
            {DemoSettings.WIDTHS.map((each) => (
              <Tabs.Trigger key={each} value={String(each)} className={TabStyles.TAB}>
                <span className="tabular-nums">{each}</span>
              </Tabs.Trigger>
            ))}
          </Tabs.List>
        </Tabs.Root>
      </div>
      <label className="flex cursor-pointer items-center gap-2">
        <Checkbox checked={pushed} onCheckedChange={handlePushedChange} />
        Pushed
      </label>
      <label className="flex cursor-pointer items-center gap-2">
        <Checkbox checked={tabs} onCheckedChange={handleTabsChange} />
        The panel’s new tabs
      </label>
    </div>
  );
}
