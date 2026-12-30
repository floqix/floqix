import type { ReactNode } from 'react';
import { DangerTriangle } from '@mynaui/icons-react';
import { Tabs } from 'radix-ui';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { TabStyles } from '@/components/common/lib/tabStyles';

// The Skills page around its list, as the page draws it once it lists only what you've added: its
// title, the line under it, Add skills, and its three tabs, over the list (children), in the app's
// column. In a demo, Add skills and the other tabs do nothing. With attention, the Skills tab has
// the triangle that the MCP servers tab has while a server needs you.
interface SkillsPageShellProps {
  attention?: boolean;
  children: ReactNode;
}

export function SkillsPageShell({ attention = false, children }: SkillsPageShellProps) {
  return (
    <div className="h-full min-w-0 flex-1 overflow-y-auto pr-8.5 pl-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-gutter:stable] [scrollbar-width:thin]">
      <div className="centre-column flex flex-col gap-6 pt-6 pb-8">
        <header className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 gap-y-1">
          <h1 className="text-heading text-foreground">Skills</h1>
          <button type="button" className={PageButtons.PRIMARY_SM}>
            Add skills
          </button>
          <p className="col-span-2 text-control text-pretty text-muted-foreground">Skills you've found on your local machine, each a folder with a SKILL.md in it.</p>
        </header>
        <div className="flex flex-col gap-4">
          <Tabs.Root value="skills">
            <Tabs.List aria-label="What the page lists" className={`w-fit max-w-full grid-cols-3 ${TabStyles.LIST}`}>
              <Tabs.Trigger value="skills" aria-label={attention ? 'Skills, some are out of sync' : undefined} className={`min-w-0 px-3 ${TabStyles.TAB}`}>
                <span className="flex min-w-0 items-center justify-center gap-1.5">
                  <span className="truncate">Skills</span>
                  {attention && <DangerTriangle size={14} aria-hidden="true" className="shrink-0 text-warning" />}
                </span>
              </Tabs.Trigger>
              <Tabs.Trigger value="servers" disabled className={`min-w-0 px-3 ${TabStyles.TAB}`}>
                <span className="block truncate">MCP servers</span>
              </Tabs.Trigger>
              <Tabs.Trigger value="plugins" disabled className={`min-w-0 px-3 ${TabStyles.TAB}`}>
                <span className="block truncate">Plugins</span>
              </Tabs.Trigger>
            </Tabs.List>
          </Tabs.Root>
          {children}
        </div>
      </div>
    </div>
  );
}
