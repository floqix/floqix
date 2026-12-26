import type { Review } from '@/lib/interfaces/Review';
import { ReconnectPanelDemo } from './components/reconnect-panel-demo/ReconnectPanelDemo';
import { ReconnectRowDemo } from './components/ReconnectRowDemo';
import { SplitButtonDemo } from './components/split-button-demo/SplitButtonDemo';
import { StatusPopoverDemo } from './components/status-popover-demo/StatusPopoverDemo';

// The review of what you click on the Hosts page to get a container or an SSH host that has
// failed working again.
export const review: Review = {
  title: 'What do you click on the Hosts page to get a container or host working again?',
  wide: true,
  intro:
    "You asked for something on the Hosts page that you can click, so this version is only about that page. In every option, each container and SSH host has Reconnect in place of Retry, even while the page says Connected, as that's what it says today when Anthropic rejects Claude's sign-in and every session there fails. Reconnect stops nothing: it opens the connection again, starts a stopped container on your local machine, and checks Claude Code and its sign-in. If the sign-in is rejected, the page says Signed out, with Sign in. The options differ in what you click, and where you see what came of it. The demos start with a rejected sign-in, as you had, and the chips over each have what else can go wrong. No browser opens in them, and a dashed button does what you'd do outside the app. Signing in with a code, left out here, stays as it is.",
  research: [
    {
      name: 'This app',
      what: "What puts a problem right is beside the status already: Retry, Install and Sign in. Install and Sign in open the host's panel, which goes on with them. But Retry is there only while a host is offline, and doesn't say why it failed.",
    },
    {
      name: 'Health checks',
      what: 'Another review of today is about how this page finds out whether Claude can really work on a host, and shows it. This one is about what you click then. The checks would be the same ones, built once.',
    },
    {
      name: 'Zapier',
      what: "The closest to this: a list of connections, where one whose sign-in has expired has Reconnect right beside that. One that still works can be reconnected “at any time” too.",
      url: 'https://help.zapier.com/hc/en-us/articles/8496290788109',
    },
    {
      name: 'Claude Code',
      what: 'Uses the word already: /mcp lists the MCP servers, and Reconnect works on “a connected or failed server” alike.',
      url: 'https://code.claude.com/docs/en/mcp',
    },
    {
      name: 'Coder',
      what: 'Each workspace in its list has a button for what it needs now, such as Start workspace or Retry build, and a menu with the rest. Restart is in the menu, and asks first, as it ends what runs there.',
      url: 'https://github.com/coder/coder/blob/main/site/src/pages/WorkspacesPage/WorkspacesTable.tsx',
    },
    {
      name: 'Docker Desktop',
      what: 'Its list of containers is where you “start, stop, pause, resume, or restart” each of them.',
      url: 'https://docs.docker.com/desktop/use-desktop/container/',
    },
    {
      name: 'VS Code',
      what: "The status bar says which SSH host you're connected to, and is itself what you click, for “a list of remote commands”.",
      url: 'https://code.visualstudio.com/docs/remote/ssh',
    },
    {
      name: 'Nielsen Norman Group',
      what: "On tables: buttons in a row work “if you just have one or two actions”, and more end up crowded, or in a menu where they're hard to find, so Reconnect isn't just one more item in the ⋮ menu here. A panel beside the table leaves the rest of it in view. Rows that unfold tend to stay open, as people “don't tend to clean up after themselves”.",
      url: 'https://www.nngroup.com/articles/data-tables/',
    },
    {
      name: 'The same, on split buttons',
      what: "People “don't always recognize this pattern, so they may not notice” what's behind the arrow. It suits a first choice that's right most of the time.",
      url: 'https://www.nngroup.com/articles/split-buttons/',
    },
    {
      name: 'Microsoft',
      what: "“Don't provide a problem, cause, or solution unless it is likely to be right.” So a restart, which stops Claude in every session there, is offered where it can help.",
      url: 'https://learn.microsoft.com/en-us/windows/win32/uxguide/mess-error',
    },
    {
      name: 'WCAG',
      what: 'What changes by itself, such as Connecting, has to reach a screen reader without taking the focus.',
      url: 'https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'Reconnect, and the row says the rest',
      summary:
        "A button after the status: Reconnect, or Sign in where that's what it takes, and ↻ while nothing seems wrong. When it needs more of you, the row unfolds to say what: why it can't connect, a command to run there, a restart, or one click to continue the sessions that were cut off. It folds up once that's done.",
      Demo: ReconnectRowDemo,
      pros: [
        'It all happens where you clicked, with nothing to open or close.',
        "One thing at a time: only what's wrong, and what to do about it.",
        'Works the same in a narrow window.',
      ],
      cons: [
        'The rows under it move as it unfolds and folds up.',
        'Shows what failed, but not what was checked before that.',
        'Install and Sign in open the panel now. They would have to move into the row too, or the page has two ways.',
      ],
      basis: "Zapier's list, with the answer in the row",
    },
    {
      letter: 'B',
      name: "Reconnect, which opens the host's panel",
      summary:
        "The same button, but the host's panel opens with it, as it does now for Install and Sign in. It goes through what has to work there, one check after another, and stops at what doesn't, with the fix under it. Its sessions are under that, with what Claude is doing in each.",
      Demo: ReconnectPanelDemo,
      pros: [
        'Works as Install and Sign in do already, so the page keeps one way.',
        'Shows every check, so if Claude still fails there, you can see what does work.',
        'Has room for the reason, a command and the sessions, and the table stays as it is.',
        "Goes with B in the review of health checks: it's the same list.",
      ],
      cons: [
        'What you click and what comes of it are on different sides of the page.',
        'In a narrow window the panel covers the table until you close it.',
        'More to read than you need when one sign-in is all it takes.',
      ],
      basis: "This page's Install and Sign in, and Nielsen Norman Group's panel beside a table",
    },
    {
      letter: 'C',
      name: 'The status is the button',
      summary:
        "No button is added. You click the status itself, which turns grey when it needs you, and it opens a popover with every check, the fix under the one that failed, and Reconnect.",
      Demo: StatusPopoverDemo,
      pros: [
        "You see what's wrong, and why, before you do anything.",
        'Adds nothing to the row but a small arrow, and nothing in the table moves.',
        "Says it right where you're looking.",
      ],
      cons: [
        "It's easy to miss that a status can be clicked.",
        'Every fix takes one click more.',
        'A click anywhere else closes it, and it covers the rows under it.',
      ],
      basis: "VS Code's status bar",
    },
    {
      letter: 'D',
      name: 'Reconnect, with an arrow for the rest',
      summary:
        "A's button as a split button, as Start is on the Tasks page. The arrow has every repair there is: reconnect, sign in again, and restart the container or host server, each with what it stops.",
      Demo: SplitButtonDemo,
      pros: [
        'You can restart it, or sign in again, whenever you want to, not only when the app thinks it would help.',
        "The quickest once you know what's wrong.",
        'The same kind of button as Start on the Tasks page.',
      ],
      cons: [
        'Two menus in every row, the arrow and the ⋮, and it takes the most room.',
        "Invites trying one after another. For a rejected sign-in, a restart fixes nothing, and still stops Claude in every session it works in there.",
        "What's behind an arrow can go unnoticed.",
      ],
      basis: "Start on this app's Tasks page, and Coder's list",
    },
  ],
  recommendation:
    "B. It's how this page works already: Sign in and Install start at once and go on in the panel, and Reconnect would be the third. And one word in a row is often too little: your sign-in was rejected, and signing in would have failed too until the container was restarted. The panel can say that, step by step, and shows your sessions go on again. A is the lighter one, and the one to pick if you'd rather stay in the table. If you want Restart always in reach, D's arrow can go on B's button. Whichever you pick, restarting from the app needs a new version of the host server, so until a container or host has that, the app shows the command to run there instead.",
};
