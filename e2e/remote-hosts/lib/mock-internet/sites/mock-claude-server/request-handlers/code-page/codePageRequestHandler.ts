import { Answer } from '../../../../web-server/answer.ts';
import type { SiteRequest } from '../../../../web-server/siteRequest.ts';
import { ClaudeRequestHandler } from '../claudeRequestHandler.ts';

// The page that shows the authorization code, for you to paste, where the browser can't go
// back to claude by itself: the code, and the state it goes with, after a #.
export class CodePageRequestHandler extends ClaudeRequestHandler {
  isMatch(request: SiteRequest) {
    return request.isFor('GET', 'platform.claude.com', '/oauth/code/callback');
  }

  async handle({ url }: SiteRequest) {
    return Answer.page('Claude', `<h1>Paste this into Claude Code</h1><code>${url.searchParams.get('code')}#${url.searchParams.get('state')}</code>`);
  }
}
