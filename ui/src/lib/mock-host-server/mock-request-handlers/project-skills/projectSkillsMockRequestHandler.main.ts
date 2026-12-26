// Lists the skills in a project's .claude/skills: one, db-migrations, in every project on a
// mock host, so the Skills page has a project skill there to show.
import type { MockHost } from '../../../interfaces/MockHost.main.ts';
import { MockRequestHandler } from '../mockRequestHandler.main.ts';
import type { MockRequestInput } from '../mockRequestInput.main.ts';
import { MockRequestOutput } from '../mockRequestOutput.main.ts';

export class ProjectSkillsMockRequestHandler extends MockRequestHandler {
  // What the mock skill's SKILL.md says.
  private static readonly TEXT = '---\nname: db-migrations\ndescription: Writes and checks a database migration, with its rollback.\n---\n\nWrite the migration, then its rollback, and run both against a copy of the database.';

  private readonly host: MockHost;

  constructor(host: MockHost) {
    super();
    this.host = host;
  }

  isMatch(given: MockRequestInput): given is MockRequestInput {
    return given.method === 'projectSkills' && !this.host.old;
  }

  handle(given: MockRequestInput) {
    const folder = `${given.params.folder ?? ''}/.claude/skills/db-migrations`;
    return new MockRequestOutput({ result: { skills: [{ folder, text: ProjectSkillsMockRequestHandler.TEXT, files: [] }] } });
  }
}
