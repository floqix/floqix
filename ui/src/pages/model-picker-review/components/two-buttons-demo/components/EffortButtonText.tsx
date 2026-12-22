import { ChartNoAxesColumnIncreasing } from '@mynaui/icons-react';
import { MaxWarning } from '@/pages/model-picker-review/components/MaxWarning';
import type { DemoEffort } from '@/pages/model-picker-review/lib/interfaces/DemoEffort';

// What the effort button says: Myna's three rising bars at 14px, cropped and thinned as
// the permission modes' icons are, then the level's name, with the amber triangle at Max.
interface EffortButtonTextProps {
  effort: DemoEffort;
}

export function EffortButtonText({ effort }: EffortButtonTextProps) {
  return (
    <>
      <ChartNoAxesColumnIncreasing size={14} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" className="shrink-0" />
      <span className="min-w-0 truncate">{effort.name}</span>
      {effort.value === 'max' && <MaxWarning />}
    </>
  );
}
