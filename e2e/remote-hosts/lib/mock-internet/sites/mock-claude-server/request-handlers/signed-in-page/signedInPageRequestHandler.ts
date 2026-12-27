import { Answer } from '../../../../web-server/answer.ts';
import type { SiteRequest } from '../../../../web-server/siteRequest.ts';
import { ClaudeRequestHandler } from '../claudeRequestHandler.ts';

// The page that claude redirects the browser to once it has signed in.
export class SignedInPageRequestHandler extends ClaudeRequestHandler {
  // What the page says.
  static readonly TEXT = "You're all set up for Claude Code";

  isMatch(request: SiteRequest) {
    return request.isFor('GET', 'platform.claude.com', '/oauth/code/success');
  }

  async handle() {
    return Answer.page('Claude', `<h1>${SignedInPageRequestHandler.TEXT}</h1>`);
  }
}
