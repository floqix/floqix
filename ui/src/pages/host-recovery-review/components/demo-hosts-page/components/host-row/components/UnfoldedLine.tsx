import type { DemoHost } from '../../../../../lib/demo-host/demoHost';
import { CheckLine } from '../../../../check-line/CheckLine';
import { NoticeLine } from '../../../../NoticeLine';

// What a host's row unfolds to say, one thing at a time, lined up with the host's icon and name:
// the check that doesn't work, or that the app is seeing to, and once everything works, what's
// left to do.
interface UnfoldedLineProps {
  host: DemoHost;
}

export function UnfoldedLine({ host }: UnfoldedLineProps) {
  if (host.explains()) return <CheckLine host={host} part={host.currentPart()} inRow />;
  return <NoticeLine host={host} closable />;
}
