// For the tests: what the claude of a session in a project has of what you've added to Claude (see
// SessionCustomizations), with the skills in skillFolders in your list, and what has its ID in off
// turned off in the project. Your MCP servers and your plugins are the mocks' (see
// MockClaudeMcpServers and MockClaudePlugins).
import { LinkedSkills } from '../../../../../../host/src/linked-skills/linkedSkills.ts';
import { TempFolder } from '../../../../../../host/src/test-helpers/tempFolder.ts';
import type { HostClient } from '../../../host-clients/host-client/hostClient.main.ts';
import { TestHostClient } from '../../../host-clients/host-client/testHostClient.main.ts';
import { ProjectSwitches } from '../../../projectSwitches.ts';
import { SkillFolders } from '../../../skill-folders/skillFolders.main.ts';
import { MockClaudeMcpServers } from '../../claude-mcp-servers/mockClaudeMcpServers.main.ts';
import { MockClaudePlugins } from '../../claude-plugins/mockClaudePlugins.main.ts';
import { AddedCustomizations } from '../added-customizations/addedCustomizations.main.ts';
import { HostCopies } from '../host-copies/hostCopies.main.ts';
import { HostSessionCustomizations } from './hostSessionCustomizations.main.ts';
import type { SessionCustomizationsOptions } from './interfaces/SessionCustomizationsOptions.main.ts';
import type { TestLocalMachine } from './interfaces/TestLocalMachine.main.ts';
import { LocalSessionCustomizations } from './localSessionCustomizations.main.ts';
import { SessionCopies } from './sessionCopies.main.ts';

export class TestSessionCustomizations {
  // The folder of the project on a host.
  private static readonly ON_HOST = '/workspace/garden';

  // In the project in folder, on the local machine.
  static local(folder: string, skillFolders: string[], off: string[], { personal, links = new LinkedSkills(TempFolder.make()), client }: TestLocalMachine = {}) {
    const options = TestSessionCustomizations.options(folder, skillFolders, off, client);
    return new LocalSessionCustomizations({ ...options, project: folder, claudeMcpServers: new MockClaudeMcpServers(), links, personal });
  }

  // In a project on the host that client is the app's client of, or on one that the app never reaches.
  static onHost(skillFolders: string[], off: string[], client?: HostClient) {
    return new HostSessionCustomizations(TestSessionCustomizations.options(TestSessionCustomizations.ON_HOST, skillFolders, off, client));
  }

  // What there is to know of the project in folder, whose host keeps the copies that client, the app's
  // client of it, says.
  private static options(folder: string, skillFolders: string[], off: string[], client = TestSessionCustomizations.unreachable()): SessionCustomizationsOptions {
    const skills = () => Promise.all(skillFolders.map((each) => SkillFolders.readSkill(each)));
    const added = new AddedCustomizations(skills, new MockClaudePlugins(), new MockClaudeMcpServers());
    const hostCopies = new HostCopies(client);
    return { switches: new ProjectSwitches(off), skillFolders, copies: new SessionCopies(folder, added, () => hostCopies) };
  }

  // The app's client of a host that it never reaches.
  private static unreachable(): HostClient {
    return new TestHostClient(() => Promise.reject(new Error('No route to host')));
  }
}
