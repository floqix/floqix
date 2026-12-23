import { DemoChoice } from './DemoChoice';

// The side panel's widths a demo can take, in px: as narrow as the panel goes, as wide as
// it starts, and wide (see ChatSidePanel).
const WIDTHS = [340, 500, 700];

// How many tabs a demo can show: the two the panel gets now, or the six of the app's
// planned layout (see PanelTabs).
const COUNTS = [
  { value: 'now', words: '2 now' },
  { value: 'planned', words: '6 planned' },
];

// The line over a demo: what to try (hint), in grey, then how many tabs it shows (count),
// which goes to onCountChange, and the side panel's width (width), which goes to
// onWidthChange. In a narrow review the two settings wrap under the hint.
interface DemoBarProps {
  hint: string;
  count: 'now' | 'planned';
  onCountChange: (count: 'now' | 'planned') => void;
  width: number;
  onWidthChange: (width: number) => void;
}

export function DemoBar({ hint, count, onCountChange, width, onWidthChange }: DemoBarProps) {
  function handleCountChange(value: string) {
    onCountChange(value === 'planned' ? 'planned' : 'now');
  }

  function handleWidthChange(value: string) {
    const picked = WIDTHS.find((each) => String(each) === value);
    if (picked) onWidthChange(picked);
  }

  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
      <p className="min-w-[200px] flex-1 text-small text-muted-foreground">{hint}</p>
      <DemoChoice label="Tabs" choices={COUNTS} value={count} onChange={handleCountChange} />
      <DemoChoice
        label="Panel width"
        choices={WIDTHS.map((each) => ({ value: String(each), words: `${each} px` }))}
        value={String(width)}
        onChange={handleWidthChange}
      />
    </div>
  );
}
