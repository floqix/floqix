import type { Review } from '@/lib/interfaces/Review';
import { CaretDemo } from './components/caret-demo/CaretDemo';
import { FlatListDemo } from './components/flat-list-demo/FlatListDemo';
import { GroupedDemo } from './components/grouped-demo/GroupedDemo';
import { HighlightDemo } from './components/highlight-demo/HighlightDemo';

// How the text box lists the commands and skills you can run when you type a slash, as
// an editor's IntelliSense lists completions.
export const review: Review = {
  title: 'A menu of commands and skills when you type /',
  intro:
    "Today the text box only knows a slash command once you've sent it. Here are four ways for a slash to open a menu of what you can run, filtered as you type. I've assumed the list comes from claude itself: its answer to the initialize request, which the app already asks for the models, lists every command the session has, Claude Code's own, your skills and the project's, plugins' skills and MCP servers' prompts, each with a description and what it takes after its name, and claude says when the list changes, as when you install a skill. So it's the same in a container and on an SSH host. Claude doesn't say where a command comes from, so the app works out what it is from its name. Those a window can't run, such as /doctor, are left out. Every demo has the same commands, matches as Claude Code's own menu matches, from the start of a name or of a word in it, ignoring - : and _, or an alias, and takes the same keys: Up and Down, Tab to put the command in the box, Enter to run one that needs nothing after its name, and Escape. Only how the menu looks and what it shows differ. Nothing is sent anywhere.",
  research: [
    {
      name: 'Claude Code',
      what: 'Its menu lists built-in commands, skills, plugins’ skills and MCP prompts, with each skill’s argument-hint. It matches from the start of a name or a word in it, ignoring : _ and -, and aliases. Tab completes and Enter runs. Typed later in a message, after a space, it only completes the name.',
      url: 'https://code.claude.com/docs/en/interactive-mode',
    },
    {
      name: 'Claude Code for VS Code',
      what: 'A / button or a typed slash opens one menu that mixes commands with settings and actions, such as switching account or the model, and marks those that open a terminal.',
      url: 'https://code.claude.com/docs/en/vs-code',
    },
    {
      name: 'Claude Agent SDK',
      what: 'Gives each command a name, a description, an argument hint, aliases, and whether it comes with Claude Code, but not whether it’s a personal skill or the project’s. A commands_changed message replaces the list when it changes.',
      url: 'https://code.claude.com/docs/en/agent-sdk/slash-commands',
    },
    {
      name: 'Zed',
      what: 'Lists Claude Code’s commands in the editor’s completion menu at the cursor, fuzzy-matched, in sections ordered by their best match, with the description in a card beside the list.',
      url: 'https://zed.dev/docs/ai/external-agents',
    },
    {
      name: 'Cline',
      what: 'A panel above the text box in sections, Default, Workflows and MCP prompts, matched from the start of the name. Only the first command in a message counts, and once picked it’s highlighted in the text, which stays plain text.',
      url: 'https://github.com/cline/cline/blob/main/apps/vscode/webview-ui/src/components/chat/SlashCommandMenu.tsx',
    },
    {
      name: 'Roo Code',
      what: 'Opens only when the message starts with a slash. Each row shows /name with what it takes in grey after it and the description under it, fuzzy-matched.',
      url: 'https://docs.roocode.com/features/slash-commands',
    },
    {
      name: 'Continue',
      what: 'A menu at the cursor, opened only at the start of a line. A picked prompt becomes a block in the text box rather than text.',
      url: 'https://docs.continue.dev/customize/deep-dives/prompts',
    },
    {
      name: 'Slack',
      what: 'Only at the start of a message. A panel above the box lists each command with its usage hint and description, and the app it comes from.',
      url: 'https://slack.com/help/articles/201259356-Use-built-in-slash-commands',
    },
    {
      name: 'WAI-ARIA Authoring Practices',
      what: 'The combobox pattern: the focus stays in the text, the arrows move the active option, Escape closes the list, and the list is announced as the text box’s.',
      url: 'https://www.w3.org/WAI/ARIA/apg/patterns/combobox/',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'One list above the text box',
      summary: 'A panel as wide as the text box opens above it, as the menus under the box do. Each row has /name, what it takes after its name in grey and its description, and ends in Built-in, Skill, Plugin or MCP. The best match is at the top and picked.',
      Demo: FlatListDemo,
      pros: [
        'Works as Claude Code’s own menu does, so what you know from the terminal holds here.',
        'Needs nothing but claude’s list, so it’s the same on the local machine, in a container and on an SSH host.',
        'The simplest to build and to read, and wide enough for descriptions even at 440px.',
      ],
      cons: ['With dozens of skills and plugins, one list is long until you type a few letters.', 'Doesn’t say whether a skill is yours or the project’s, as claude doesn’t.'],
      basis: 'Claude Code’s menu, Slack and Roo Code',
    },
    {
      letter: 'B',
      name: 'Sections, with skills to install',
      summary:
        'A’s panel in sections: Recently used, In this session, Your skills and the project’s, Plugins, MCP prompts, Claude Code, and last, the Skills page’s skills that aren’t installed in the session. Taking one of those installs it, as the + menu does, and puts it in the box.',
      Demo: GroupedDemo,
      pros: [
        'Finds the skills you’ve collected on the Skills page without opening the + menu first.',
        'Sections make a long list scannable, and Recently used puts what you run most within a key or two.',
        'The sections go by their best match once you type, so the best command is still at the top.',
      ],
      cons: [
        'Says more than claude does: whose a skill is comes from the Skills page, which has to be matched to claude’s list by name.',
        'Installing from the menu does two things at once, which the + menu keeps apart.',
        'Headings take room, so fewer commands show at once.',
      ],
      basis: 'Zed’s sections, Cline’s Default and MCP sections, and the + menu’s Skills list',
    },
    {
      letter: 'C',
      name: 'A menu at the cursor, with details beside it',
      summary: 'A narrow list of names opens at the slash itself, wherever it is in the message, as an editor’s completions do, and a card beside it says what the picked command does, what it is, and its other names.',
      Demo: CaretDemo,
      pros: ['Your eyes stay where you’re typing, even mid-message.', 'The card has room for a whole description, where a row truncates it.', 'Feels like IntelliSense, as you asked.'],
      cons: [
        'You read the description only for the command picked, so comparing them takes the arrows.',
        'Two panels side by side need 470px, so in a narrow window they move left of the slash.',
        'Unlike the app’s other menus, which open from the row under the box.',
      ],
      basis: 'Zed’s completion menu and documentation card, Continue, and VS Code’s IntelliSense',
    },
    {
      letter: 'D',
      name: 'One list, and the command highlighted in the box',
      summary: 'A’s panel, and once a message starts with a command claude has, it’s highlighted in the text box, with what it takes after its name in grey until you type it, so you can tell before you send that it will run as a command.',
      Demo: HighlightDemo,
      pros: [
        'Shows what will run, and what to type next, after the menu has closed.',
        'The message stays plain text, so sending, queueing, editing a queued message and dictation work as they do now.',
        'Could go with B or C as well as A.',
      ],
      cons: ['One more thing to keep in step with the text, such as when the text box scrolls.', 'The grey words can be mistaken for text you typed.'],
      basis: 'Cline’s highlight, and Claude Code’s argument hints',
    },
  ],
  recommendation:
    'B, with D’s highlight. One list (A) is where everyone starts, but the app’s skills live on the Skills page, and B lets you reach them from the slash, with Recently used for what you run most. D’s highlight is small and makes it clear what will run. If whose a skill is turns out hard to match reliably, A with D is the fallback.',
  wide: true,
};
