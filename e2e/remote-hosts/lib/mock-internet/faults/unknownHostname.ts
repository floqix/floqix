import type { SiteAnswer } from '../siteAnswer.ts';
import { Fault } from './fault.ts';

// The site's name doesn't resolve, as when a host's DNS doesn't work, or doesn't let the
// name through.
export class UnknownHostname extends Fault {
  override readonly resolves = false;

  // A connection made before stays as it was.
  answer(ask: () => Promise<SiteAnswer>) {
    return ask();
  }
}
