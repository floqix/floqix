import type { ReactNode } from 'react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import type { AskKind } from '../lib/demoAsks';
import { DemoSwitch } from './DemoSwitch';

// The lines over a demo: what to try (hint), in grey, then which ask the card shows
// (ask; see DemoAsks), the demo's own switches (children), and at the right Start over,
// which brings the card back as it came (onStartOver).
interface DemoBarProps {
  hint: string;
  ask: AskKind;
  onAskChange: (ask: AskKind) => void;
  onStartOver: () => void;
  children?: ReactNode;
}

export function DemoBar({ hint, ask, onAskChange, onStartOver, children }: DemoBarProps) {
  function handleStartOver() {
    onStartOver();
  }

  return (
    <div className="flex flex-col gap-2.5">
      <p className="text-small text-muted-foreground">{hint}</p>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <DemoSwitch
          label="Claude asks to"
          options={[
            { value: 'edit', label: 'Edit CLAUDE.md' },
            { value: 'command', label: 'Run npm test' },
          ]}
          value={ask}
          onChange={onAskChange}
        />
        {children}
        <div className="ml-auto">
          <button type="button" onClick={handleStartOver} className={DIALOG_BUTTONS_SMALL.secondary}>
            Start over
          </button>
        </div>
      </div>
    </div>
  );
}
