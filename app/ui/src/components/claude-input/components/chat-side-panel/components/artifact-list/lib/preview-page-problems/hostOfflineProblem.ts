import type { Host } from '../../../../../../../../lib/bridge.ts';
import { PreviewPageProblem } from './previewPageProblem.ts';

// The app can't reach the host the page is on.
export class HostOfflineProblem extends PreviewPageProblem {
  readonly text = 'offline';
  readonly status = 502;
  readonly browserText = "Floqix can't reach the machine this page is on. Once it's connected again, reload this page.";

  viewNote(shown: string, host?: Host) {
    return host ? `Can't show ${shown} while ${host.name} is offline. It shows here once ${host.name} connects.` : '';
  }
}
