import type { ReactNode } from 'react';
import { Tabs } from 'radix-ui';
import { SkillsPageTabs } from '@/components/skills-page/components/SkillsPageTabs';
import type { McpAttention } from '@/components/skills-page/lib/mcpServerLists';

// What the page says under its title on its MCP servers tab.
const LINE = 'MCP servers Claude has in every session, from your Claude Code settings and your claude.ai account.';

// A small copy of the Skills page on its MCP servers tab, for a demo to remove servers in:
// its title, the line under it and its tabs, with the mark while a server needs a look
// (attention), over the list (children); beside them, the details of the server picked,
// while one is (details); and over the foot of the list, what floats there (foot), such as
// the bar that offers Undo. The Skills tab does nothing here.
//
// Its look is the page's, in a box with the hairline edge and 10px corners, 580px tall,
// the list scrolling on its own, and what floats 16px over its foot, in the middle.
interface DemoFrameProps {
  attention: McpAttention | undefined;
  details?: ReactNode;
  foot?: ReactNode;
  children: ReactNode;
}

export function DemoFrame({ attention, details, foot, children }: DemoFrameProps) {
  return (
    <div className="flex h-[580px] overflow-hidden rounded-[10px] border border-border bg-background">
      <div className="relative flex min-w-0 flex-1 flex-col">
        <div className="min-h-0 flex-1 overflow-y-auto [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
          <div className="flex flex-col gap-6 px-4 pt-6 pb-16">
            <div className="flex flex-col gap-1 px-2">
              <p className="text-heading text-foreground">Skills</p>
              <p className="text-control text-pretty text-muted-foreground">{LINE}</p>
            </div>
            <Tabs.Root value="servers" className="flex flex-col gap-4">
              <SkillsPageTabs attention={attention} />
              <div className="flex flex-col gap-6">{children}</div>
            </Tabs.Root>
          </div>
        </div>
        {foot && <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center px-4">{foot}</div>}
      </div>
      {details}
    </div>
  );
}
