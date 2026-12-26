import { Activity, GitCommit, GitDiff } from '@mynaui/icons-react';
import { Tabs, Tooltip } from 'radix-ui';

// The tabs, in order, with Changes first, so the two the app has stay where they are.
const TABS = [
  { value: 'changes', name: 'Changes', Icon: GitDiff },
  { value: 'artifacts', name: 'Artifacts', Icon: GitCommit },
  { value: 'performance', name: 'Performance', Icon: Activity },
] as const;

// The look of the app's own (see SidePanelTabs).
const QUIET =
  'relative isolate inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none select-none transition-colors duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] before:pointer-events-none before:absolute before:inset-1 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-none before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:text-foreground hover:before:inset-0 hover:before:opacity-100 hover:before:transition-[inset] focus-visible:text-foreground focus-visible:before:inset-0 focus-visible:before:opacity-100 focus-visible:before:transition-[inset] active:before:inset-0 active:before:bg-interactive-active active:before:opacity-100 aria-selected:text-foreground aria-selected:before:inset-0 aria-selected:before:bg-interactive-active aria-selected:before:opacity-100 motion-reduce:transition-none motion-reduce:before:inset-0 motion-reduce:before:transition-none!';

// The side panel's tabs, drawn as the app's are, in the panel's corner, with Changes in the
// option that has it (hasChanges). While something new is in Artifacts that you haven't seen
// (news), its icon has a 6px blue dot, and its name says so.
interface DemoTabsProps {
  hasChanges: boolean;
  news: boolean;
}

export function DemoTabs({ hasChanges, news }: DemoTabsProps) {
  return (
    <Tooltip.Provider delayDuration={400} disableHoverableContent>
      <Tabs.List aria-label="Side panel tabs" className="flex items-center gap-0.5">
        {TABS.filter(({ value }) => hasChanges || value !== 'changes').map(({ value, name, Icon }) => {
          const isNew = news && value === 'artifacts';
          const label = isNew ? `${name}, with something new` : name;
          return (
            <Tooltip.Root key={value}>
              <Tooltip.Trigger asChild>
                <Tabs.Trigger value={value} aria-label={label} className={QUIET}>
                  <Icon size={14} aria-hidden="true" />
                  {isNew && <span aria-hidden="true" className="absolute top-1 right-1 size-1.5 rounded-full bg-accent-blue" />}
                </Tabs.Trigger>
              </Tooltip.Trigger>
              <Tooltip.Portal>
                <Tooltip.Content
                  side="bottom"
                  sideOffset={4}
                  className="pointer-events-none z-50 flex w-fit origin-(--radix-tooltip-content-transform-origin) animate-in items-center gap-2 rounded-md bg-popover px-3 py-1.5 text-small text-foreground shadow-popover fade-in-0 zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95"
                >
                  {label}
                  <Tooltip.Arrow className="z-50 size-2.5 translate-y-[calc(-50%_-_2px)] rotate-45 rounded-[2px] bg-popover fill-popover" />
                </Tooltip.Content>
              </Tooltip.Portal>
            </Tooltip.Root>
          );
        })}
      </Tabs.List>
    </Tooltip.Provider>
  );
}
