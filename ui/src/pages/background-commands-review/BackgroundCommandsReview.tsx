import type { Review } from '@/lib/interfaces/Review';
import { MapDemo } from './components/map-demo/MapDemo';
import { PopupDemo } from './components/popup-demo/PopupDemo';
import { SidePanelDemo } from './components/side-panel-demo/SidePanelDemo';
import { StripDemo } from './components/strip-demo/StripDemo';

// How the chat shows the commands Claude leaves running in the background, apart from
// its subagents.
export const review: Review = {
  title: 'How the chat shows commands running in the background',
  intro:
    "Claude can leave commands running in the background, such as a dev server or a test run, as it leaves subagents working. The chat shows its subagents, but of a command it shows only claude's first answer, \"Command running in background with ID: …\", and nothing says when it ends. claude tells the app the rest as it goes: each command's description and command line, when it starts and ends and how it exited, the end of its output whenever the app asks, which costs no tokens, and a way to stop it. In every option, a command stays apart from a subagent the same way: the colour says the state, as a subagent's dot does, green while it runs, red once it failed and grey once it's done, and the shape says the kind, a filled terminal where a subagent has a round dot. In every option, too, a command's step in the conversation gets a line under it, as a subagent's call has, and when a command ends while Claude waits, a line says so where Claude starts on it. The options differ in where you see all the commands at once, with their output and Stop. Each demo plays the same script: the dev server runs until you stop it, the tests fail after about 14 seconds, and the subagent runs a lint that passes. Nothing runs for real.",
  research: [
    {
      name: 'Claude Code for VS Code',
      what: "The reference for our agents pill and agent map. Background commands share the agents pill, which counts them, \"2 tasks\", only while no subagent works, so a session with both shows only \"N agents\". The agent map lists them under its tree of subagents, \"3 background tasks\", each with its name, a clock and its kind; a row opens a card with the command, its output, read each second while it runs, and Stop. In its new look, which you turn on in its settings, a command's card in the conversation also says \"Started in the background\" with Show output, and a Running, Failed or Stopped chip; and when it ends, a quiet row says Command \"…\" Finished, or Exit code 1 in red.",
      url: 'https://marketplace.visualstudio.com/items?itemName=anthropic.claude-code',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'A commands pill with its own popup',
      summary:
        "A second pill after the agents pill, with the terminal mark and how many commands run, \"1 command\". It opens Background commands: a row for each, running first, with its command line and, while it runs, the last line it printed. A row, or a command's line in the conversation, opens its card: the end of its output, printing as it comes, with Copy command and Stop command.",
      Demo: PopupDemo,
      pros: [
        'Commands get an indicator and a place of their own, built as the agents pill and the agent map are, so the two read as a pair and there is nothing new to learn.',
        "From the pill, one click shows every command's last line, and two its output.",
        'The agent map stays about agents.',
      ],
      cons: [
        "A fourth thing in the row under the text box, so in a narrow chat the model's name is cut short sooner.",
        "The output is in a popup, so you can't watch the dev server while you write.",
        'The extension keeps commands in its agent map instead.',
      ],
      basis: "our agents pill and agent map, which follow the Claude Code extension for VS Code's",
    },
    {
      letter: 'B',
      name: 'Commands in the agent map, with their own half of the pill',
      summary:
        "As the Claude Code extension for VS Code does it: the agent map lists the commands under its tree of subagents, \"3 background commands\", and a row opens the command's card, with its output and Stop. Where the extension's pill then says only \"N agents\", ours gives each kind its own half and mark: \"● 1 agent · ▪ 1 command\".",
      Demo: MapDemo,
      pros: [
        'Follows the extension, as the agents pill and the agent map already do.',
        'One place, and one pill, for everything working in the background.',
        'A command a subagent started sits with the rest, saying who started it.',
      ],
      cons: [
        'To reach a command you open the agent map and look past its agents; with many subagents the list is pushed down.',
        'The pill is long while both kinds are there.',
        'The commands sit in a popup titled Agent map.',
      ],
      basis: 'the Claude Code extension for VS Code, whose agent map lists background tasks under its tree',
    },
    {
      letter: 'C',
      name: 'A commands pill that opens the side panel',
      summary:
        "A's pill, but it opens the chat's side panel on the commands: a part for each, with the end of its output printing as it comes, and a stop button. The panel stays open beside the chat while you write, and the pill or its ✕ closes it.",
      Demo: SidePanelDemo,
      pros: [
        "You can watch the dev server or a test run while you go on talking to Claude, as in an editor's terminal panel.",
        "Room for several commands' output at once, in the side panel the chat already has, which is empty for now.",
      ],
      cons: [
        "It takes width from the chat while it's open.",
        'The commands pill opens a panel where the agents pill opens a popup, so the two work differently.',
        "Commands would be the side panel's first use, ahead of the Summary and Files planned for it.",
      ],
    },
    {
      letter: 'D',
      name: 'A strip above the text box',
      summary:
        "No pill for commands: while one runs, or has ended and you haven't cleared it, a strip just above the text box has a row for it, with the last line it printed, its time and a stop button. A row opens the end of its output in place.",
      Demo: StripDemo,
      pros: [
        "Each command's latest line stays in view without a click, where you look as you write.",
        'Stop is one click away.',
      ],
      cons: [
        'It takes room from the conversation for as long as commands run, and a dev server runs all session.',
        'Commands get a strip where agents get a pill, so the row under the text box no longer shows all the work in the background.',
        'Several commands make a tall strip.',
      ],
    },
  ],
  recommendation:
    "A. It gives commands their own indicator and their own place, as you asked, built the way the agents pill and the agent map work, so the two read as a pair: a round dot for agents and a terminal for commands, in the same colours. B follows the extension more closely, but you'd open the agent map and look past its agents to reach a command. C's side panel would be worth adding later, from a button on a command's card, for keeping a long-running command such as a dev server in view, rather than as the main place. D keeps every command's last line in view, but takes the conversation's room for as long as a dev server runs.",
  wide: true,
};
