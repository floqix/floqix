import type { Project } from '@/lib/bridge';
import type { AvailableItem } from './interfaces/AvailableItem';

// What an item is before it's in a project's list, which says whether the project brings it.
type Listed = Omit<AvailableItem, 'own'>;

// The projects a demo's task can be for, all made up, and what Claude has in each. They
// cover what a project can be: storefront has some of each kind, and a server that waits
// for you to sign in; website brings nothing of its own; api-server is on an SSH host, and
// its server failed to connect; warehouse is on an SSH host that's offline; and platform
// has more than fits. What every project has besides differs by where the project runs:
// your own on the local machine, or what's on its host.
export class DemoProjects {
  static readonly ALL: Project[] = [
    { id: 1, name: 'storefront', path: '/work/storefront', open: true },
    { id: 2, name: 'website', path: '/work/website', open: true },
    { id: 3, name: 'api-server', path: '/srv/api-server', open: true, hostId: 1 },
    { id: 4, name: 'warehouse', path: '/srv/warehouse', open: true, hostId: 2 },
    { id: 5, name: 'platform', path: '/work/platform', open: true },
  ];

  // The project every demo starts on.
  static readonly START = 1;

  private static readonly HOSTS: Record<number, { name: string; offline: boolean }> = {
    1: { name: 'dev-server', offline: false },
    2: { name: 'build-server', offline: true },
  };

  // What every project on the local machine has: your own.
  private static readonly ON_LOCAL_MACHINE: Listed[] = [
    DemoProjects.skill('code-tour', 'Explain how a part of the code works, file by file'),
    DemoProjects.skill('commit-message', 'Write a commit message for the staged changes'),
    DemoProjects.skill('fix-checks', 'Find out why the checks failed, and fix it'),
    DemoProjects.skill('pr-helper:open-pr', 'Open a pull request from the branch'),
    DemoProjects.skill('pr-helper:review-pr', 'Review a pull request, file by file'),
    DemoProjects.skill('security-check', 'Look for security problems in the pending changes'),
    DemoProjects.skill('spell-check', 'Correct the spelling in comments and docs'),
    DemoProjects.skill('translate', "Translate the app's words into another language"),
    DemoProjects.server('docs-search', 'npx -y @example/docs-search', ['read_page', 'search_docs']),
    DemoProjects.server('issue-tracker', 'https://issues.example.com/mcp', ['add_comment', 'create_issue', 'find_issues', 'get_issue', 'update_issue']),
    DemoProjects.server('team-calendar', 'https://calendar.example.com/mcp', ['find_free_time', 'list_events']),
    DemoProjects.plugin('pr-helper', 'Opens and reviews pull requests', '2 skills'),
  ];

  // What every project on an SSH host has: what's on the host.
  private static readonly ON_HOST: Listed[] = [
    DemoProjects.skill('commit-message', 'Write a commit message for the staged changes'),
    DemoProjects.skill('read-logs', "Find what went wrong in a service's logs"),
  ];

