import { CheckWords } from '../../../lib/checkWords';
import type { DemoHost } from '../../../lib/demo-host/demoHost';
import { DemoStatus } from '../../../lib/demoStatus';
import { DemoWords } from '../../../lib/demoWords';

// How a host is doing, in a sentence for a screen reader, which hears it each time it changes:
// its status, and once you've asked for something there, what has come of it.
export class HostNews {
  static of(host: DemoHost) {
    const { name } = host.words;
    const status = `${name}: ${DemoStatus.of(host).words}.`;
    if (host.explains()) return `${status} ${CheckWords.titleOf(host, host.currentPart())}.`;
    const notice = host.notice();
    if (notice === 'cut-off') return `${status} Claude was cut off in ${DemoWords.sessions(host.sessions().cutOff().length)}.`;
    return notice === 'nothing-wrong' ? `${status} Everything works.` : status;
  }
}
