import type { Review } from '@/lib/interfaces/Review';
import { ModelAndEffortDemo } from './components/model-and-effort-demo/ModelAndEffortDemo';
import { ModelMenuDemo } from './components/ModelMenuDemo';
import { TwoButtonsDemo } from './components/two-buttons-demo/TwoButtonsDemo';

// The design review of how you pick the model a chat works with, under the text box
// (see src/pages/CLAUDE.md).
export const review: Review = {
  title: 'Picking the model a chat works with',
  intro:
    "Under the text box, the app shows the model and effort level Claude works with, such as Opus 5.5 Max, but you can't change them there: they come from Claude Code's own settings, which today say Opus 5.5 at Max for you. Each option below makes the model something you pick under the text box. The list is the one your claude gives when asked, so a new model shows up as soon as Claude Code offers it: Default, which leaves the choice to Claude Code's settings as today, the four current models, each with what it's for, and the older ones under More models. Each demo starts where you are now, on Default, which runs Opus 5.5, at Max effort. Whether a pick holds for its chat only, with a new chat starting on the last one, as the permission mode does, or for every chat and for claude in the terminal too, as in Claude Code for VS Code, doesn't change how it looks, so that's a choice of its own.",
  research: [
    {
      name: 'Claude Code for VS Code',
      what: "A model button under the message box opens a list of the models claude offers, with the older ones folded under More models and the effort level in the same menu. A pick is saved in Claude Code's settings, so every new chat, and claude in the terminal, starts on it.",
      url: 'https://code.claude.com/docs/en/vs-code',
    },
    {
      name: 'Claude Code in a terminal',
      what: '/model opens a list of models where you can also set the effort level: Enter switches and keeps the pick for new sessions, and s switches only this session. /effort sets the level on its own.',
      url: 'https://code.claude.com/docs/en/model-config',
    },
    {
      name: 'Zed',
      what: 'Its Claude Code adapter offers the models claude lists and, as a separate option, the effort levels the picked model has, and Zed opens new threads on the last pick.',
      url: 'https://github.com/agentclientprotocol/claude-agent-acp',
    },
    {
      name: 'Conductor',
      what: 'A model picker for each chat, with favorites, beside toggles for effort and fast mode, each with a keyboard shortcut.',
      url: 'https://www.conductor.build/changelog/0.85.0-sections-routines-and-a-new-model-picker',
    },
    {
      name: 'Vibe Kanban',
      what: 'A model selector in the message box, which lists the models you used recently and remembers the last effort level for each model.',
      url: 'https://github.com/BloopAI/vibe-kanban',
    },
    {
      name: 'opcode',
      what: 'A choice of Sonnet or Opus in the prompt box, for each message.',
      url: 'https://github.com/winfunc/opcode',
    },
    {
      name: 'GitHub Copilot in VS Code',
      what: 'A model picker in the chat box switches the model the conversation uses.',
      url: 'https://code.visualstudio.com/docs/agent-customization/language-models',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'A model menu, with effort as it is',
      summary:
        "The model under the text box becomes a button, drawn as the permission mode's beside it, and opens a menu drawn as that one's: each model's name over what it's for, a check on the one in use, and More models, which opens the older ones in place. The effort level still shows after the model, as Claude Code's settings have it, and isn't picked here.",
      Demo: ModelMenuDemo,
      pros: [
        'The smallest change: what you read today becomes the place to change it.',
        "One button and one menu, which look and work like the permission mode's beside them.",
        'Nothing to pick that your settings would overrule: effort stays as they have it.',
      ],
      cons: [
        "Effort can't be changed in the app: it stays as Claude Code's settings have it, Max for you.",
        'What a model does to the effort level, such as Haiku 4.5 having none, shows only once you pick it.',
      ],
      basis: "opcode's and Vibe Kanban's model pickers in the message box",
    },
    {
      letter: 'B',
      name: 'Model and effort in one menu',
      summary:
        "A's button and menu, with the effort level at the menu's foot: the levels the picked model has, as a strip of tabs like the Performance page's, and under it what the level in use is for. The button says both, Opus 5.5 Max, as the label does today.",
      Demo: ModelAndEffortDemo,
      pros: [
        'As in Claude Code for VS Code, and in /model in a terminal, so it works the way Claude Code already does.',
        'Effort sits by the model it belongs to: the strip offers only the levels that model has, and says so for one with none.',
        'Still one button in the row, so a narrow chat has room.',
      ],
      cons: [
        'A bigger menu: 384px wide so the five levels fit, and taller with the strip.',
        'Changing effort alone means opening the model menu.',
        'On your computer, CLAUDE_CODE_EFFORT_LEVEL in your Claude Code settings fixes effort at Max and outranks any pick, so the strip would show it locked until that line goes.',
      ],
      basis: "Claude Code for VS Code, Claude Code's /model in a terminal",
    },
    {
      letter: 'C',
      name: 'Two buttons, model and effort',
      summary:
        "A's model button and menu, and beside it an effort button, with signal bars and the level's name, which opens a menu of the levels the picked model has, each with what it's for. A model with no levels has no effort button.",
      Demo: TwoButtonsDemo,
      pros: [
        'Effort is one click away, without opening the model menu.',
        'Each menu is short and does one thing.',
        'Each button says plainly what it sets.',
      ],
      cons: [
        'Two buttons in a row that already holds the +, the context meter, the agents and commands pills and the permission mode, so a narrow chat runs out of room sooner.',
        'What Claude runs on is split across two buttons.',
        'The same lock on your computer as B: the effort variable fixes it at Max.',
      ],
      basis: "Zed's Claude Code adapter, Conductor's effort toggle",
    },
  ],
  recommendation:
    "B. One button says what Claude runs on, as the label does today, and its one menu sets both, offering only the effort levels the picked model has, as Claude Code for VS Code and /model do. If you'd rather leave effort to Claude Code's settings for now, A is the same button and menu without the strip, and the strip can come later. Either way, an effort pick only takes for you once CLAUDE_CODE_EFFORT_LEVEL is out of your Claude Code settings.",
  wide: true,
};
