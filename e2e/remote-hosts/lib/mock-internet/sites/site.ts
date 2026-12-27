import type { Answer } from '../web-server/answer.ts';
import type { SiteRequest } from '../web-server/siteRequest.ts';

// A site on the mock internet (see MockInternet), in place of a real one that hosts or the
// browser reach.
export abstract class Site {
  // The names it answers to.
  abstract readonly names: readonly string[];

  // What request, for one of its names, gets.
  abstract answer(request: SiteRequest): Promise<Answer>;
}
