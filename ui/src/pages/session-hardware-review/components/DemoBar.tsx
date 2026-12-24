import type { SessionName } from '@/pages/session-hardware-review/lib/session-simulation/sessionScripts';
import { DemoChoice } from './DemoChoice';

// The side panel's widths a demo can take, in px: as narrow as the panel goes, as wide as
// it starts, and wide (see ChatSidePanel).
const WIDTHS = [340, 500, 700];

// The simulated sessions a demo can show (see SessionScripts).
const SESSIONS: { value: SessionName; words: string }[] = [
  { value: 'quiet', words: 'Quiet' },
  { value: 'busy', words: '3 agents' },
  { value: 'many', words: '14 agents' },
];

// The line over a demo: what to try (hint), in grey, then which simulated session it shows
// (session), which goes to onSessionChange, and the side panel's width (width), which goes
// to onWidthChange. In a narrow review the two settings wrap under the hint.
interface DemoBarProps {
  hint: string;
  session: SessionName;
  onSessionChange: (session: SessionName) => void;
  width: number;
  onWidthChange: (width: number) => void;
}

export function DemoBar({ hint, session, onSessionChange, width, onWidthChange }: DemoBarProps) {
  function handleSessionChange(value: string) {
    const picked = SESSIONS.find((each) => each.value === value);
    if (picked) onSessionChange(picked.value);
  }

  function handleWidthChange(value: string) {
    const picked = WIDTHS.find((each) => String(each) === value);
    if (picked) onWidthChange(picked);
  }

  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
      <p className="min-w-[200px] flex-1 text-small text-muted-foreground">{hint}</p>
      <DemoChoice label="Session" choices={SESSIONS} value={session} onChange={handleSessionChange} />
      <DemoChoice
        label="Panel width"
        choices={WIDTHS.map((each) => ({ value: String(each), words: `${each} px` }))}
        value={String(width)}
        onChange={handleWidthChange}
      />
    </div>
  );
}
