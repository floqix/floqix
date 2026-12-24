import { DangerCircle, DangerTriangle } from '@mynaui/icons-react';
import { Tabs } from 'radix-ui';
import { TabStyles } from '@/components/common/lib/tabStyles';
import { TONE_TEXT } from '@/components/performance-monitor/components/MonitorRow';
import type { Tone } from '@/components/performance-monitor/lib/monitorTones';

// The mark of a tab whose figures are worth a look, or likely slow the app: a triangle
// or a circle, so the colour is never the only sign, and what it means, which screen
// readers hear after the tab's name.
const MARKS = {
  warn: { Icon: DangerTriangle, meaning: 'worth a look' },
  bad: { Icon: DangerCircle, meaning: 'likely slows the app' },
};

// A tab across the top of the Performance page (value), named label, with a mark after
// its name while a figure it leads with is worth a look or likely slows the app (tone,
// see MonitorTones), in the figure's orange or red.
//
// Its look: the app's tabs across the top (see TabStyles), the name and a 14px mark 6px
// apart, in the middle of the tab.
interface MonitorTabProps {
  value: string;
  label: string;
  tone: Tone;
}

export function MonitorTab({ value, label, tone }: MonitorTabProps) {
  const mark = tone === 'normal' ? undefined : MARKS[tone];
  return (
    <Tabs.Trigger value={value} aria-label={mark ? `${label}, ${mark.meaning}` : undefined} className={TabStyles.TAB}>
      <span className="inline-flex items-center gap-1.5">
        {label}
        {mark && <mark.Icon size={14} aria-hidden="true" className={`shrink-0 ${TONE_TEXT[tone]}`} />}
      </span>
    </Tabs.Trigger>
  );
}
