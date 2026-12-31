// For the tests outside this folder: what the claude of a session in a project has of what you've
// added to Claude (see SessionCustomizations), with the skills in skillFolders in your list, and what
// has its ID in off turned off in the project. Your MCP servers are the mock's (see MockClaudeMcp).
import { ProjectSwitches } from '../../../../../lib/projectSwitches.ts';
import { MockClaudeMcp } from '../../claude-mcp/mockClaudeMcp.main.ts';
import { SkillCustomization } from '../customization/skillCustomization.main.ts';
import { ProjectFloqixFolder } from '../projectFloqixFolder.main.ts';
import { HostSessionCustomizations } from './hostSessionCustomizations.main.ts';
import { LocalSessionCustomizations } from './localSessionCustomizations.main.ts';

export class TestSessionCustomizations {
  // The app that the tests are, and the project, by their IDs.
  private static readonly APP = 'this-app';
  private static readonly PROJECT_ID = 1;

  // In the project in folder, on the local machine, which gets its .floqix folder once the copies
  // are asked for.
  static local(folder: string, skillFolders: string[], off: string[]) {
    const switches = new ProjectSwitches(off);
    const floqixFolder = new ProjectFloqixFolder(folder, TestSessionCustomizations.APP);
    floqixFolder.switchTo(switches);
    const skills = skillFolders.map((each) => new SkillCustomization(each));
    const load = () => floqixFolder.toLoad(skills, { id: TestSessionCustomizations.PROJECT_ID, folder: floqixFolder, switches }, new Promise(() => {}));
    return new LocalSessionCustomizations({ switches, skillFolders, load }, folder, new MockClaudeMcp());
  }

  // In a project on a host, where there are no copies.
  static onHost(skillFolders: string[], off: string[]) {
    const load = async () => ({ folder: '', app: TestSessionCustomizations.APP, projectId: TestSessionCustomizations.PROJECT_ID, skills: [], plugins: [], mcpServers: [] });
    return new HostSessionCustomizations({ switches: new ProjectSwitches(off), skillFolders, load });
  }
}
