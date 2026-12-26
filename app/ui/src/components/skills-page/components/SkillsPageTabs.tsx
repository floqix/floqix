import { DangerCircle, DangerTriangle } from '@mynaui/icons-react';
import { Tabs } from 'radix-ui';
import { TabStyles } from '@/components/common/lib/tabStyles';
import type { McpAttention } from '@/components/skills-page/lib/mcpServerLists';

// The indicator after "MCP servers" while a server of yours needs a look, as the
// Performance page marks a tab (see MonitorTab), so the colour is never the only sign: a
// red circle while one has failed to connect, and an orange triangle while one waits for
// you to sign in; and what it means, which screen readers hear after the tab's name.
const INDICATORS = {
  failed: { Icon: DangerCircle, tone: 'text-destructive', meaning: 'a server failed to connect' },
  'needs-sign-in': { Icon: DangerTriangle, tone: 'text-warning', meaning: 'a server needs you to sign in' },
};

// The Skills page's three tabs, across the top of its list, as the user picked from a
// design review: Skills; MCP servers, with an indicator after its name while a server of
// yours needs a look (attention); and Plugins. They go in the page's Radix Tabs, whose
// value is skills, servers or plugins.
//
// Its look: the app's tabs across the top (see TabStyles), as the Performance page has
// them, all as wide as the widest name, 12px in, starting where the title does; the
// indicator 14px, 6px after the name. Where a skill's or a server's details
// leave the list too narrow for them, they narrow with it, each name on one line,
// truncated with an ellipsis.
interface SkillsPageTabsProps {
  attention: McpAttention | undefined;
}

export function SkillsPageTabs({ attention }: SkillsPageTabsProps) {
  const indicator = attention ? INDICATORS[attention] : undefined;

  return (
    <Tabs.List aria-label="What the page lists" className={`w-fit grid-cols-3 ${TabStyles.LIST}`}>
      <Tabs.Trigger value="skills" className={`min-w-0 px-3 ${TabStyles.TAB}`}>
        <span className="block truncate">Skills</span>
      </Tabs.Trigger>
      <Tabs.Trigger value="servers" aria-label={indicator ? `MCP servers, ${indicator.meaning}` : undefined} className={`min-w-0 px-3 ${TabStyles.TAB}`}>
        <span className="flex min-w-0 items-center justify-center gap-1.5">
          <span className="truncate">MCP servers</span>
          {indicator && <indicator.Icon size={14} aria-hidden="true" className={`shrink-0 ${indicator.tone}`} />}
        </span>
      </Tabs.Trigger>
      <Tabs.Trigger value="plugins" className={`min-w-0 px-3 ${TabStyles.TAB}`}>
        <span className="block truncate">Plugins</span>
      </Tabs.Trigger>
    </Tabs.List>
  );
}
