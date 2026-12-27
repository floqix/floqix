import { Answer } from '../../../../web-server/answer.ts';
import type { SiteRequest } from '../../../../web-server/siteRequest.ts';
import type { ClaudeAccount } from '../../claudeAccount.ts';
import { ClaudeRequestHandler } from '../claudeRequestHandler.ts';

// Claude's page to sign in on, which claude has the browser open: once you authorize it, it
// redirects the browser to where claude said, with an authorization code. The link that claude
// prints beside that, for a page that shows you the code, says less: only the challenge.
export class AuthorizePageRequestHandler extends ClaudeRequestHandler {
  private static readonly PRINTED_LINK = /^\?z-([\w-]{43})$/;
  private static readonly CODE_PAGE = 'https://platform.claude.com/oauth/code/callback';

  private readonly account: ClaudeAccount;

  constructor(account: ClaudeAccount) {
    super();
    this.account = account;
  }

  isMatch({ method, url }: SiteRequest) {
    return method === 'GET' && url.pathname.endsWith('/oauth/authorize');
  }

  async handle({ url }: SiteRequest) {
    const { challenge, redirectUri, state } = AuthorizePageRequestHandler.paramsOf(url);
    const redirect = new URL(redirectUri);
    redirect.searchParams.set('code', this.account.newCode({ challenge, redirectUri }));
    redirect.searchParams.set('state', state);
    return Answer.page('Claude', `<h1>Claude Code would like to connect to your Claude account</h1><a href="${redirect.href.replaceAll('&', '&amp;')}">Authorize</a>`);
  }

  // What claude's link to the page, url, says of the sign-in. claude takes any state with a
  // code that you paste, so for a link without one, the challenge does.
  private static paramsOf({ search, searchParams }: URL) {
    const challenge = AuthorizePageRequestHandler.PRINTED_LINK.exec(search)?.[1];
    if (challenge !== undefined) return { challenge, redirectUri: AuthorizePageRequestHandler.CODE_PAGE, state: challenge };
    return { challenge: searchParams.get('code_challenge') ?? '', redirectUri: searchParams.get('redirect_uri') ?? '', state: searchParams.get('state') ?? '' };
  }
}
