// For the tests: what the claude of a session in a project has of what you've added to Claude (see
// SessionCustomizations), with the skills in skillFolders in your list, and what has its ID in off
// turned off in the project. Your MCP servers and your plugins are the mocks' (see
// MockClaudeMcpServers and MockClaudePlugins).
import { TestHostClient } from '../../../../../lib/host-clients/host-client/testHostClient.main.ts';
import { ProjectSwitches } from '../../../../../lib/projectSwitches.ts';
import { SkillFolders } from '../../../../../lib/skill-folders/skillFolders.main.ts';
import { MockClaudeMcpServers } from '../../claude-mcp-servers/mockClaudeMcpServers.main.ts';
import { MockClaudePlugins } from '../../claude-plugins/mockClaudePlugins.main.ts';
import { AddedCustomizations } from '../addedCustomizations.main.ts';
import { ListedPlugins } from '../listedPlugins.main.ts';
import { ProjectFloqixFolder } from '../projectFloqixFolder.main.ts';
import { HostSessionCustomizations } from './hostSessionCustomizations.main.ts';
import { LocalSessionCustomizations } from './localSessionCustomizations.main.ts';
import { SessionCopies } from './sessionCopies.main.ts';

export class TestSessionCustomizations {
  // The app that the tests are, by its ID.
  private static readonly APP = 'this-app';

  // In the project in folder, on the local machine, which gets its .floqix folder once the copies
  // are asked for. Your personal skills are in the folder personal, or where Claude Code has them.
  static local(folder: string, skillFolders: string[], off: string[], personal?: string) {
    const options = TestSessionCustomizations.options(new ProjectFloqixFolder(folder, TestSessionCustomizations.APP), skillFolders, off);
    return new LocalSessionCustomizations(options, folder, new MockClaudeMcpServers(), personal);
  }

  // In a project on a host that the app never reaches.
  static onHost(skillFolders: string[], off: string[]) {
    const host = new TestHostClient(() => Promise.reject(new Error('No route to host')));
    return new HostSessionCustomizations(TestSessionCustomizations.options(new ProjectFloqixFolder('/workspace/garden', TestSessionCustomizations.APP, host), skillFolders, off));
  }

  // Of the project whose .floqix folder is folder.
  private static options(folder: ProjectFloqixFolder, skillFolders: string[], off: string[]) {
    const switches = new ProjectSwitches(off);
    folder.switchTo(switches);
    const plugins = new ListedPlugins(new MockClaudePlugins());
    void plugins.askAgain();
    const added = new AddedCustomizations(() => Promise.all(skillFolders.map((each) => SkillFolders.readSkill(each))), plugins, new MockClaudeMcpServers());
    return { switches, skillFolders, copies: new SessionCopies({ id: 1, folder, switches }, added) };
  }
}
