import type { Review } from '@/lib/interfaces/Review';
import { PanelChecksDemo } from './components/PanelChecksDemo';
import { PartColumnsDemo } from './components/PartColumnsDemo';
import { StatusDemo } from './components/StatusDemo';

// The review of how the Hosts page shows whether Claude can work on a host, by checking the
// host rather than only the app's connection to it.
export const review: Review = {
  title: 'How should the Hosts page show whether Claude can really work on a host?',
  wide: true,
  intro:
    "You asked for health checks that say whether Claude works on a host, is signed in there, and whether Node is up, not only whether the app has a connection. Every option runs the same five, on containers, SSH hosts and your local machine alike, each after the one before it: the connection; the host server, which is the Node process there; Claude Code; whether it reaches Anthropic; and whether Anthropic accepts its sign-in. They run as the app connects to a host, as this page opens and every five minutes while it's open, right after a turn there fails, and when you press Check again. They cost next to nothing, and no host has to be updated for them. The options differ in how much of this you see, and where. In each demo, build-box starts with a sign-in that Anthropic rejects. Use its buttons to put that right, and the chips under the demo to see what else can go wrong. The hosts are made up.",
  research: [
    {
      name: 'This app',
      what: "Connected means that the app reached the host server, and that a sign-in is saved on the host. Nothing asks Anthropic whether that sign-in still works, so a host where every message fails can say Connected. What puts a problem right is beside the status: Retry, Install, Sign in.",
    },
    {
      name: 'What a check can tell',
      what: "I tried these with a working sign-in and a made-up one. claude auth status says signed in for both, as it only reads what's saved. Asking Claude Code how much of your plan is used takes about a second, costs nothing, and gets an answer only with the working one. When it gets none, a one-word message tells why: a rejected sign-in fails within seconds, and without a way to Anthropic it keeps retrying. Neither costs anything, and a message that goes through costs about $0.0002. An API key has no plan to ask about, so for one, the app sends that message only when you press Test.",
    },
    {
      name: 'Docker',
      what: "Has a health status beside a container's normal one, as a server can be running and still be stuck. A command inside the container decides it, every 30 seconds, and it takes three failures in a row to be unhealthy.",
      url: 'https://docs.docker.com/reference/dockerfile/#healthcheck',
    },
    {
      name: 'Kubernetes',
      what: "Keeps a list of conditions for each machine, such as Ready and MemoryPressure, each with a reason, a message and since when. Ready can also be Unknown, for one it hasn't heard from, rather than false.",
      url: 'https://kubernetes.io/docs/reference/node/node-status/',
    },
    {
      name: 'GitHub Actions',
      what: 'A self-hosted runner is Idle, Active or Offline, which is about its connection. For the rest, you run a check on the runner, which says PASS or FAIL for each service it needs.',
      url: 'https://docs.github.com/en/actions/how-tos/manage-runners/self-hosted-runners/monitor-and-troubleshoot',
    },
    {
      name: 'Jenkins',
      what: "Watches several things on each machine, such as its disk space, its clock and how fast it responds, and takes it offline when one of them passes a limit.",
      url: 'https://www.jenkins.io/doc/book/managing/nodes/',
    },
    {
      name: "Claude's desktop app",
      what: "Has a Test connection button for an SSH host. When Claude Code's sign-in there expires, you find out from the task, which can stop and say so. Its guide to SSH problems describes no health status for a host.",
      url: 'https://code.claude.com/docs/en/desktop-ssh-troubleshooting',
    },
    {
      name: 'Amazon',
      what: "A check that something is running knows nothing of how well it works, so deeper checks are needed too. But blaming a server for a problem that every server has, such as an outage elsewhere, does more harm than good.",
      url: 'https://builder.aws.com/content/3Ev53O39izHCtWLzp4XU6t8PC1O/implementing-health-checks',
    },
    {
      name: "IBM's Carbon",
      what: "When one status stands for several, it takes the most serious of them. More than five or six indicators at once can overwhelm people.",
      url: 'https://carbondesignsystem.com/patterns/status-indicator-pattern/',
    },
    {
      name: 'WCAG',
      what: 'A status that changes while you do something else is announced without taking the focus.',
      url: 'https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'One status that means it',
      summary:
        "Healthy shows only once every check has passed. Otherwise the status names what's wrong and since when, with the button that puts it right beside it, as Retry, Install and Sign in are now.",
      Demo: StatusDemo,
      pros: ['The smallest change: the same table and the same panel', 'One word to read for each host', 'The fix is where it is now'],
      cons: [
        "Healthy doesn't say what was checked, so you have to take its word for it",
        "Doesn't show how far it got, such as that the host server is fine and only the sign-in isn't",
        'Little to go on when what is wrong is something the app has no button for',
      ],
      basis: "This app's Status column, and Docker's healthy and unhealthy",
    },
    {
      letter: 'B',
      name: 'One status, with every check in the panel',
      summary:
        "The table is A's. A host's panel has a Health section in place of Status, with a line for each check and what came of it. Under the one that failed is what to do about it, with Claude Code's own error.",
      Demo: PanelChecksDemo,
      pros: [
        'Answers each of your questions on a line of its own: is Node up, does Claude work, is it signed in',
        "The table stays as quiet as A's, and Healthy has its reasons one click away",
        "Shows how far it got and the exact error, which is what you need when the app can't put it right",
      ],
      cons: [
        'A click to see which check failed',
        "Five lines at the top of the panel that you don't need while all is well",
        'More to build than A',
      ],
      basis: "Kubernetes' conditions, GitHub's check, and the steps of this app's Add a host",
    },
    {
      letter: 'C',
      name: 'A column for each part',
      summary:
        "Host server, Claude Code and Sign-in each have a column, in place of Status and Version. Each has its version or what's wrong with it, and the fix under it.",
      Demo: PartColumnsDemo,
      pros: ['Every part of every host at once, with no clicks', "Claude Code's version on each host is in view too", 'Shows at a glance which part broke'],
      cons: [
        'No one word for whether Claude can work there: you read three',
        'Three checks on every healthy host, which hide the one that matters',
        "Too wide for a narrow window, or beside a panel, where it falls back to A's Status",
      ],
      basis: 'Jenkins, which watches each machine for several things',
    },
  ],
  recommendation:
    "B. In the table you want one answer, can Claude work there, and B gives it in one word that's only green when every check passed. When it isn't, or you doubt it, the next question is which part, and that's one click away, with the exact error. A asks you to trust a green dot again, and C has you read three parts of every host to find the one that broke. Whichever you pick: when the app can't tell, it says so, rather than call the host healthy or not; when no host can reach Anthropic, the page says that once, rather than blame each host; and a message that Claude answers counts as a check that passed. The sidebar stays as it is. Disk space and memory aren't included, as the host server would have to report them, which takes an update on every host.",
};
