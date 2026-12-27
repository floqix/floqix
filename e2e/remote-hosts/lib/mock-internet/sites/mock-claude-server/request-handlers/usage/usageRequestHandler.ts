import { Answer } from '../../../../web-server/answer.ts';
import type { SiteRequest } from '../../../../web-server/siteRequest.ts';
import { ClaudeRequestHandler } from '../claudeRequestHandler.ts';

// How much of its plan the account has used.
export class UsageRequestHandler extends ClaudeRequestHandler {
  isMatch(request: SiteRequest) {
    return request.isFor('GET', 'api.anthropic.com', '/api/oauth/usage');
  }

  async handle() {
    return Answer.json({
      five_hour: { utilization: 12, resets_at: '2030-01-01T00:00:00+00:00' },
      seven_day: { utilization: 5, resets_at: '2030-01-05T00:00:00+00:00' },
      seven_day_oauth_apps: null,
      seven_day_opus: null,
      seven_day_sonnet: null,
      extra_usage: null,
    });
  }
}
