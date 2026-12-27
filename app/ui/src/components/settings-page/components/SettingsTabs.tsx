import type { ReactNode } from 'react';
import { ArrowUpCircle, ChartPie, CodeCircle, Key } from '@mynaui/icons-react';
import type { SettingsTab } from '@/lib/settings-tabs/settingsTab';
import { SettingsPageTabs } from '@/lib/settings-tabs/settingsPageTabs';

// The Settings page's tabs, listed down its left: Updates, Usage, Project access and In
// development, the one open (open) selected. A click on a tab opens it through onOpen.
// Screen readers hear the open one as the current page.
interface SettingsTabsProps {
  open: SettingsTab;
  onOpen: (tab: SettingsTab) => void;
}

export function SettingsTabs({ open, onOpen }: SettingsTabsProps) {
  return (
    <nav aria-label="Settings" className="flex flex-col gap-0.5">
      <TabButton
        tab={SettingsPageTabs.UPDATES}
        label="Updates"
        icon={<ArrowUpCircle size={14} aria-hidden="true" />}
        open={open === SettingsPageTabs.UPDATES}
        onOpen={onOpen}
      />
      <TabButton tab={SettingsPageTabs.USAGE} label="Usage" icon={<ChartPie size={14} aria-hidden="true" />} open={open === SettingsPageTabs.USAGE} onOpen={onOpen} />
      <TabButton
        tab={SettingsPageTabs.PROJECT_ACCESS}
        label="Project access"
        icon={<Key size={14} aria-hidden="true" />}
        open={open === SettingsPageTabs.PROJECT_ACCESS}
        onOpen={onOpen}
      />
      <TabButton
        tab={SettingsPageTabs.IN_DEVELOPMENT}
        label="In development"
        icon={<CodeCircle size={14} aria-hidden="true" />}
        open={open === SettingsPageTabs.IN_DEVELOPMENT}
        onOpen={onOpen}
      />
    </nav>
  );
}

// A tab in the list (tab), with its icon and its name (label): a click opens it through
// onOpen. While open (open), screen readers hear it as the current page.
//
// Its look: drawn as the sidebar's rows are, a 32px row of 14px medium text 10px in,
// after a 14px icon, grey and darkening as you point at it, tinted 4% with a mouse or
// keyboard focus, and open, the 7% tint and near-black text.
interface TabButtonProps {
  tab: SettingsTab;
  label: string;
  icon: ReactNode;
  open: boolean;
  onOpen: (tab: SettingsTab) => void;
}

function TabButton({ tab, label, icon, open, onOpen }: TabButtonProps) {
  function handleClick() {
    onOpen(tab);
  }

  return (
    <button
      type="button"
      aria-current={open ? 'page' : undefined}
      onClick={handleClick}
      className={[
        'flex h-8 cursor-pointer items-center gap-2 rounded-lg px-2.5 text-left text-label font-medium outline-none',
        open
          ? 'bg-interactive-active text-foreground'
          : 'text-muted-foreground hover:text-foreground focus-visible:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover',
      ].join(' ')}
    >
      {icon}
      <span className="truncate">{label}</span>
    </button>
  );
}
