import { SiteAnswer } from '../../../../siteAnswer.ts';
import type { SiteRequest } from '../../../../siteRequest.ts';
import { ClaudeRequestHandler } from '../claudeRequestHandler.ts';

// The page that claude redirects the browser to once it has signed in.
export class SignedInPageRequestHandler extends ClaudeRequestHandler {
  // What the page says.
  static readonly TEXT = "You're all set up for Claude Code";

  isMatch(request: SiteRequest) {
    return request.isFor('GET', 'platform.claude.com', '/oauth/code/success');
  }

  async handle() {
    return SiteAnswer.page('Claude', `<h1>${SignedInPageRequestHandler.TEXT}</h1>`);
  }
}
