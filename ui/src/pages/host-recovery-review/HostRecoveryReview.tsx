import type { Review } from '@/lib/interfaces/Review';
import { FixInPlaceDemo } from './components/FixInPlaceDemo';
import { ReconnectDemo } from './components/ReconnectDemo';
import { RepairMenuDemo } from './components/RepairMenuDemo';
import { SelfRepairDemo } from './components/SelfRepairDemo';

// The review of how you get a container or an SSH host that has failed working again, with the
// sessions on it.
export const review: Review = {
  title: 'How do you get a container or host that has failed working again?',
  wide: true,
  intro:
    "You asked for a way to recover a container that has failed, perhaps a Reconnect. Today the app has Retry for one that's offline, Sign in where claude says to run /login, and nothing else. So when Anthropic rejected Claude's sign-in in a container, every session there ended in a red error, while the app still called the container Connected. All four options put that right, for containers and SSH hosts alike: a rejected sign-in counts as Signed out, and once you've signed in, unanswered messages go again by themselves. They differ in who finds out what's wrong, and who acts on it. In each demo, pick what went wrong and where. No browser opens, dashed buttons stand in for what you'd do outside the app, and Use a code instead, left out here, would stay.",
  research: [
    {
      name: 'Health checks',
      what: "Another review of today, How should the Hosts page show whether Claude can really work on a host?, is about how the app finds out what's wrong and shows it. This one is about what you do then. The checks here would be the same ones, built once.",
    },
    {
      name: 'This app',
      what: "Has some of the pieces: Retry while a host is offline, the sign-in card a chat's turn ends in, after which your message goes again, and the steps that Add a container goes through one by one. But it tells that Claude is signed out only by the words “Please run /login”, so a rejected sign-in passes for any other error.",
    },
    {
      name: "Claude's desktop app",
      what: "The closest match. Over SSH it retries by itself, then says that “automatic retries have stopped” and offers Retry. A session that was cut off ends in a card with Try again.",
      url: 'https://code.claude.com/docs/en/desktop-ssh-troubleshooting',
    },
    {
      name: 'The same, by itself',
      what: 'It can also continue a turn that was cut off, with nobody there. It “stops after three continues or 24 hours”, and warns that a command such as a migration “may be half done” and that Claude can start it again.',
      url: 'https://claude.com/docs/third-party/claude-desktop/ssh-disconnects',
    },
    {
      name: 'Claude Code',
      what: 'Uses the word already: an MCP server that drops gets five attempts, then shows as failed or as needing authentication, and its menu in /mcp has Reconnect.',
      url: 'https://code.claude.com/docs/en/mcp',
    },
    {
      name: 'Zed',
      what: 'Says why it lost a host, whether its server is “not responding” or its “process exiting unexpectedly”, and has Reconnect only where it can work.',
      url: 'https://github.com/zed-industries/zed/blob/main/crates/recent_projects/src/disconnected_overlay.rs',
    },
    {
      name: 'Coder',
      what: "Offers Restart for a workspace that isn't healthy, but leaves it out when a startup script failed, as restarting wouldn't fix that.",
      url: 'https://github.com/coder/coder/blob/main/site/src/pages/WorkspacePage/WorkspaceNotifications/WorkspaceNotifications.tsx',
    },
    {
      name: 'VS Code',
      what: "Its last resort for an SSH host is a command, Kill VS Code Server on Host, which “can fix a wide range of issues”. The page doesn't say what that stops.",
      url: 'https://code.visualstudio.com/docs/remote/troubleshooting',
    },
    {
      name: 'Docker Desktop',
      what: 'A Troubleshoot menu of remedies, from a restart to a reset to factory defaults. Which one you need is yours to work out.',
      url: 'https://docs.docker.com/desktop/troubleshoot-and-support/troubleshoot/',
    },
    {
      name: 'GitHub Codespaces',
      what: "What goes wrong: a report of an endless “Attempting to reconnect”, with no way to see the container's log.",
      url: 'https://github.com/orgs/community/discussions/75824',
    },
    {
      name: 'Plaid',
      what: "When a bank's sign-in stops working, repairing it asks for “only the minimum user input required”. Once one app has repaired it, the others are told, so they can take their messages down.",
      url: 'https://plaid.com/docs/link/update-mode/',
    },
    {
      name: 'Zapier',
      what: 'Repairing and catching up are two steps: “Reconnect the app account, then replay your held Classic Zap run.” Nothing is lost, but nothing goes on until you do the second.',
      url: 'https://help.zapier.com/hc/en-us/articles/37454233721869',
    },
    {
      name: 'Microsoft',
      what: "What an app can correct by itself, it should, without a message. And “Don't provide a problem, cause, or solution unless it is likely to be right.”",
      url: 'https://learn.microsoft.com/en-us/windows/win32/uxguide/mess-error',
    },
    {
      name: "GitHub's Primer",
      what: "Disagrees on the first: “Don't try to conceal or downplay that something is wrong.” Say so, and guide people around it.",
      url: 'https://primer.style/ui-patterns/degraded-experiences',
    },
    {
      name: 'Nielsen Norman Group',
      what: 'An error says in plain words what went wrong, and offers a way out, such as “a shortcut that can solve the error immediately”.',
      url: 'https://www.nngroup.com/articles/ten-usability-heuristics/',
    },
    {
      name: 'WCAG',
      what: 'What changes by itself, such as Connecting or a step that is done, has to reach a screen reader without taking focus.',
      url: 'https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'The fix where it failed',
      summary:
        'Each problem has its own fix, where the app shows it already. A rejected sign-in ends the turn in the sign-in card, and the offline banner says why and what to do about it. Where only a restart helps, it gives you the command.',
      Demo: FixInPlaceDemo,
      pros: [
        'The smallest change, and enough for a rejected sign-in: you sign in once, and every message that stopped goes again.',
        'The fix is right where you see the problem, with nothing to open.',
        'Works with the host servers already installed, as it asks nothing new of them.',
      ],
      cons: [
        'Its last resort is a terminal, which you may not have on a remote host.',
        "When the app takes a host that fails for one that works, there's still nothing to press.",
        'Sessions that were cut off midway each wait for a message from you.',
      ],
      basis: "Floqix's own sign-in card and offline banner, and Claude's desktop app",
    },
    {
      letter: 'B',
      name: 'Reconnect, which checks everything',
      summary:
        "Your idea. Reconnect takes Retry's place, and is in the ⋮ menu even while everything looks fine. It checks what has to work there, in order, stops at what doesn't with its fix, and ends with one button to continue the sessions that were cut off. In a chat, a turn that a rejected sign-in stopped ends in the same check.",
      Demo: ReconnectDemo,
      pros: [
        'One thing to press, whatever went wrong, and it finds out what that was.',
        "Always there, so it also helps with a failure the app doesn't know.",
        'Restarts the container or host server for you, after saying what that stops.',
        'Goes on until the sessions work again, not only the connection.',
      ],
      cons: [
        'The name suggests the connection, when the fault is often the sign-in.',
        'A dialog to go through, even when the fix is one button.',
        'It finds only what it checks for. Past that, all it can offer is a restart.',
        "More to build: the host server has to learn to restart itself, and one from before that still needs the command.",
      ],
      basis: "Reconnect in Claude Code and Zed, and the steps of Floqix's Add a container",
    },
    {
      letter: 'C',
      name: 'A Repair menu',
      summary:
        'The error stays as claude gave it. Beside it, and wherever the container or host shows, is Repair, a menu of everything that could help: reconnect, sign in again, restart, reinstall Claude Code, and continue the sessions. You pick, and a line says what came of it.',
      Demo: RepairMenuDemo,
      pros: [
        "Every repair is in reach, whatever went wrong, and the app can't guess wrong.",
        "Two clicks, once you know what's wrong.",
        'Says what a restart stops before you pick it.',
      ],
      cons: [
        "You have to work out what's wrong, from words such as “401 OAuth access token is invalid”.",
        'Invites trying one after another. For a rejected sign-in, Reconnect and Reinstall do nothing, and Restart stops Claude in every session there.',
        'Needs the same new restart as B.',
      ],
      basis: "Docker Desktop's Troubleshoot menu, and VS Code's commands",
    },
    {
      letter: 'D',
      name: 'It repairs itself',
      summary:
        "Floqix finds out what failed and puts it right by itself: it starts the container on your local machine, restarts a container when that helps Claude sign in, and has every session that was cut off go on. A banner across every chat there says what it's doing, and asks you only for what it can't do.",
      Demo: SelfRepairDemo,
      pros: [
        'The least to do: often nothing, and otherwise one sign-in or one command.',
        "Sessions go on while you're away.",
        'Says it once for the whole host, the same in every chat there.',
      ],
      cons: [
        'Claude goes on unasked, and can repeat a command that was cut off halfway, such as a migration.',
        'Goes against your rule that a session that was cut off waits for your next message.',
        'When it guesses wrong, it has acted before you could stop it.',
        'The most to build, and to get right.',
      ],
      basis: "Claude's desktop app, and Microsoft's guidelines",
    },
  ],
  recommendation:
    "B. To the app, the rejected sign-in looked fine, and the next failure will be one nobody thought of. A check you can always run covers both, and says what it found, so you needn't know what a 401 is. It also holds nearly all of A, so it can be built in two steps: first the rejected sign-in with its sign-in card, and why a host is offline, then the check, the restart and Continue. I wouldn't have sessions go on unasked, as D does: a command that was cut off halfway could run twice, so I'd keep it to one press of Continue, for all of them at once. If you pick B in the review of health checks too, the two share one list: the host's panel shows it, and Reconnect goes through it and puts right what's wrong.",
};
