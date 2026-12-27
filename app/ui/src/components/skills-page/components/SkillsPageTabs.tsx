import { Tabs } from 'radix-ui';
import { TabStyles } from '@/components/common/lib/tabStyles';
import { CustomizationTabs } from '@/components/skills-page/lib/customization-tab/customizationTabs';
import type { McpAttention } from '@/components/skills-page/lib/mcp-attention/mcpAttention';

// The Skills page's three tabs, across the top of its list, as the user picked from a
// design review: Skills; MCP servers, with an indicator after its name while a server of
// yours needs a look (attention, see McpAttention), as the Performance page marks a tab
// (see MonitorTab); and Plugins. They go in the page's Radix Tabs, whose value is a
// CustomizationTab's (see CustomizationTabs).
//
// Its look: the app's tabs across the top (see TabStyles), as the Performance page has
// them, all as wide as the widest name, 12px in, starting where the title does; the
// indicator 14px, 6px after the name. Where a skill's or a server's details
// leave the list too narrow for them, they narrow with it, each name on one line,
// truncated with an ellipsis.
interface SkillsPageTabsProps {
  attention?: McpAttention;
}

export function SkillsPageTabs({ attention }: SkillsPageTabsProps) {
  return (
    <Tabs.List aria-label="What the page lists" className={`w-fit grid-cols-3 ${TabStyles.LIST}`}>
      <Tabs.Trigger value={CustomizationTabs.SKILLS.value} className={`min-w-0 px-3 ${TabStyles.TAB}`}>
        <span className="block truncate">Skills</span>
      </Tabs.Trigger>
      <Tabs.Trigger value={CustomizationTabs.MCP_SERVERS.value} aria-label={attention ? `MCP servers, ${attention.meaning}` : undefined} className={`min-w-0 px-3 ${TabStyles.TAB}`}>
        <span className="flex min-w-0 items-center justify-center gap-1.5">
          <span className="truncate">MCP servers</span>
          {attention && <attention.Icon size={14} aria-hidden="true" className={`shrink-0 ${attention.tone}`} />}
        </span>
      </Tabs.Trigger>
      <Tabs.Trigger value={CustomizationTabs.PLUGINS.value} className={`min-w-0 px-3 ${TabStyles.TAB}`}>
        <span className="block truncate">Plugins</span>
      </Tabs.Trigger>
    </Tabs.List>
  );
}