  // What each project brings itself.
  private static readonly OF_PROJECT: Record<number, Listed[]> = {
    1: [
      DemoProjects.skill('chart-tools:make-chart', 'Draw a chart from a table or a CSV file'),
      DemoProjects.skill('deploy-preview', 'Put the branch up at a preview address, and check that it loads'),
      DemoProjects.skill('release-notes', 'Write the release notes from the commits since the last version'),
      DemoProjects.skill('write-tests', 'Write tests the way this repository does'),
      {
        ...DemoProjects.server('design-files', 'https://designs.example.com/mcp', []),
        state: 'needs-sign-in',
        help: "It's waiting for you to sign in. Run /mcp in Claude Code, in a terminal in the project's folder, to sign in, and Claude can use its tools.",
      },
      DemoProjects.server('inventory', 'https://inventory.example.com/mcp', ['check_stock', 'find_products', 'get_price', 'get_product', 'list_low_stock']),
      DemoProjects.plugin('chart-tools', 'Draws charts for reports and pages', '1 skill'),
    ],
    3: [
      DemoProjects.skill('add-endpoint', 'Add an endpoint, with its checks and its tests'),
      DemoProjects.skill('migrate-database', 'Write a migration, and try it on a copy of the data'),
      {
        ...DemoProjects.server('test-database', 'node tools/test-database.js', []),
        state: 'failed',
        help: "Claude Code couldn't connect to it on dev-server: Connection closed.",
      },
    ],
    5: [
      ...[
        DemoProjects.skill('add-package', 'Add a package to the repository, with its config'),
        DemoProjects.skill('add-service', 'Add a service, with its build and its deploy'),
        DemoProjects.skill('api-docs', "Write the API's documentation from its code"),
        DemoProjects.skill('audit-dependencies', 'Check the dependencies for known problems'),
        DemoProjects.skill('benchmark', 'Measure a change against the main branch'),
        DemoProjects.skill('bump-version', "Increment a package's version, and what depends on it"),
        DemoProjects.skill('bundle-size', 'Find what makes a bundle bigger'),
        DemoProjects.skill('check-licenses', 'Check the licenses of what the packages bring in'),
        DemoProjects.skill('clean-branches', 'Delete the branches that are merged'),
        DemoProjects.skill('data-migration', 'Move data from one schema to the next'),
        DemoProjects.skill('error-codes', 'Add an error code, with its message'),
        DemoProjects.skill('feature-flag', 'Put a change behind a flag, or take the flag out'),
        DemoProjects.skill('generate-client', "Generate a client from the API's schema"),
        DemoProjects.skill('incident-notes', 'Write up an incident from its logs and messages'),
        DemoProjects.skill('load-test', 'Try a service under load, and report what gives'),
        DemoProjects.skill('new-component', 'Add a component the way the design system does'),
        DemoProjects.skill('release-train', 'Prepare the weekly release'),
        DemoProjects.skill('rotate-secrets', "Replace a service's secrets"),
        DemoProjects.skill('trace-request', 'Follow a request through the services'),
        DemoProjects.skill('update-snapshots', "Take the tests' snapshots again, and check each one"),
        DemoProjects.skill('visual-tests', 'Compare the pages with their screenshots'),
        DemoProjects.skill('write-tests', 'Write tests the way this repository does'),
      ],
      DemoProjects.server('build-cache', 'node tools/build-cache.js', ['clear_entry', 'find_entry', 'list_entries']),
      DemoProjects.server('feature-flags', 'https://flags.example.com/mcp', ['get_flag', 'list_flags', 'set_flag']),
      DemoProjects.server('metrics', 'https://metrics.example.com/mcp', ['list_metrics', 'query_metrics']),
      DemoProjects.server('service-catalog', 'https://catalog.example.com/mcp', ['find_owner', 'get_service', 'list_services']),
      DemoProjects.plugin('design-system', 'Checks a page against the design system', '3 skills'),
      DemoProjects.plugin('release-tools', 'Prepares releases', '2 skills'),
    ],
  };

  // The project with the ID projectId, or undefined for null, No project.
  static of(projectId: number | null) {
    return DemoProjects.ALL.find((project) => project.id === projectId);
  }

  // The host the project with the ID projectId is on, or undefined on the local machine.
  static hostOf(projectId: number | null) {
    const hostId = DemoProjects.of(projectId)?.hostId;
    return hostId === undefined ? undefined : DemoProjects.HOSTS[hostId];
  }

  // What Claude has in the project with the ID projectId, or for null, with No project: what
  // it brings itself first, then what every project has.
  static itemsOf(projectId: number | null): AvailableItem[] {
    const brought = projectId === null ? [] : (DemoProjects.OF_PROJECT[projectId] ?? []);
    const everywhere = DemoProjects.hostOf(projectId) ? DemoProjects.ON_HOST : DemoProjects.ON_LOCAL_MACHINE;
    return [...brought.map((item) => ({ ...item, own: true })), ...everywhere.map((item) => ({ ...item, own: false }))];
  }

  private static skill(name: string, description: string): Listed {
    return { kind: 'skill', name, description };
  }

  private static server(name: string, runs: string, tools: string[]): Listed {
    return { kind: 'server', name, description: runs, tools, detail: `${tools.length} tools` };
  }

  private static plugin(name: string, description: string, gives: string): Listed {
    return { kind: 'plugin', name, description, detail: gives };
  }
}
