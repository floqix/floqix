import { Answer } from '../../../../web-server/answer.ts';
import type { SiteRequest } from '../../../../web-server/siteRequest.ts';
import { ClaudeAccount } from '../../claudeAccount.ts';
import { ClaudeRequestHandler } from '../claudeRequestHandler.ts';

// What the account may do in its organization.
export class RolesRequestHandler extends ClaudeRequestHandler {
  isMatch(request: SiteRequest) {
    return request.isFor('GET', 'api.anthropic.com', '/api/oauth/claude_cli/roles');
  }

  async handle() {
    const { uuid, name } = ClaudeAccount.ORGANIZATION;
    return Answer.json({ organization_uuid: uuid, organization_name: name, organization_role: 'admin', workspace_uuid: null, workspace_name: null, workspace_role: null });
  }
}
