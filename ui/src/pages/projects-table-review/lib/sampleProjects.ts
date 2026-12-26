import type { Project, Tab, Task } from '@/lib/bridge';
import type { DemoHost } from './interfaces/DemoHost';

// The made-up projects every demo starts from, with their hosts, sessions and tasks. Between
// them they have every state the page has to show: sessions that need your input, stopped on
// an error, have an unread answer, are working, wait their turn or have nothing new; a project
// with no sessions; one with a long name; and some in a container, whose folder is always
// /workspace, as in the app, and on an SSH host that's offline. They're in the order the sidebar
// has them, the order they were added in, the local machine's first.
export class SampleProjects {
  private static readonly MINUTE = 60_000;
  private static readonly HOUR = 60 * SampleProjects.MINUTE;
  private static readonly DAY = 24 * SampleProjects.HOUR;

  static readonly HOSTS: DemoHost[] = [
    { id: 1, name: 'devbox', kind: 'container', offline: false },
    { id: 2, name: 'atlas', kind: 'ssh', offline: true },
  ];

  static readonly PROJECTS: Project[] = [
    { id: 1, name: 'legacy-admin', path: 'C:\\Users\\you\\code\\legacy-admin', open: false },
    { id: 2, name: 'landing-page', path: 'C:\\Users\\you\\code\\landing-page', open: false },
    { id: 3, name: 'web-shop', path: 'C:\\Users\\you\\code\\web-shop', open: true },
    { id: 4, name: 'docs-site', path: 'C:\\Users\\you\\code\\docs-site', open: true },
    { id: 5, name: 'design-tokens', path: 'C:\\Users\\you\\code\\design-tokens', open: false },
    { id: 6, name: 'mobile-app', path: 'C:\\Users\\you\\code\\mobile-app', open: false },
    { id: 7, name: 'customer-support-analytics-dashboard', path: 'C:\\Users\\you\\code\\customer-support-analytics-dashboard', open: false },
    { id: 8, name: 'billing-api', path: '/workspace', open: false, hostId: 1, maxConcurrentSessions: 1 },
    { id: 9, name: 'infra', path: '/workspace', open: false, hostId: 1 },
    { id: 10, name: 'data-pipeline', path: '/home/you/code/data-pipeline', open: false, hostId: 2 },
    { id: 11, name: 'ranking-experiments', path: '/home/you/code/ranking-experiments', open: false, hostId: 2 },
  ];

  static readonly TABS: Tab[] = [
    SampleProjects.session(1, 'Compare hosting plans', null, 3 * SampleProjects.HOUR),
    SampleProjects.session(11, 'Fix the checkout total', 3, 2 * SampleProjects.MINUTE, { working: true, asking: true }),
    SampleProjects.session(12, 'Upgrade the payment SDK', 3, 12 * SampleProjects.MINUTE, { working: true }),
    SampleProjects.session(13, 'Speed up the product page', 3, SampleProjects.DAY),
    SampleProjects.session(14, 'Rewrite the install guide', 4, 25 * SampleProjects.MINUTE, { unseen: true }),
    SampleProjects.session(15, 'Fix broken links', 4, 3 * SampleProjects.DAY),
    SampleProjects.session(16, 'Fix the crash when offline', 6, 2 * SampleProjects.HOUR, { failed: true }),
    SampleProjects.session(17, 'Check contrast in dark mode', 5, 5 * SampleProjects.DAY),
    SampleProjects.session(18, 'Export tickets to CSV', 7, 12 * SampleProjects.DAY),
    SampleProjects.session(19, 'Remove the old login page', 1, 48 * SampleProjects.DAY),
    SampleProjects.session(20, 'Add invoice exports', 8, 5 * SampleProjects.MINUTE, { working: true }),
    SampleProjects.session(21, 'Retry failed webhooks', 8, 4 * SampleProjects.MINUTE, {
      waiting: { since: Date.now() - 4 * SampleProjects.MINUTE, answered: false },
    }),
    SampleProjects.session(22, 'Rotate the TLS certificates', 9, 6 * SampleProjects.DAY),
    SampleProjects.session(23, 'Backfill October', 10, SampleProjects.DAY),
    SampleProjects.session(24, 'Partition the events table', 10, 2 * SampleProjects.DAY),
    SampleProjects.session(25, 'Compare the two rankers', 11, 20 * SampleProjects.DAY),
  ];

  static readonly TASKS: Task[] = [
    SampleProjects.task(26, 'Partition the events table', 10, 'review'),
    SampleProjects.task(27, 'Fix the crash when offline', 6, 'blocked'),
    SampleProjects.task(28, 'Fix the checkout total', 3, 'input'),
    SampleProjects.task(29, 'Upgrade the payment SDK', 3, 'doing'),
    SampleProjects.task(30, 'Rewrite the install guide', 4, 'review'),
    SampleProjects.task(32, 'Add invoice exports', 8, 'doing'),
    SampleProjects.task(33, 'Sell gift cards', 3, 'none'),
    SampleProjects.task(34, 'Show stock on product pages', 3, 'none'),
    SampleProjects.task(35, 'Document the API errors', 4, 'none'),
    SampleProjects.task(36, 'Retry failed webhooks', 8, 'todo'),
    SampleProjects.task(37, 'Charge VAT in Switzerland', 8, 'none'),
    SampleProjects.task(38, 'Chart response times', 7, 'none'),
    SampleProjects.task(24, 'Speed up the product page', 3, 'done'),
  ];

  // The one project there is when the demos have a single one.
  static readonly ONE_ID = 3;

  private static session(id: number, title: string, projectId: number | null, age: number, state: Partial<Tab> = {}): Tab {
    return { id, title, projectId, lastMessageAt: Date.now() - age, ...state };
  }

  private static task(id: number, name: string, projectId: number, status: Task['status']): Task {
    return { id, name, description: '', projectId, status, priority: 'none', createdAt: Date.now() };
  }
}
