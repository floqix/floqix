import type { Answer } from '../../../web-server/answer.ts';
import type { SiteRequest } from '../../../web-server/siteRequest.ts';

// One of the things that the mock Claude server answers (see MockClaudeServer): whether a
// request is for it, and what it answers.
export abstract class ClaudeRequestHandler {
  abstract isMatch(request: SiteRequest): boolean;

  abstract handle(request: SiteRequest): Promise<Answer>;
}
