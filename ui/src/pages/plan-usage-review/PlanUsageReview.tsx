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
    "Claude's plans limit usage in windows: a 5-hour limit that starts with your first message, a weekly limit across all models, and on Max and Ultra plans a weekly limit on Fable. Anthropic gives each only as a percentage used, never in tokens, and they're shared with claude.ai and Claude's apps on every computer you sign in on. Floqix already reads them from each chat's claude, but only shows a warning from 82% used, as the same amber triangle that marks max effort. Each option shows the same made-up Max account at three moments of its week: pick one over its demo. In all four, the details open with how the week is going, as claude.ai's usage page does, then list every limit with a tick for how much of its window has passed; the warning names the limit Claude Code warns of; and a banner tops the chat once a limit is reached. A pill in the title bar isn't offered, as Floqix draws its own title bar only on Windows.",
  research: [
    {
      name: 'Claude Code for VS Code',
      what: "At the foot of its sessions list, a line for each limit: \"5-hour limit\", a short blue bar, \"36%\" and \"in 3h 34m\" in a lighter grey, then your email and View details, which opens a popup with a bar for each limit and what's using them. Near a limit, a strip tops the prompt box: \"You've used 76% of your weekly limit · resets Sun, Dec 13 at 3:00 PM · Get more usage · View usage\". The context window is a separate circle.",
      url: 'https://github.com/anthropics/claude-code/issues/118944',
    },
    {
      name: 'Claude Code in the terminal',
      what: '/usage stacks a bar for each limit, Current session, Current week (all models) and Current week (Fable), each "NN% used" over "Resets 12:20pm", in one colour even at 100%. Near a limit: "You\'ve used 85% of your session limit · resets 3:45pm".',
      url: 'https://code.claude.com/docs/en/costs',
    },
    {
      name: "Claude's desktop app",
      what: 'A ring with no number, a thin blue arc on a grey track, right of the model and effort under the prompt box, or by your name at the foot of the sidebar. A click lists Session limit, Weekly and Weekly · Fable, each a bar that turns amber, then red, with "Resets in 54 min". Near a limit, a card: "You\'ve used 75% of your Fable limit", with Get more usage.',
      url: 'https://code.claude.com/docs/en/desktop',
    },
    {
      name: 'claude.ai',
      what: 'Settings → Usage opens on how the week is going, "On track. You should reach Tuesday\'s reset with room to spare.", then a bar for each limit with a dark tick captioned "Now: day 3 of 7" and "N% used". The bars turn amber, then red, near a limit, and "Last updated: just now" has a refresh button.',
      url: 'https://www.ai-toolbox.co/claude-management-and-productivity/check-claude-usage-2026',
    },
    {
      name: 'GitHub Copilot in VS Code',
      what: 'Only an icon in the status bar. Pointing at it opens a dashboard: a large "47%" with "used", one bar, and "Resets May 31 at 7:00 PM". From 75% it warns in words rather than colour, and at the limit the icon reads Quota reached.',
      url: 'https://github.com/microsoft/vscode/blob/main/src/vs/workbench/contrib/chat/browser/chatStatus/chatStatusDashboard.ts',
    },
    {
      name: 'Codex CLI',
      what: '/status: "5h limit: [██░░] 10% used (resets 09:47)" and a weekly line, which later versions count down instead, "96% left". It warns at 50, 75, 90 and 95% used, and says when its figures may be stale.',
      url: 'https://github.com/openai/codex/blob/main/codex-rs/tui/src/chatwidget/rate_limits.rs',
    },
    {
      name: 'Gemini CLI',
      what: 'Shows nothing about its quota until 80% is used, then "85% used (Limit resets in 1h)".',
      url: 'https://github.com/google-gemini/gemini-cli/blob/main/packages/cli/src/ui/components/QuotaDisplay.tsx',
    },
    {
      name: 'CodexBar',
      what: 'A menu bar icon of two bars, the 5-hour limit over the week, dimmed when its figures are stale. Its menu has a card for each limit: a thin bar, "2% used", "Resets in 3h 53m" and "Pace: Behind (-42%) · Lasts to reset", with a green or red tick for the pace.',
      url: 'https://github.com/steipete/CodexBar/blob/main/docs/ui.md',
    },
    {
      name: 'Claude Usage Tracker',
      what: 'A big coloured percentage over a thin bar with a white tick for how far through its window you are, and "Resets in 4h 8m (Today 07:00)". Its menu bar icon comes as a battery, a pill, a figure, a ring or a dot.',
      url: 'https://github.com/hamed-elfayome/Claude-Usage-Tracker',
    },
    {
      name: 'Claude usage in VS Code\'s status bar',
      what: 'Extensions people add for it show a status bar item such as "5h:45% 7d:62%", which turns red at a limit, with each limit and when it resets on hover.',
      url: 'https://marketplace.visualstudio.com/items?itemName=long-kudo.vscode-claude-status',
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
        'A Usage row over Skills ends in "5h 35% · Week 14%", as the status bar items people add to VS Code read. Pointing at it says when each resets, and a click opens the details. Near a limit, its figure turns amber with a pie, and the sign under the text box names the limit.',
      Demo: RowDemo,
      pros: [
        'One quiet line, always there, on every page and every system.',
        'Both limits at once, the weekly beside the 5-hour, which users of other meters ask for most.',
        "With the rows about the app rather than a chat, as the plan is the account's.",
        'The smallest of the three that stay on screen: one row.',
      ],
      cons: [
        'No bars and no reset times until you point at it: how full a limit is reads as a number.',
        "Your eyes are seldom at the sidebar's foot, so near a limit it leans on the sign under the text box.",
        "Not what the Claude Code extension shows, so the two read differently.",
      ],
      basis: "The status bar items people add to VS Code for Claude, and Claude's desktop app at the sidebar's foot",
    },
    {
      letter: 'B',
      name: "The extension's bars at the sidebar's foot",
      summary:
        "A line for each limit over Skills, as the Claude Code extension's footer has them: its name, a short bar with a tick for how much of its window has passed, how much is used, and the time to its reset. Pointing at it says when each resets, and a click opens the details.",
      Demo: BarsDemo,
      pros: [
        'What the Claude Code extension for VS Code shows today, and Floqix follows the extension elsewhere, so the two read alike.',
        'Both limits as bars, with the time to each reset, without pointing at anything.',
        "The tick shows at a glance whether you're ahead of an even pace, as claude.ai's usage page marks the day of the week.",
        'The same on every page and every system, with the rows about the app.',
      ],
      cons: [
        'Two lines at the foot all the time, one more than A, for something that matters now and then.',
        "Small figures: at the sidebar's narrowest, the bars get short.",
        'Near a limit it leans on the sign under the text box, as A does.',
      ],
      basis: "Claude Code for VS Code's footer, and claude.ai's tick for the day of the week",
    },
    {
      letter: 'C',
      name: 'A pill under the text box',
      summary:
        'A pill after the model\'s name with two tiny bars, the 5-hour limit over the weekly, and the figure of the one that matters most, "5h 35%". It turns amber, then red, by itself. Pointing at it says both, and a click opens the details.',
      Demo: PillDemo,
      pros: [
        "Where you look as you're about to spend more, as Claude's desktop app puts its ring right of the model and effort.",
        'The figure and its warning in one place, with no separate sign.',
        'Drawn as the agents and commands pills are, so the row stays one family.',
      ],
      cons: [
        "The plan is the account's, but the pill is in each chat, and goes while Skills, Performance or Settings take the chat's place.",
        "The row is already full: in a narrow window the model's name is cut short sooner.",
        "A second meter beside the context meter invites mixing the two up: the desktop app's ring mixed in the context window until October.",
      ],
      basis: "Claude's desktop app's ring, and CodexBar's two-bar icon",
    },
    {
      letter: 'D',
      name: 'Nothing until a limit nears',
      summary:
        "No figure on screen while there's room. Claude Code's warning brings the sign under the text box, naming the limit, and the details are a Usage tab in Settings, which you can open any time.",
      Demo: QuietDemo,
      pros: [
        'The calmest: no number to watch, for limits most weeks never reach.',
        'The smallest change from today: the sign you have, made clearer, and a tab beside Updates.',
        'As GitHub Copilot and Gemini CLI do, and as Claude Code does in the terminal, with /usage on demand.',
      ],
      cons: [
        "You can't see how much is left without opening Settings.",
        'The first you hear of the weekly limit may be a day or two before it runs out.',
        "It doesn't show what you asked to see: how much is used, at a glance.",
      ],
      basis: 'GitHub Copilot, Gemini CLI, and Claude Code in the terminal',
    },
  ],
  recommendation:
    "B. It's what the Claude Code extension for VS Code shows today, which Floqix follows elsewhere: both limits as short bars with the time to each reset, readable without pointing at anything, the same on every page and system, with the rows about the app rather than inside a chat. Its tick adds what claude.ai's usage page marks, how far through each window you are. If the foot should stay smaller, A says the same in one line, without the bars and the reset times. C puts the account's figures inside every chat and crowds its row, and D hides what you asked to see.",
  wide: true,
};
