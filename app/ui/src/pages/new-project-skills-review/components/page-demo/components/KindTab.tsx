import { Tabs } from 'radix-ui';
import { TabStyles } from '@/components/common/lib/tabStyles';
import type { CustomizationKind } from '../../../lib/customization-kind/customizationKind';

// The tab of a kind, as the Skills page has it, with how many of it are picked after its name, once
// any is.
interface KindTabProps {
  kind: CustomizationKind;
  picked: number;
}

export function KindTab({ kind, picked }: KindTabProps) {
  return (
    <Tabs.Trigger value={kind.title} aria-label={picked > 0 ? `${kind.title}, ${picked} picked` : undefined} className={`min-w-0 px-3 @max-md:px-1.5 ${TabStyles.TAB}`}>
      <span className="flex min-w-0 items-center justify-center gap-1.5">
        <span className="truncate">{kind.title}</span>
        {picked > 0 && <span className="text-small text-muted-foreground tabular-nums">{picked}</span>}
      </span>
    </Tabs.Trigger>
  );
}
