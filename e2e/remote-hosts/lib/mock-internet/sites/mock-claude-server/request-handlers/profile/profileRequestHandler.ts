import { Answer } from '../../../../web-server/answer.ts';
import type { SiteRequest } from '../../../../web-server/siteRequest.ts';
import { ClaudeAccount } from '../../claudeAccount.ts';
import { ClaudeRequestHandler } from '../claudeRequestHandler.ts';

// Whose account claude has signed in to, and what plan it has.
export class ProfileRequestHandler extends ClaudeRequestHandler {
  isMatch(request: SiteRequest) {
    return request.isFor('GET', 'api.anthropic.com', '/api/oauth/profile');
  }

  async handle() {
    return Answer.json({
      account: { uuid: ClaudeAccount.ID, full_name: 'Test', display_name: 'Test', email: ClaudeAccount.EMAIL, has_claude_max: true, has_claude_pro: false },
      organization: {
        ...ClaudeAccount.ORGANIZATION,
        organization_type: 'claude_max',
        billing_type: 'stripe_subscription',
        rate_limit_tier: 'default_claude_max_5x',
        has_extra_usage_enabled: false,
        subscription_status: 'active',
      },
    });
  }
}
