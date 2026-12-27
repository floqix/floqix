import type { Host } from '../../../../../../../../lib/bridge.ts';
import { HostUpdateWords } from '../../../../../../../../lib/hostUpdateWords.ts';
import { PreviewPageProblem } from './previewPageProblem.ts';

// The host server of the host the page is on is from before it could read pages.
export class HostOutdatedProblem extends PreviewPageProblem {
  readonly text = 'outdated';
  readonly status = 502;
  readonly browserText = "Floqix can't read pages on the machine this page is on until its host server is updated.";

  viewNote(_shown: string, host?: Host) {
    return host ? `Can't show pages on ${host.name} yet, as its host server is from an older version of Floqix. ${HostUpdateWords.steps(host)}` : '';
  }
}
