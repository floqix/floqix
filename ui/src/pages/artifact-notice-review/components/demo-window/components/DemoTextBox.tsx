import type { ReactNode } from 'react';
import { ArrowUp, ChevronDown } from '@mynaui/icons-react';
import { MANUAL_MODE } from '@/components/claude-input/components/text-box/components/permission-mode-picker/components/ManualOption';
import { ContextMeter } from '@/components/claude-input/components/text-box/components/context-meter/ContextMeter';
import { AddButton } from '@/components/common/AddButton';

const ManualIcon = MANUAL_MODE.icon;

// The demo chat's text box, drawn as the app draws it but still: its hint, and its row
// of tools, with the +, the context meter, a tenth full, then where the agents and
// commands pills go (afterPills), the model, the mode and the send button.
interface DemoTextBoxProps {
  afterPills?: ReactNode;
}

export function DemoTextBox({ afterPills }: DemoTextBoxProps) {
  return (
    <div className="mx-auto w-full max-w-[540px] px-4 pb-3">
      <div className="rounded-[18px] border border-border bg-card">
        <p className="px-4 pt-3 pb-1 text-prompt text-passive">Message the agent</p>
        <div className="flex items-center gap-1.5 px-3 pb-3">
          <div className="flex min-w-0 flex-1 items-center gap-0.5">
            <AddButton />
            <ContextMeter context={{ used: 104_000, window: 1_000_000 }} />
            {afterPills}
            <p className="flex h-7 min-w-0 shrink items-center gap-1 px-2 text-control whitespace-nowrap text-muted-foreground">
              <span className="min-w-0 truncate">
                Opus 5.5<span className="ml-1 text-passive">High</span>
              </span>
            </p>
          </div>
          <span className="flex h-7 shrink-0 items-center gap-1 px-2 text-control text-muted-foreground">
            <ManualIcon size={14} aria-hidden="true" />
            Manual
            <ChevronDown size={12} aria-hidden="true" />
          </span>
          <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full border border-button-edge bg-button text-on-dark opacity-50 [--button-color:var(--color-primary)]">
            <ArrowUp size={14} aria-hidden="true" />
          </span>
        </div>
      </div>
    </div>
  );
}
