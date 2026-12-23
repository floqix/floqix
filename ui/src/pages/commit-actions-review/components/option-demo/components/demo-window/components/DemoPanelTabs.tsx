import { Activity, GitCommit } from '@mynaui/icons-react';
import { DemoTooltip } from '@/pages/commit-actions-review/components/DemoTooltip';

// The look of the panel's own button (see SidePanelToggle), which the coming tabs share.
// Kept whole for Tailwind to find.
const QUIET =
  'relative isolate inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none select-none transition-colors duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] before:pointer-events-none before:absolute before:inset-1 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-none before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:text-foreground hover:before:inset-0 hover:before:opacity-100 hover:before:transition-[inset] focus-visible:text-foreground focus-visible:before:inset-0 focus-visible:before:opacity-100 focus-visible:before:transition-[inset] active:before:inset-0 active:before:bg-interactive-active active:before:opacity-100 aria-pressed:text-foreground aria-pressed:before:inset-0 aria-pressed:before:bg-interactive-active aria-pressed:before:opacity-100 motion-reduce:transition-none motion-reduce:before:inset-0 motion-reduce:before:transition-none!';

// The side panel's tabs that are on their way, drawn as the user picked them: Artifacts,
// open, and Performance, as quiet 28px icon buttons beside the panel's button. They're
// here for the room they take from a commit's top row, and do nothing.
export function DemoPanelTabs() {
  return (
    <div className="flex items-center gap-0.5">
      <DemoTooltip words="Artifacts">
        <button type="button" aria-label="Artifacts" aria-pressed="true" className={QUIET}>
          <GitCommit size={14} aria-hidden="true" />
        </button>
      </DemoTooltip>
      <DemoTooltip words="Performance">
        <button type="button" aria-label="Performance" aria-pressed="false" className={QUIET}>
          <Activity size={14} aria-hidden="true" />
        </button>
      </DemoTooltip>
    </div>
  );
}
