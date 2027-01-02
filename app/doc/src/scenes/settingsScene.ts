import { App } from '../../../../e2e/lib/app/app.ts';
import type { AppFolders } from '../../../../e2e/lib/app-folders/appFolders.ts';
import { Turn } from '../../../../e2e/lib/turn.ts';
import { Scene } from './scene.ts';

// The settings: the pickers in a session, and the tabs of the Settings page.
export class SettingsScene extends Scene {
  readonly name = 'settings';

  // The window's size, but for what a picture needs.
  private static readonly WIDTH = 900;
  private static readonly HEIGHT = 900;
  // A window for narrow screens where neither picker's menu covers any of the sidebar.
  private static readonly PICKER_WIDTH = 720;
  private static readonly HOUR = 3_600_000;
  private static readonly ACCESS = { project: 'orders', reason: 'To see how an order is paid for there.' };
  // Claude asks to read another project's sessions, and says how much of the plan is used.
  private static readonly ASKING = new Turn()
    .call('access-1', 'mcp__floqix__request_access', SettingsScene.ACCESS)
    .ask('ask-1', { tool_name: 'mcp__floqix__request_access', display_name: 'floqix - Request access to a project (MCP)', input: SettingsScene.ACCESS, requires_user_interaction: true, tool_use_id: 'access-1' })
    .result('access-1', 'The user let the sessions in shop read those in orders.')
    .limits({ five_hour: { percent: 38, resetsAt: App.NOW + 3.5 * SettingsScene.HOUR }, seven_day: { percent: 61, resetsAt: App.NOW + 46 * SettingsScene.HOUR } }, 'seven_day', 'allowed')
    .reply('Done.').lines;
  // Real releases, with what the newest one's notes say is new.
  private static readonly RELEASES = [
    SettingsScene.release('1.11.0', '2026-12-31', [
      'Add a .floqix folder to every project, with copies of your skills, plugins, and MCP servers, in containers and on SSH hosts too',
      'Let you set a default effort level for new sessions, and override it in any session, even while CLAUDE_CODE_EFFORT_LEVEL is set',
      'Let you see which projects are out of sync with a skill, MCP server, or plugin, and resync them, in containers and on SSH hosts too',
    ]),
    SettingsScene.release('1.10.0', '2026-12-30', []),
    SettingsScene.release('1.9.0', '2026-12-27', []),
  ];

  // A release of version as GitHub's API lists it, published on day with changes in its notes.
  private static release(version: string, day: string, changes: string[]) {
    return {
      tag_name: `v${version}`,
      html_url: `https://github.com/floqix/floqix/releases/tag/v${version}`,
      published_at: `${day}T16:00:00Z`,
      draft: false,
      prerelease: false,
      body: `## What's Changed\n${changes.map((change) => `* ${change}`).join('\n')}`,
      assets: [{ name: 'latest.yml' }, { name: 'latest-linux.yml' }],
    };
  }

  // Takes what the text box shows with the menu that picker opens over it, in the window as it is, and
  // in a narrower one for narrow screens.
  private async pickerPicture(app: App, name: string, picker: RegExp) {
    const frame = { of: [{ selector: '[role="menu"]' }, Scene.TEXT_BOX], padding: 10 };
    await app.click({ selector: 'form button', pattern: picker });
    await app.find({ selector: '[role="menu"]' });
    await this.picture(app, name, frame);
    await app.resize(SettingsScene.PICKER_WIDTH, SettingsScene.HEIGHT);
    await this.picture(app, `${name}-narrow`, frame);
    await app.press('Escape');
    await app.waitUntilGone({ selector: '[role="menu"]' });
    await app.resize(SettingsScene.WIDTH, SettingsScene.HEIGHT);
  }

  // Takes the tab of the Settings page that's open, height high, and narrowHeight for narrow screens,
  // where its text wraps into more lines.
  private async tabPicture(app: App, name: string, height: number, narrowHeight: number) {
    await app.resize(SettingsScene.WIDTH, height + 100);
    await this.picture(app, name, { ...Scene.PANEL, height });
    await this.narrowPicture(app, name, narrowHeight);
    await app.resize(SettingsScene.WIDTH, SettingsScene.HEIGHT);
  }

  protected async play(folders: AppFolders) {
    folders.sessions({
      tabs: [
        { id: 1, title: 'Accept gift cards', projectId: 1, renamed: true },
        { id: 2, title: 'Retry lost payments', projectId: 2, renamed: true },
      ],
      selectedId: 1,
      nextId: 3,
      projects: [
        { id: 1, name: 'shop', path: folders.folder('shop'), open: true },
        { id: 2, name: 'orders', path: folders.folder('orders'), open: true },
      ],
      nextProjectId: 3,
    });
    const app = await Scene.startApp(folders, { args: ['--app-version=1.10.0', '--check-updates'], claude: [SettingsScene.ASKING], release: SettingsScene.RELEASES[0], releases: SettingsScene.RELEASES }, SettingsScene.WIDTH, SettingsScene.HEIGHT);
    await this.pickerPicture(app, 'permission-modes', /^Permission mode|^Manual/);
    await this.pickerPicture(app, 'effort-levels', /^Effort/);
    await app.send('Pay with a gift card as orders are paid for');
    await app.click({ selector: 'button', name: 'Allow' });
    await app.find({ name: 'Done.' });
    await app.click({ selector: 'nav button', name: 'Settings' });
    await app.find({ selector: 'section', name: 'Recent versions' });
    await this.tabPicture(app, 'settings-updates', 1030, 1300);
    await app.click({ selector: 'button', name: 'Close', within: { selector: '[role="status"]', pattern: /is available/ } });
    await app.click({ selector: 'main button', name: 'Usage' });
    await app.find({ name: 'Weekly limit' });
    await this.tabPicture(app, 'settings-usage', 460, 760);
    await app.click({ selector: 'main button', name: 'Project access' });
    await app.find({ pattern: /^Sessions in shop can read/ });
    await this.tabPicture(app, 'settings-project-access', 290, 540);
    await app.click({ selector: 'main button', name: 'In development' });
    await this.tabPicture(app, 'settings-in-development', 320, 560);
  }
}
