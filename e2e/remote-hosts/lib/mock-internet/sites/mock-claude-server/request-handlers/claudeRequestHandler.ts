import type { SiteAnswer } from '../../../siteAnswer.ts';
import type { SiteRequest } from '../../../siteRequest.ts';

// One of the things that the mock Claude server answers (see MockClaudeServer): whether a
// request is for it, and what it answers.
export abstract class ClaudeRequestHandler {
  abstract isMatch(request: SiteRequest): boolean;

  abstract handle(request: SiteRequest): Promise<SiteAnswer>;
}
