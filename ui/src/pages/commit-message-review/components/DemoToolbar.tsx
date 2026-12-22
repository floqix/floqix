import { Tabs } from 'radix-ui';
import { Checkbox } from '@/components/common/Checkbox';
import { TabStyles } from '@/components/common/lib/tabStyles';

// The widths a demo's side panel can take, in px: the narrowest the panel goes, the width
// it starts at, and a wide one.
const WIDTHS = [340, 500, 700];

// The switches over a demo: how wide its side panel is (width), and whether the lines of
// each paragraph of a commit's body are joined (joined), as git wraps them at 72
// characters. A pick hands over to onWidthChange or onJoinedChange.
//
// Its look: the app's tabs across the top for the widths, as the Performance page's, and
// a checkbox, each with its 12px grey label, 24px apart.
interface DemoToolbarProps {
  width: number;
  joined: boolean;
  onWidthChange: (width: number) => void;
  onJoinedChange: (joined: boolean) => void;
}

export function DemoToolbar({ width, joined, onWidthChange, onJoinedChange }: DemoToolbarProps) {
  function handleWidthChange(value: string) {
    onWidthChange(Number(value));
  }

  function handleJoinedChange(checked: boolean | 'indeterminate') {
    onJoinedChange(checked === true);
  }

  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
      <div className="flex items-center gap-2">
        <span className="text-small text-muted-foreground">Panel width</span>
        <Tabs.Root value={String(width)} onValueChange={handleWidthChange}>
          <Tabs.List aria-label="Panel width" className={`w-[204px] grid-cols-3 ${TabStyles.LIST}`}>
            {WIDTHS.map((each) => (
              <Tabs.Trigger key={each} value={String(each)} className={TabStyles.TAB}>
                <span className="tabular-nums">{each}</span>
              </Tabs.Trigger>
            ))}
          </Tabs.List>
        </Tabs.Root>
      </div>
      <label className="flex cursor-pointer items-center gap-2 text-small text-muted-foreground">
        <Checkbox checked={joined} onCheckedChange={handleJoinedChange} />
        Join the lines of each paragraph, which git wraps at 72 characters
      </label>
    </div>
  );
}
