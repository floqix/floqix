import { Answer } from '../../web-server/answer.ts';
import type { SiteRequest } from '../../web-server/siteRequest.ts';
import { Site } from '../site.ts';
import { ClaudeAccount } from './claudeAccount.ts';
import { ModelReplies } from './model-replies/modelReplies.ts';
import { ModelRequests } from './modelRequests.ts';
import { AuthorizePageRequestHandler } from './request-handlers/authorize-page/authorizePageRequestHandler.ts';
import type { ClaudeRequestHandler } from './request-handlers/claudeRequestHandler.ts';
import { CodePageRequestHandler } from './request-handlers/code-page/codePageRequestHandler.ts';
import { MessagesRequestHandler } from './request-handlers/messages/messagesRequestHandler.ts';
import { ProfileRequestHandler } from './request-handlers/profile/profileRequestHandler.ts';
import { RolesRequestHandler } from './request-handlers/roles/rolesRequestHandler.ts';
import { SignedInPageRequestHandler } from './request-handlers/signed-in-page/signedInPageRequestHandler.ts';
import { TokenRequestHandler } from './request-handlers/token/tokenRequestHandler.ts';
import { UsageRequestHandler } from './request-handlers/usage/usageRequestHandler.ts';

// A mock of Anthropic's side of Claude Code: the page to sign in on, for the browser, and
// what the claude on a host asks for, as itself, the claude that Anthropic publishes, which
// reaches it by Anthropic's own names. It has one account to sign in to (account), and a
// model that only repeats what it's told (replies), and it keeps which model claude asked, and
// at which effort level (requests). It answers what the claude that hosts get needs to sign in
// and to work in a session (see ClaudeCodeSite), and that nothing else is there, such as what
// claude reports of its own use.
export class MockClaudeServer extends Site {
  private static readonly API = 'api.anthropic.com';

  readonly names = ['claude.com', 'claude.ai', 'platform.claude.com', MockClaudeServer.API];
  readonly account = new ClaudeAccount();
  readonly replies = new ModelReplies();
  readonly requests = new ModelRequests();

  private readonly handlers: ClaudeRequestHandler[] = [
    new AuthorizePageRequestHandler(this.account),
    new CodePageRequestHandler(),
    new SignedInPageRequestHandler(),
    new TokenRequestHandler(this.account),
    new ProfileRequestHandler(),
    new RolesRequestHandler(),
    new UsageRequestHandler(),
    new MessagesRequestHandler(this.replies, this.requests),
  ];

  // Whatever has to know who asks needs an access token, as Anthropic's API does.
  async answer(request: SiteRequest) {
    const handler = this.handlers.find((each) => each.isMatch(request));
    if (!handler) return MockClaudeServer.error(404, 'not_found_error', 'Not found');
    if (request.url.hostname === MockClaudeServer.API && !this.account.accepts(request.headers.authorization)) {
      return MockClaudeServer.error(401, 'authentication_error', 'OAuth access token has been revoked.');
    }
    return handler.handle(request);
  }

  // An error, as Anthropic's API answers one.
  private static error(status: number, type: string, message: string) {
    return Answer.json({ type: 'error', error: { type, message }, request_id: 'req_test' }, status);
  }
}
