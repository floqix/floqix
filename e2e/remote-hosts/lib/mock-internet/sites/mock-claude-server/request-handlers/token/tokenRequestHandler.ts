import { Answer } from '../../../../web-server/answer.ts';
import type { SiteRequest } from '../../../../web-server/siteRequest.ts';
import { ClaudeAccount } from '../../claudeAccount.ts';
import { ClaudeRequestHandler } from '../claudeRequestHandler.ts';
import type { TokenRequest } from './TokenRequest.ts';

// Gives claude its tokens, for the code that the browser brought it, or later, for its
// refresh token.
export class TokenRequestHandler extends ClaudeRequestHandler {
  private static readonly SCOPE = 'user:file_upload user:inference user:mcp_servers user:profile user:sessions:claude_code';

  private readonly account: ClaudeAccount;

  constructor(account: ClaudeAccount) {
    super();
    this.account = account;
  }

  isMatch(request: SiteRequest) {
    return request.isFor('POST', 'platform.claude.com', '/v1/oauth/token');
  }

  async handle({ body }: SiteRequest) {
    // As claude sends it.
    const { code = '', code_verifier: verifier = '', redirect_uri: redirectUri = '', refresh_token: refresh } = JSON.parse(body) as TokenRequest;
    const tokens = refresh === undefined ? this.account.signIn(code, verifier, redirectUri) : this.account.refresh(refresh);
    if (!tokens) return Answer.json({ error: 'invalid_grant', error_description: 'Invalid authorization code or refresh token.' }, 400);
    return Answer.json({
      token_type: 'Bearer',
      access_token: tokens.access,
      expires_in: 28_800,
      refresh_token: tokens.refresh,
      scope: TokenRequestHandler.SCOPE,
      organization: ClaudeAccount.ORGANIZATION,
      account: { uuid: ClaudeAccount.ID, email_address: ClaudeAccount.EMAIL },
    });
  }
}
