import type { Review } from '@/lib/interfaces/Review';
import { BarsDemo } from './components/BarsDemo';
import { PillDemo } from './components/PillDemo';
import { QuietDemo } from './components/QuietDemo';
import { RowDemo } from './components/RowDemo';

// Where the app shows how much of your Claude plan's usage limits you've used, and how
// it warns you near them.
export const review: Review = {
  title: "How much of your plan you've used",
  intro:
    "Claude's plans limit usage in windows: a 5-hour limit that starts with your first message, a weekly limit across all models, and on Max and Ultra plans a weekly limit on Fable. Anthropic gives each only as a percentage used, never in tokens, and they're shared with claude.ai and Claude's apps on every computer you sign in on. Floqix already reads them from each chat's claude, but only shows a warning from 82% used, as the same amber triangle that marks max effort. Each option shows the same made-up Max account at three moments of its week: pick one over its demo. In all four, the details list every limit with a tick for how much of its window has passed, the warning names the limit Claude Code warns of, and a banner tops the chat once a limit is reached. A pill in the title bar isn't offered, as Floqix draws its own title bar only on Windows.",
  research: [
    {
      name: 'Claude Code for VS Code',
      what: "A usage meter at the foot of its sessions list, under Account & usage, with your email and View details, which opens a popup with a bar for each limit, as /usage does. Banners in the chat come only near a limit: \"You've used 80% of your weekly limit · resets in 2d\". The context window is a separate circle in the prompt box.",
      url: 'https://code.claude.com/docs/en/vs-code',
    },
    {
      name: 'Claude Code in the terminal',
      what: '/usage stacks a bar for each limit, Current session, Current week (all models) and Current week (Fable), each "NN% used" over "Resets 12:20pm". Near a limit: "You\'ve used 85% of your session limit · resets 3:45pm", and at it: "You\'ve hit your 5-hour limit".',
      url: 'https://code.claude.com/docs/en/costs',
    },
    {
      name: "Claude's desktop app",
      what: 'A usage ring under the prompt box, or by your name at the foot of the sidebar. A click lists Session limit, Weekly and Weekly · Fable, each with how much is used, apart from the context meter.',
      url: 'https://code.claude.com/docs/en/desktop',
    },
    {
      name: 'claude.ai',
      what: 'Settings → Usage: a bar for the current session, the week and Fable, with when each resets, and Last updated with a refresh button, as the page doesn\'t refresh by itself.',
      url: 'https://claude.com/docs/government/account/usage',
    },
    {
      name: 'GitHub Copilot in VS Code',
      what: 'Only an icon in the status bar. Pointing at it opens a dashboard with each quota as "N% used" over a thin grey bar and "Resets {date} at {time}". From 75% it warns in words rather than colour, and the icon reads Quota reached at the limit.',
      url: 'https://github.com/microsoft/vscode/blob/main/src/vs/workbench/contrib/chat/browser/chatStatus/chatStatusDashboard.ts',
    },
    {
      name: 'Codex CLI',
      what: '/status shows a bar for its 5-hour and weekly limits, "28% left (resets 03:14)". It warns at 50, 75, 90 and 95% used, and says when its figures may be stale.',
      url: 'https://github.com/openai/codex/blob/main/codex-rs/tui/src/chatwidget/rate_limits.rs',
    },
    {
      name: 'Gemini CLI',
      what: 'Shows nothing about its quota until 80% is used, then "85% used (Limit resets in 1h)".',
      url: 'https://github.com/google-gemini/gemini-cli/blob/main/packages/cli/src/ui/components/QuotaDisplay.tsx',
    },
    {
      name: 'CodexBar',
      what: 'A menu bar app for Codex and Claude whose icon is two bars, the 5-hour limit over the weekly. Its menu has a card for each limit: a bar, the percentage, the time to the reset, how far ahead of an even pace you are, and Updated just now. It dims when a refresh fails.',
      url: 'https://github.com/steipete/CodexBar/blob/main/docs/ui.md',
    },
    {
      name: 'Claude Usage Tracker',
      what: 'A menu bar app: "Session Usage 44% Used · Resets in 2h 30m (Today 7:40 PM)", with a marker on each bar for how far through its window you are, and alerts at 75, 90 and 95%.',
      url: 'https://github.com/hamed-elfayome/Claude-Usage-Tracker',
    },
    {
      name: 'claude-hud',
      what: 'A status line for Claude Code that puts usage beside context: "Context █████░░░░░ 45% │ Usage ██░░░░░░░░ 25% (resets in 1h 30m)".',
      url: 'https://github.com/jarrodwatts/claude-hud',
    },
  ],
  options: [
    {
      letter: 'A',
      name: "Figures in a row at the sidebar's foot",
      summary:
        'A Usage row over Skills ends in "5h 35% · Week 17%". Pointing at it says when each resets, and a click opens the details. Near a limit, its figure turns amber with a pie, and the sign under the text box names the limit.',
      Demo: RowDemo,
      pros: [
        'Always there, on every page and every system, in one quiet line.',
        'Both limits at once, the weekly beside the 5-hour, which users of other meters ask for most.',
        "With the rows about the app rather than a chat, as the plan is the account's.",
        "Where Anthropic moved its own: VS Code's meter is at the foot of its sessions list, and the desktop app offers its ring by your name at the sidebar's foot.",
      ],
      cons: [
        "Your eyes are seldom at the sidebar's foot, so near a limit it leans on the sign under the text box.",
        'Figures without bars: how full a limit is reads as a number, not a picture.',
        'One more row at the foot leaves less room for the list of sessions.',
      ],
      basis: "Claude Code for VS Code, and Claude's desktop app at the sidebar's foot",
    },
    {
      letter: 'B',
      name: "Bars at the sidebar's foot",
      summary:
        'A small block over Skills with a thin bar for each limit and its percentage, and a tick for how much of its window has passed. Pointing at it says when each resets, and a click opens the details.',
      Demo: BarsDemo,
      pros: [
        "The most to see at a glance: both limits as bars, and whether you're ahead of an even pace.",
        "Closest to the Claude Code extension's Account & usage meter and to CodexBar's two bars.",
        'The same on every page and every system, apart from the chat.',
      ],
      cons: [
        'Takes the height of about two rows all the time, for something that matters now and then.',
        'Bars that fill through the day draw the eye, and can make the limits feel closer than they are.',
        'Near a limit it still leans on the sign under the text box.',
      ],
      basis: "Claude Code for VS Code's Account & usage meter, and CodexBar",
    },
    {
      letter: 'C',
      name: 'A pill under the text box',
      summary:
        'A pill after the model\'s name with two tiny bars, the 5-hour limit over the weekly, and the figure of the one that matters most, "5h 35%". It turns amber, then red, by itself. Pointing at it says both, and a click opens the details.',
      Demo: PillDemo,
      pros: [
        "Where you look as you're about to spend more, as the desktop app puts its ring under the prompt box.",
        'The figure and its warning in one place, with no separate sign.',
        "Drawn as the agents and commands pills are, so the row stays one family.",
      ],
      cons: [
        "The plan is the account's, but the pill is in each chat, and goes while Skills, Performance or Settings take the chat's place.",
        "The row is already full: in a narrow window the model's name is cut short sooner.",
        'A second meter beside the context meter invites mixing the two up, which Anthropic had to undo in the desktop app.',
      ],
      basis: "Claude's desktop app's usage ring, and CodexBar's two-bar icon",
    },
    {
      letter: 'D',
      name: 'Nothing until a limit nears',
      summary:
        "No figure on screen while there's room. Claude Code's warning brings the sign under the text box, naming the limit, and the details are a Usage tab in Settings, which you can open any time.",
      Demo: QuietDemo,
      pros: [
        'The calmest: no number to watch, for limits most weeks never reach.',
        "The smallest change from today: the sign you have, made clearer, and a tab beside Updates.",
        'As GitHub Copilot and Gemini CLI do, and as Claude Code does in the terminal, with /usage on demand.',
      ],
      cons: [
        "You can't see how much is left without opening Settings.",
        'The first you hear of the weekly limit may be a day or two before it runs out.',
        "It's what you asked to move on from: Anthropic added the VS Code extension's meter for people who want the figure in view.",
      ],
      basis: 'GitHub Copilot, Gemini CLI, and Claude Code in the terminal',
    },
  ],
  recommendation:
    "A. It's always there without being loud, shows both limits, and is the same on every page and system, with the rows about the app rather than inside a chat, which is where Anthropic moved its own meters. Its details draw the bars that B shows all the time, and the sign under the text box brings the warning to where you're looking. B shows more but keeps two rows of bars on screen for something that matters now and then, C puts the account's figure inside every chat and crowds its row, and D hides what you asked to see.",
  wide: true,
};
