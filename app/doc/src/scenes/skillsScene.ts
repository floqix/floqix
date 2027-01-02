import { App } from '../../../../e2e/lib/app/app.ts';
import type { PictureFrame } from '../../../../e2e/lib/app/interfaces/PictureFrame.ts';
import type { AppFolders } from '../../../../e2e/lib/app-folders/appFolders.ts';
import { HeldEvents } from '../../../../e2e/lib/held-events/heldEvents.ts';
import { ProjectCopies } from '../../../../e2e/lib/projectCopies.ts';
import { Turn } from '../../../../e2e/lib/turn.ts';
import { Scene } from './scene.ts';
import { Shop } from './shop.ts';

// Your skills, MCP servers and plugins: the skills as you add them on the Skills page, a project's
// page, where each is on or off, a skill that's out of sync in your projects once you've changed it,
// your MCP servers, and the + menu's skills in a session. The MCP servers and the plugin are the
// mock claude's.
export class SkillsScene extends Scene {
  readonly name = 'skills';

  // The folder of the shop's skills, and each skill in it, with what it's for.
  private static readonly LIBRARY = 'team-skills';
  private static readonly SKILLS = new Map([
    ['deploy-preview', 'Puts a branch on a preview server and checks each page.'],
    ['style-guide', "Checks what customers read against the shop's style guide."],
    ['write-tests', 'Writes tests for a change, in the style of those around it.'],
  ]);
  // The skill that you change once your projects have it, and when the one on the local machine got it.
  private static readonly CHANGED = 'write-tests';
  private static readonly SYNCED_AT = App.NOW - 6 * 86_400_000;
  // The skill of the mock claude's plugin that the app copies, where Claude Code would install it (see
  // mockClaudePlugins.main.ts in app/ui/src/lib/customizations/claude-plugins/).
  private static readonly PLUGIN_SKILL = ['home', '.claude', 'plugins', 'cache', 'acme-tools', 'changelog', '0.4.0', 'skills', 'changelog', 'SKILL.md'];

  private static readonly SKILLS_ROW = { selector: 'nav button', name: 'Skills' };
  private static readonly HEADING = { selector: 'main h1' };
  // The tabs of a page, and what the one that's open shows.
  private static readonly TABS = { selector: 'main [role="tablist"]' };
  private static readonly TAB_PANEL = { selector: 'main [role="tabpanel"]' };
  private static readonly ADD_SKILLS = { selector: 'main button', name: 'Add skills' };
  // The way back to the list, from the page that a row of it opens.
  private static readonly BACK = { selector: 'main button', name: 'Skills' };
  // The skills found in the folder picked, in the dialog that Add skills opens, and its button.
  private static readonly FOUND_SKILLS = { selector: '[role="dialog"] div:has(> div > div > label)' };
  private static readonly ADD_FOUND = { selector: '[role="dialog"] button', name: 'Add 3 skills' };
  // How much of the dialog shows around them: so little that its round corners stay out on narrow
  // screens.
  private static readonly FOUND_PADDING = 8;
  private static readonly RESYNC = { selector: 'main button', name: 'Resync 2 projects' };
  private static readonly MENU = { selector: '[role="menu"]' };

  protected async play(folders: AppFolders) {
    for (const name of SkillsScene.SKILLS.keys()) SkillsScene.writeSkill(folders, name, 'Go through it step by step.');
    folders.write(SkillsScene.PLUGIN_SKILL, SkillsScene.skillFile('changelog', 'Keeps the changelog up to date.', 'Add a line for each commit.'));
    Shop.open(folders, [{ title: 'Accept gift cards', projectId: Shop.SHOP }]);
    const args = [...new HeldEvents(folders, []).args, `--pick-folder=${folders.folder(SkillsScene.LIBRARY)}`];
    const app = await Scene.startApp(folders, { args, claude: [new Turn().reply('Done.').lines] }, Scene.STEP_WINDOW_WIDTH, 800);
    await Shop.connect(app);
    await this.takeAdding(app);
    await this.takeProjectPage(app);
    await SkillsScene.turnOff(app, 'search', ['write-tests']);
    await SkillsScene.turnOff(app, 'shop', ['style-guide']);
    await SkillsScene.changeSkill(folders);
    await this.takeResync(app);
    await this.takeMcpServers(app);
    await this.takeSession(app);
  }

  // Adds the shop's skills on the Skills page.
  private async takeAdding(app: App) {
    await app.click(SkillsScene.SKILLS_ROW);
    await this.partsPicture(app, 'skills-add', { of: [SkillsScene.HEADING, SkillsScene.TABS, SkillsScene.ADD_SKILLS], ring: [SkillsScene.ADD_SKILLS] });
    await app.click(SkillsScene.ADD_SKILLS);
    await app.find(SkillsScene.ADD_FOUND);
    await this.dialogPicture(app, 'skills-found', { of: [SkillsScene.FOUND_SKILLS, SkillsScene.ADD_FOUND], padding: SkillsScene.FOUND_PADDING, ring: [SkillsScene.ADD_FOUND] });
    await app.click(SkillsScene.ADD_FOUND);
    await app.waitUntilGone(SkillsScene.ADD_FOUND);
  }

