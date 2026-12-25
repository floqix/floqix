import { DangerCircle, DangerTriangle } from '@mynaui/icons-react';
import { Tabs } from 'radix-ui';
import { TabStyles } from '@/components/common/lib/tabStyles';
import { TONE_TEXT } from '@/components/performance-monitor/components/MonitorRow';
import type { Tone } from '@/components/performance-monitor/lib/monitorTones';

// The indicator of a tab whose figures are worth a look, or likely slow the app: a
// triangle or a circle, so the colour is never the only sign, and what it means, which
// screen readers hear after the tab's name.
const INDICATORS = {
  warn: { Icon: DangerTriangle, meaning: 'worth a look' },
  bad: { Icon: DangerCircle, meaning: 'likely slows the app' },
};

// A tab across the top of the Performance page (value), named label, with an indicator
// after its name while a figure it leads with is worth a look or likely slows the app
// (tone, see MonitorTones), in the figure's orange or red.
//
// Its look: the app's tabs across the top (see TabStyles), the name and a 14px indicator
// 6px apart, in the middle of the tab and at least 8px from its sides.
interface MonitorTabProps {
  value: string;
  label: string;
  tone: Tone;
}

export function MonitorTab({ value, label, tone }: MonitorTabProps) {
  const indicator = tone === 'normal' ? undefined : INDICATORS[tone];
  return (
    <Tabs.Trigger value={value} aria-label={indicator ? `${label}, ${indicator.meaning}` : undefined} className={`px-2 ${TabStyles.TAB}`}>
      <span className="inline-flex items-center gap-1.5">
        {label}
        {indicator && <indicator.Icon size={14} aria-hidden="true" className={`shrink-0 ${TONE_TEXT[tone]}`} />}
      </span>
    </Tabs.Trigger>
  );
}
