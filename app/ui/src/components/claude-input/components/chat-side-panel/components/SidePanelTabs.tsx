import { Activity, GitCommit, GitDiff } from '@mynaui/icons-react';
import { Tabs, Tooltip } from 'radix-ui';

// The side panel's tabs, in order, each with the value ChatSidePanel opens it by, its
// name and its icon. Changes, which isn't there from the start, goes before the others, so
// they stay where they are as it comes.
const TABS = [
  { value: 'changes', name: 'Changes', Icon: GitDiff },
  { value: 'artifacts', name: 'Artifacts', Icon: GitCommit },
  { value: 'performance', name: 'Performance', Icon: Activity },
] as const;

// The look of the panel's own button (see SidePanelToggle), with the open tab in place of
// its pressed state. The open tab is told by aria-selected rather than data-state, as the
// tooltip around a tab sets data-state to its own. Kept whole for Tailwind to find.
const QUIET =
  'relative isolate inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none select-none transition-colors duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] before:pointer-events-none before:absolute before:inset-1 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-none before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:text-foreground hover:before:inset-0 hover:before:opacity-100 hover:before:transition-[inset] focus-visible:text-foreground focus-visible:before:inset-0 focus-visible:before:opacity-100 focus-visible:before:transition-[inset] active:before:inset-0 active:before:bg-interactive-active active:before:opacity-100 aria-selected:text-foreground aria-selected:before:inset-0 aria-selected:before:bg-interactive-active aria-selected:before:opacity-100 motion-reduce:transition-none motion-reduce:before:inset-0 motion-reduce:before:transition-none!';

// The side panel's tabs, as quiet icon buttons in the panel's top right corner, beside its
// button, as the user picked from a design review: a commit for Artifacts, what Claude made,
// and a pulse for Performance, the session's CPU and memory usage; and before them, as they
// picked from another, once Claude has asked to change a file (hasChanges), a diff for
// Changes. A screen reader hears each by its name, and a tooltip under it says the name too.
// The arrow keys move between them, and a tab opens as it gets the focus.
//
// While Artifacts has something new that you haven't seen (news), as when Claude reported it
// while you read a change that waits for your answer, its icon has a dot, and its name says so.
//
// Its look: 28px buttons 2px apart, drawn as the panel's button is: the icon 14px and
// grey, turning near-black over 200ms as you point at it; a fill 4px inside the button
// shows at once and grows to its edge over 150ms; the open tab keeps the 7% fill, at full
// size, with its icon near-black, as the panel's button does while the panel is open. The dot
// is 6px, in the accent blue, at the icon's top right. The tooltip shows after 400ms, or at
// once with keyboard focus, drawn as the app's tooltips are.
interface SidePanelTabsProps {
  hasChanges: boolean;
  news: boolean;
}

export function SidePanelTabs({ hasChanges, news }: SidePanelTabsProps) {
  const tabs = TABS.filter(({ value }) => hasChanges || value !== 'changes').map((tab) => {
    const isNew = news && tab.value === 'artifacts';
    return { ...tab, isNew, label: isNew ? `${tab.name}, with something new` : tab.name };
  });

  return (
    <Tooltip.Provider delayDuration={400} disableHoverableContent>
      <Tabs.List aria-label="Side panel tabs" className="flex items-center gap-0.5">
        {tabs.map((tab) => (
          <Tooltip.Root key={tab.value}>
            <Tooltip.Trigger asChild>
              <Tabs.Trigger value={tab.value} aria-label={tab.label} className={QUIET}>
                <tab.Icon size={14} aria-hidden="true" />
                {tab.isNew && <span aria-hidden="true" className="absolute top-1 right-1 size-1.5 rounded-full bg-accent-blue" />}
              </Tabs.Trigger>
            </Tooltip.Trigger>
            <Tooltip.Portal>
              <Tooltip.Content
                side="bottom"
                sideOffset={4}
                className="pointer-events-none z-50 flex w-fit origin-(--radix-tooltip-content-transform-origin) animate-in items-center gap-2 rounded-md bg-popover px-3 py-1.5 text-small text-foreground shadow-popover fade-in-0 zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95"
              >
                {tab.label}
                <Tooltip.Arrow className="z-50 size-2.5 translate-y-[calc(-50%_-_2px)] rotate-45 rounded-[2px] bg-popover fill-popover" />
              </Tooltip.Content>
            </Tooltip.Portal>
          </Tooltip.Root>
        ))}
      </Tabs.List>
    </Tooltip.Provider>
  );
}
