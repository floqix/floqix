import { DangerTriangle } from '@mynaui/icons-react';
import { EffortLevels } from '../../../lib/effortLevels';

// The amber triangle beside the Max effort level, on the effort button and its row in the
// menu: caution amber, Myna's triangle at 13px, cropped and thinned as the permission
// modes' icons are, with a tooltip that says what Max costs.
export function MaxWarning() {
  return (
    <span role="img" aria-label={EffortLevels.MAX_WARNING} title={EffortLevels.MAX_WARNING} className="flex shrink-0 text-caution">
      <DangerTriangle size={13} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
    </span>
  );
}
