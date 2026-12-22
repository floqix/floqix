import { DangerCircle, DangerTriangle } from '@mynaui/icons-react';
import { Tabs } from 'radix-ui';
import { TabStyles } from '@/components/common/lib/tabStyles';
import type { McpAttention } from '@/components/skills-page/lib/mcpServerLists';

// The mark after "MCP servers" while a server of yours needs a look, as the Performance
// page marks a tab (see MonitorTab), so the colour is never the only sign: a red circle
// while one can't connect, and an orange triangle while one waits for you to sign in;
// and what it means, which screen readers hear after the tab's name.
const MARKS = {
  failed: { Icon: DangerCircle, tone: 'text-destructive', meaning: "a server can't connect" },
  'needs-sign-in': { Icon: DangerTriangle, tone: 'text-warning', meaning: 'a server needs you to sign in' },
};

// The Skills page's two tabs, across the top of its list, as the user picked from a design
// review: Skills, and MCP servers, with a mark after its name while a server of yours
// needs a look (attention). They go in the page's Radix Tabs, whose value is skills or
// servers.
//
// Its look: the app's tabs across the top (see TabStyles), as the Add a host popup and the
// Performance page have them, both as wide as the wider name, 12px in, 8px in from the
// page's edge, as the rows are; the mark 14px, 6px after the name. Where a skill's or a
// server's details leave the list too narrow for them, they narrow with it, each name on
// one line, cut short with an ellipsis.
interface SkillsPageTabsProps {
  attention: McpAttention | undefined;
}

export function SkillsPageTabs({ attention }: SkillsPageTabsProps) {
  const mark = attention ? MARKS[attention] : undefined;

  return (
    <Tabs.List aria-label="What the page lists" className={`mx-2 w-fit grid-cols-2 ${TabStyles.LIST}`}>
      <Tabs.Trigger value="skills" className={`min-w-0 px-3 ${TabStyles.TAB}`}>
        <span className="block truncate">Skills</span>
      </Tabs.Trigger>
      <Tabs.Trigger value="servers" aria-label={mark ? `MCP servers, ${mark.meaning}` : undefined} className={`min-w-0 px-3 ${TabStyles.TAB}`}>
        <span className="flex min-w-0 items-center justify-center gap-1.5">
          <span className="truncate">MCP servers</span>
          {mark && <mark.Icon size={14} aria-hidden="true" className={`shrink-0 ${mark.tone}`} />}
        </span>
      </Tabs.Trigger>
    </Tabs.List>
  );
}
