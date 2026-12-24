import type { Review } from '@/lib/interfaces/Review';
import { ChaptersDemo } from './components/chapters-demo/ChaptersDemo';
import { ChatSetupDemo } from './components/chat-setup-demo/ChatSetupDemo';
import { ChecklistDemo } from './components/checklist-demo/ChecklistDemo';
import { StagesDemo } from './components/stages-demo/StagesDemo';

// How the app sets up a container step by step: you run one command, the app connects by
// itself, and Claude is signed in from the app.
export const review: Review = {
  title: 'Setting up a container, step by step',
  intro:
    'Today you fill in three steps, run a command, press Add container, and then learn in the chat that signing Claude in takes docker exec. In every option here, the app looks for the container from the moment the command shows, so there’s nothing to press once it has run, and Claude is signed in from the app, through your browser. They differ in how they show it. Beside each demo are stand-ins for the other computer’s terminal and for your browser, so you can play both sides. Waits are shorter than real ones, and nothing real runs.',
  research: [
    {
      name: 'GitLab',
      what: 'Adding a runner shows a command for the other computer, and the page checks every two seconds whether it’s there. Then it says “You’ve created a new runner!”, with no button to press.',
      url: 'https://gitlab.com/gitlab-org/gitlab/-/commit/5eb1981275f903e800accf644c7a517674dea6df',
    },
    {
      name: 'Tailscale',
      what: 'You run its command on a server, and “the device will appear in the browser window” by itself.',
      url: 'https://tailscale.com/kb/1017/install',
    },
    {
      name: 'Cloudflare Tunnel',
      what: 'Waits by itself too, but then has you select Continue.',
      url: 'https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/get-started/create-remote-tunnel/',
    },
    {
      name: 'Portainer',
      what: 'Works as Floqix does today: run the command, then “when you’re ready, click Connect.”',
      url: 'https://docs.portainer.io/admin/environments/add/docker/agent',
    },
    {
      name: 'Microsoft',
      what: 'When a page only shows progress, it “should advance to the next step automatically”, and stay only when there’s a problem you need to see.',
      url: 'https://learn.microsoft.com/en-us/windows/win32/uxguide/win-wizards',
    },
    {
      name: 'Nielsen Norman Group, on waiting',
      what: 'With an endless spinner, people “cannot be sure if the system is still working or if it’s stopped”. So the demos say what the app is waiting for, and what to check when it takes long.',
      url: 'https://www.nngroup.com/articles/progress-indicators/',
    },
    {
      name: 'Nielsen Norman Group, on wizards',
      what: 'One step at a time risks that people “miss the context”: what came before and what’s still to come.',
      url: 'https://www.nngroup.com/articles/wizards/',
    },
    {
      name: 'PatternFly',
      what: 'Uses a list of steps with marks when they “could be completed by the user or could happen automatically in the background”, which is this case.',
      url: 'https://www.patternfly.org/components/progress-stepper/design-guidelines',
    },
    {
      name: 'Claude Code',
      what: 'When the browser can’t get back to a container, its docs have you sign in on your own computer and paste the code the page shows. Its sign-in command takes that code from another program, so the app can pass it on, even to the containers you have now.',
      url: 'https://code.claude.com/docs/en/troubleshoot-install',
    },
    {
      name: 'Claude’s desktop app',
      what: 'Signs Claude Code in on the computers it reaches over SSH for you, with no terminal. Its docs don’t say how.',
      url: 'https://code.claude.com/docs/en/desktop-ssh',
    },
    {
      name: 'Codex',
      what: 'Signs in on another computer with a one-time code, or by passing the browser’s answer on to it over SSH. The second is how the sign-in here can finish with no code to paste, which takes a new version of the container.',
      url: 'https://learn.chatgpt.com/docs/auth',
    },
    {
      name: 'Anthropic’s terms',
      what: 'You may sign in to Claude Code itself with your own plan, but an app may not offer a Claude login of its own or handle Claude’s credentials. Every option here runs Claude Code’s own sign-in, on Claude’s page, and only passes on a one-time code. The terms don’t say whether that’s allowed.',
      url: 'https://code.claude.com/docs/en/legal-and-compliance',
    },
  ],
  wide: true,
  options: [
    {
      letter: 'A',
      name: 'Three chapters, like Add a host',
      summary:
        'The list you picked for hosts. The part under way is open. When it’s done, it folds to a check mark and the next one opens by itself. “Needs you” marks the two parts that are yours: running the command and signing in.',
      Demo: ChaptersDemo,
      pros: [
        'Works like Add a host, so there’s one way of setting things up to learn.',
        'Shows what’s done, what’s next and whose turn it is, all at once.',
        'Room to grow: another step is another line.',
      ],
      cons: ['The popup changes height as parts open and fold.', 'Once the command has folded away, seeing it again takes a click.'],
      basis: 'Add a host, and PatternFly’s list of steps',
    },
    {
      letter: 'B',
      name: 'One step at a time',
      summary:
        'Each step fills the popup, with the three across its top. The dark button at the bottom is always the next thing for you to do, and there’s none while it’s the app’s turn. It goes on to your new project by itself.',
      Demo: StagesDemo,
      pros: ['The least to read: one thing to do, and its button is always in the same place.', 'The popup keeps its size.', 'The clearest progress while this computer downloads the container.'],
      cons: ['You see only the step you’re on, not what the others ask of you.', 'Connecting takes about a second, so its page flashes past.', 'Works differently from Add a host.'],
      basis: 'setup wizards, with Microsoft’s advice to move on by themselves',
    },
    {
      letter: 'C',
      name: 'One page that ticks itself off',
      summary: 'Today’s numbered page, live. Every step is there from the start and stays put, and each number turns into a check mark as its step is done. Signing in is greyed out until the container is connected.',
      Demo: ChecklistDemo,
      pros: ['Everything is in view from the start, and nothing folds or moves.', 'The closest to what you have, so the least to build.'],
      cons: ['The fullest page, with a step on it you can’t do yet.', 'Fills the popup, so it scrolls when there’s more to say, such as what to check when nothing answers.', 'Works differently from Add a host.'],
      basis: 'today’s New container, and GitLab’s runner page',
    },
    {
      letter: 'D',
      name: 'Start now, finish in the chat',
      summary: 'Your project and its first chat open at once, and the container is set up in a card in the chat. You can write your first message meanwhile. It waits, and goes by itself once Claude is signed in.',
      Demo: ChatSetupDemo,
      pros: ['You can get on with your first message, or another session, while the container downloads.', 'No popup to keep open.'],
      cons: [
        'The project is there before its container, so if you give up, there’s a project to delete.',
        'The most to build, as the chat, the sidebar and saved sessions all have to know of a container that isn’t there yet.',
        'Works differently from Add a host.',
      ],
      basis: 'no product we found, only the same list in another place',
    },
  ],
  recommendation:
    'A. You already picked this list for hosts, and it suits a container even better, as here two of the three parts are yours and the marks say which. Whichever you pick, a chat that finds Claude signed out should sign it in on the spot: play Signed out later in any demo. D could come later, as it puts A’s list in the chat.',
};