  // Turns a skill and an MCP server off in the project in the container, on its page.
  private async takeProjectPage(app: App) {
    await SkillsScene.turnOff(app, 'orders', ['style-guide', 'notes-db']);
    await app.waitForCount({ name: 'Synced', within: SkillsScene.TAB_PANEL }, 5);
    await app.resize(Scene.PAGE_WINDOW_WIDTH, 900);
    // Each ends with a row, rather than halfway through the next.
    await this.picture(app, 'project-skills', { ...Scene.PANEL, height: 764 });
    await this.narrowPicture(app, 'project-skills', 800, { height: 735 });
    const servers = { selector: 'section', pattern: /^MCP servers/, within: SkillsScene.TAB_PANEL };
    await this.partsPicture(app, 'project-skills-switch', { of: [servers], ring: [SkillsScene.switchOf('notes-db')] });
  }

  // Resyncs the skill that you've changed, from its row on the Skills page.
  private async takeResync(app: App) {
    const row = { selector: 'main button', pattern: new RegExp(`^${SkillsScene.CHANGED}`) };
    await app.click(SkillsScene.SKILLS_ROW);
    const status = { name: '2 out of sync', within: row };
    await app.find(status);
    await this.partsPicture(app, 'skills-out-of-sync', { of: [SkillsScene.TABS, { selector: 'p:last-child', within: row }, status], ring: [row], ringGap: 0 });
    await app.click(row);
    await app.click({ selector: '[role="tab"]', pattern: /^Projects/ });
    await app.find(SkillsScene.RESYNC);
    await app.waitUntilGone({ name: 'Checking…' });
    await this.partsPicture(app, 'skill-projects', { of: [SkillsScene.TABS, { selector: 'main table' }], ring: [SkillsScene.RESYNC] });
  }

  // Takes your MCP servers, from the page of the skill that was resynced.
  private async takeMcpServers(app: App) {
    await app.click(SkillsScene.BACK);
    await app.click({ selector: '[role="tab"]', pattern: /^MCP servers/ });
    await app.find({ name: 'Needs sign-in' });
    await app.resize(Scene.PAGE_WINDOW_WIDTH, 600);
    await this.picture(app, 'mcp-servers', { ...Scene.PANEL, height: 446 });
    await this.narrowPicture(app, 'mcp-servers', 516);
  }

  // Shows the skills that can be installed in a session in the local project, in its + menu.
  private async takeSession(app: App) {
    const menu: PictureFrame = { of: [SkillsScene.MENU, Scene.TEXT_BOX], ring: [{ selector: '[role="option"]', pattern: /^style-guide/ }], ringGap: 0 };
    await app.click(Scene.row('Accept gift cards'));
    await app.click({ name: 'Add files or skills' });
    await app.click({ selector: '[role="menuitem"]', pattern: /^Skills/ });
    await app.find({ selector: '[role="option"]', pattern: /^style-guide/ });
    await this.partsPicture(app, 'session-skills', menu);
  }

  // Changes one of the shop's skills, which the project on the local machine got some days ago.
  private static async changeSkill(folders: AppFolders) {
    const copies = new ProjectCopies(folders, 'shop');
    const id = `skills/${SkillsScene.CHANGED}`;
    await copies.made(id);
    copies.setSyncedAt(id, SkillsScene.SYNCED_AT);
    SkillsScene.writeSkill(folders, SkillsScene.CHANGED, 'Write the test first, and see it fail.');
  }

  // Opens the page of the project named project, from its menu in the sidebar, and turns off what
  // names says there.
  private static async turnOff(app: App, project: string, names: string[]) {
    await app.hover(Scene.projectRow(project));
    await app.click({ name: `Project actions for ${project}` });
    await app.click({ selector: '[role="menuitem"]', pattern: /^Project settings/ });
    await app.find({ ...SkillsScene.HEADING, name: project });
    await app.waitUntilGone(SkillsScene.MENU);
    for (const name of names) await app.click(SkillsScene.switchOf(name));
  }

  // The switch of what's called name, on a project's page.
  private static switchOf(name: string) {
    return { selector: '[role="switch"]', name };
  }

  // Writes the shop's skill named name, with its instructions.
  private static writeSkill(folders: AppFolders, name: string, instructions: string) {
    folders.write([SkillsScene.LIBRARY, name, 'SKILL.md'], SkillsScene.skillFile(name, SkillsScene.SKILLS.get(name) ?? '', instructions));
  }

  private static skillFile(name: string, description: string, instructions: string) {
    return `---\nname: ${name}\ndescription: ${description}\n---\n\n${instructions}\n`;
  }
}
