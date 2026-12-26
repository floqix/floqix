import type { Review } from '@/lib/interfaces/Review';
import { HostPanelDemo } from './components/HostPanelDemo';
import { OnePageDemo } from './components/OnePageDemo';
import { ProblemsFirstDemo } from './components/ProblemsFirstDemo';
import { TabsDemo } from './components/TabsDemo';

// The review of what opens when you click a host on the Hosts page: what its row shows, with
// the details of its health checks.
export const review: Review = {
  title: 'What should open when you click a host?',
  wide: true,
  intro:
    "When you open a host, you want to know whether it's all right, what's wrong if it isn't, what to do about it, and what's on it. In every option, a click anywhere on a host's row opens it, with everything the row shows, and its health as eight checks instead of one word. Opening a host has it check itself at once. I assumed two things: the status says Healthy or Unhealthy, from the checks, and Offline only when Floqix can't reach the host; and you update each container and SSH host once, as the ones you have now can't give these details yet. In each demo, the disk of build-box is almost full, and the chips under it change what's wrong. The hosts are made up.",
  research: [
    {
      name: 'This app',
      what: "A click anywhere on a task's row opens the task on a page of its own, and Tasks, at its top left, goes back. A host opens in a side panel, and only from its name. Options A to C work as a task does.",
    },
    {
      name: 'Emdash',
      what: 'The closest match, an app that runs coding agents on your machines. Each machine has a page with six tabs. Its System tab has the connection, the server there with its version and its error, and how much CPU, memory and disk is in use.',
      url: 'https://github.com/generalaction/emdash/blob/693176ace78514e33b6f5224fda1faa3d312cbe5/apps/emdash-desktop/src/core/features/machines/browser/pages/machine-details-page.tsx',
    },
    {
      name: 'JetBrains',
      what: "A click on a remote server's name opens its control center, with tabs for its performance (ping, CPU load, memory and disk), ports, output and settings.",
      url: 'https://www.jetbrains.com/help/idea/work-inside-remote-project.html',
    },
    {
      name: 'Amazon EC2',
      what: "The list of machines has one status for each, and a machine's own details have each check. The one status is impaired as soon as any check fails.",
      url: 'https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/monitoring-system-instance-status-check.html',
    },
    {
      name: 'Headlamp',
      what: "Shows a Kubernetes machine on one page, without tabs: its resources, a table of conditions, each with a reason and since when, and what runs there.",
      url: 'https://github.com/kubernetes-sigs/headlamp/blob/fe28ef0da8e58a89d9f91e9b9389ad13c1e532f2/frontend/src/components/node/Details.tsx',
    },
    {
      name: 'Coder',
      what: 'Its health page has a section for each part, and says of each error what the problem is and how to solve it.',
      url: 'https://coder.com/docs/admin/monitoring/health-check',
    },
    {
      name: 'Windows Security',
      what: "Its device health page starts with when it last scanned, and scans as you open it. A green check needs nothing from you, and a yellow one opens what to do.",
      url: 'https://support.microsoft.com/en-us/windows/security/windows-security/device-performance-and-health-in-the-windows-security-app',
    },
    {
      name: 'GitHub',
      what: "A pull request groups its checks by result, with the failing ones first. Some months later, it added a plain list for those who'd rather have that.",
      url: 'https://github.blog/changelog/2025-04-03-pull-request-merge-experience-march-31-update/',
    },
    {
      name: 'Tailscale',
      what: "Doesn't report what only fails because something else does. So here, while a host is offline, the rest says Not checked, rather than failed.",
      url: 'https://github.com/tailscale/tailscale/blob/b3c6c81757947c70eb17104a2c5403dfbf3580a5/health/health.go#L271-L275',
    },
    {
      name: 'Cloudscape',
      what: "Amazon's design system says to show everything about a resource at once if you can, with the key facts first.",
      url: 'https://cloudscape.design/patterns/resource-management/details/',
    },
    {
      name: 'Nielsen Norman Group',
      what: "Tabs suit what people don't need to see together. Otherwise, one page is better.",
      url: 'https://www.nngroup.com/articles/tabs-used-right/',
    },
    {
      name: "IBM's Carbon",
      what: "More than five or six indicators at once can overwhelm people, and colour is never the only sign. So the eight checks here are in three groups, and each says in words what it found.",
      url: 'https://carbondesignsystem.com/patterns/status-indicator-pattern/',
    },
    {
      name: 'Adrian Roselli',
      what: "An accessibility consultant who advises against making a table's row clickable, as a keyboard or a screen reader can't use it. Here, as on the Tasks page, the name stays a real button that does the same.",
      url: 'https://adrianroselli.com/2023/11/dont-turn-a-table-into-an-aria-grid-just-for-a-clickable-row.html',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'Everything on one page',
      summary:
        "What the row shows, then every check with what it found, then the host's sessions and projects. Each check always has the same place, and one that fails is red there, with what to do under it.",
      Demo: OnePageDemo,
      pros: [
        'Every check and its figures at once, with nothing to open',
        'Shows what works too, so you know what Healthy rests on, and how close the disk and memory are to their limit',
        'You learn where each check is, on every host',
      ],
      cons: [
        "Eight lines that ask nothing of you while all is well",
        "What's wrong is one line among eight, though a red one",
        'The longest page: in a small window, you scroll to the sessions and projects',
      ],
      basis: "Headlamp and Cloudscape's advice, with Coder's what to do beside each problem",
    },
    {
      letter: 'B',
      name: "What's wrong first",
      summary:
        "One sentence says whether Claude can work there, or what's wrong and what to do about it. The checks that passed are folded into one line, which opens them.",
      Demo: ProblemsFirstDemo,
      pros: ["Answers the question in its first line, in words", "What's wrong gets the most room", 'The shortest page while all is well'],
      cons: [
        "The details you asked for take one more click, unless they're what's wrong",
        'You take its word for what passed, as with the green dot now',
        'What the page holds changes with each problem, so nothing has a place to learn',
      ],
      basis: "Windows Security, GitHub's checks, and the folded steps of this app's Add a container",
    },
    {
      letter: 'C',
      name: 'Tabs, with more detail',
      summary:
        'What the row shows stays at the top, over a tab each for health, sessions and projects. With a tab to itself, health also has the limit of each check, how long it has been as it is, and what changed lately.',
      Demo: TabsDemo,
      pros: [
        'The most detail, such as that the sign-in was refused last night and works again',
        'Room to grow, such as for CPU or a log, without a longer page',
        'A long list of sessions has a tab to itself',
      ],
      cons: [
        "You can't see a problem and the sessions it stopped at the same time",
        'Nothing keeps a history now, so that has to be built first, and it starts empty',
        'The most to build, and tabs only pay off once there is much more to show',
      ],
      basis: "Emdash and JetBrains, and the tabs of this app's Performance page",
    },
    {
      letter: 'D',
      name: 'The panel you have, with the checks in it',
      summary: 'The smallest change. The side panel that opens now gets every check in place of the status alone, and opens from a click anywhere on the row.',
      Demo: HostPanelDemo,
      pros: ['The least to build', 'In a wide window, the table stays in view, so you can go from host to host', 'Closes as every other side panel does'],
      cons: ["It isn't the page you asked for", 'Narrow, so there is no room for more later', 'In a small window it covers the table, as a page would'],
      basis: "This app's Hosts and Skills pages",
    },
  ],
  recommendation:
    "A. You asked for the details of the health checks, and A shows all of them as it opens: what works, what doesn't, and how much room is left, over the sessions and projects they matter to. B is calmer, but folds those details away, and asks you to trust one line again. C is for when there's much more to show than there is now, and A can become C later. D is a good second choice if you'd rather keep the table in view. Whichever you pick, Reconnect shows only where it helps: it can't free a full disk, so there the page says what to do instead.",
};
