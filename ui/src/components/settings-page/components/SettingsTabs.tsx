import type { ReactNode } from 'react';
import { ArrowUpCircle, ChartPie } from '@mynaui/icons-react';
import { Tabs } from 'radix-ui';

// The Settings page's tabs, listed down its left: Updates and Usage, the open one the
// page's (see SettingsPage). Screen readers hear them as tabs, which the arrow keys move
// between.
export function SettingsTabs() {
  return (
    <Tabs.List aria-label="Settings" className="flex flex-col gap-0.5">
      <SettingsTabTrigger value="updates" icon={<ArrowUpCircle size={14} aria-hidden="true" />}>
        Updates
      </SettingsTabTrigger>
      <SettingsTabTrigger value="usage" icon={<ChartPie size={14} aria-hidden="true" />}>
        Usage
      </SettingsTabTrigger>
    </Tabs.List>
  );
}

// One of the tabs (value), its name (children) after its icon. Its look: drawn as the
// sidebar's rows are, a 32px row of 14px medium text 10px in, after a 14px icon; grey,
// darkening as you point at it, tinted 4% with a mouse or keyboard focus, and while open,
// the 7% tint and near-black text.
interface SettingsTabTriggerProps {
  value: string;
  icon: ReactNode;
  children: ReactNode;
}

function SettingsTabTrigger({ value, icon, children }: SettingsTabTriggerProps) {
  return (
    <Tabs.Trigger
      value={value}
      className="flex h-8 w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 text-left text-label font-medium outline-none focus-visible:bg-interactive-hover data-[state=active]:bg-interactive-active data-[state=active]:text-foreground data-[state=inactive]:text-muted-foreground data-[state=inactive]:hover:text-foreground [@media(hover:hover)_and_(pointer:fine)]:data-[state=inactive]:hover:bg-interactive-hover"
    >
      {icon}
      {children}
    </Tabs.Trigger>
  );
}
