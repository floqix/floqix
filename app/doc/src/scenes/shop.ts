import type { App } from '../../../../e2e/lib/app/app.ts';
import type { AppFolders } from '../../../../e2e/lib/app-folders/appFolders.ts';

// The made-up shop whose work is in every picture, the README's and the website's too (see "The
// pictures" in docs/CLAUDE.md): its three projects, one in each place that a project can run, and
// the container and the SSH host that two of them run on.
export class Shop {
  static readonly SHOP = 1;
  static readonly ORDERS = 2;
  static readonly SEARCH = 3;

  private static readonly HOSTS = [
    { id: 1, name: 'docker-1', address: 'docker-1', reach: 'floqix@docker-1:2222 ssh-ed25519 AAAA' },
    { id: 2, name: 'gpu-box', address: 'gpu-box', reach: 'floqix@gpu-box:2222 ssh-ed25519 AAAA', linux: { user: 'me', port: 2222 } },
  ];

  // Has the app that starts in folders open with the shop's projects, and with sessions and tasks
  // in them, as the app saves them: each session's projectId is one of those above, and the first
  // session is open.
  static open(folders: AppFolders, sessions: object[], tasks: object[] = []) {
    folders.sessions({
      tabs: sessions.map((session, index) => ({ id: index + 1, renamed: true, ...session })),
      selectedId: 1,
      nextId: sessions.length + 1,
      projects: [
        { id: Shop.SHOP, name: 'shop', path: folders.repository('shop', { 'README.md': '# shop\n' }), open: true },
        { id: Shop.ORDERS, name: 'orders', path: '/home/claude/orders', open: true, hostId: 1 },
        { id: Shop.SEARCH, name: 'search', path: '/home/me/search', open: true, hostId: 2, maxConcurrentSessions: 1 },
      ],
      nextProjectId: 4,
      hosts: Shop.HOSTS,
      nextHostId: 3,
      tasks,
      nextTaskId: 28,
    });
  }

  // Connects app, which has just started with mocks of hosts, to the container and the SSH host,
  // and signs Claude in on each, through Reconnect, which leaves it on the Hosts page.
  static async connect(app: App) {
    await app.click({ selector: 'nav button', name: 'Hosts' });
    for (const { name } of Shop.HOSTS) {
      await app.click({ selector: 'td button', name: `Reconnect ${name}` });
      await app.click({ selector: 'button:enabled', name: 'Sign in with your browser' });
      await app.click({ selector: '[role="dialog"] button', name: 'Done' });
      await app.waitUntilGone({ selector: '[role="dialog"]' });
      await app.find({ name: 'Healthy', within: { selector: 'tbody tr', pattern: new RegExp(`^${name}`) } });
    }
  }
}
