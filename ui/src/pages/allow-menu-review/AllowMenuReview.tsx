import type { Review } from '@/lib/interfaces/Review';
import { AllInViewDemo } from './components/AllInViewDemo';
import { ButtonsUpTopDemo } from './components/ButtonsUpTopDemo';
import { HowLongDemo } from './components/HowLongDemo';
import { MenuAtChevronDemo } from './components/MenuAtChevronDemo';
import { OpensInCardDemo } from './components/OpensInCardDemo';

// Where the permission prompt's other ways to allow go, now that the chevron's menu opens
// above the whole card, far from the chevron.
export const review: Review = {
  title: 'Where the other ways to allow go',
  intro:
    "The chevron beside Allow once opens the other ways to allow: further edits to the file for the rest of the session, or a command from now on in the project. Today its menu opens above the whole card, lined up with the card's top edge as the + menu is with the text box's, so with a diff in the card it appears about 200px from the chevron you clicked, and grows out of the card's corner rather than the chevron. You'd look for it under the chevron, but the card sits 20px from the window's bottom edge, so nothing fits there unless the buttons move up. Each option handles that its own way, and in each the choices get an icon for how long they last: a clock for the session, an infinity sign for from now on. The demos sit at the bottom of a chat as the card does, with an edit to CLAUDE.md, whose card is tall and has one more way to allow, and npm test, whose card is short and has two. Nothing is allowed: an answer only says what would happen, and Start over brings the card back.",
  research: [
    {
      name: 'Claude Code for VS Code',
      what: 'Asks in a card where the prompt box was, as Floqix does: the question and the diff, then every answer as a numbered row: 1 Yes, 2 Yes, allow all edits and deletes this session, 3 No, with Esc, and a field to tell Claude what to do instead. How long an approval lasts is changed inside its row, with the arrow keys, not in a menu.',
      url: 'https://code.claude.com/docs/en/vs-code-guide#review-a-proposed-edit',
    },
    {
      name: 'Claude Code in a terminal',
      what: "A numbered list under the question: Yes; Yes, and don't ask again for the command, kept for the project; at times Yes, and switch to auto mode; and No. The arrows or a number pick one, and Esc says no.",
      url: 'https://code.claude.com/docs/en/permissions',
    },
    {
      name: 'GitHub Copilot in VS Code',
      what: "A split Allow button with Skip beside it. Its chevron opens a menu of up to eight scopes, such as in this Session, in this Workspace and Always, for the command or the exact command line, anchored to the chevron: under it, or over it when there's no room. Its maintainers have held back from adding more, as that makes \"the already quite complex dropdown even more complex\".",
      url: 'https://code.visualstudio.com/docs/agents/approvals',
    },
    {
      name: 'Gemini CLI',
      what: "A list of choices under the question: Allow once, Allow for this session, Allow for this file in all future sessions, Modify with external editor, and No, suggest changes (esc). The lasting ones name the file they're saved in.",
      url: 'https://github.com/google-gemini/gemini-cli/blob/main/packages/cli/src/ui/components/messages/ToolConfirmationMessage.tsx',
    },
    {
      name: 'OpenAI Codex',
      what: "A list at the foot of its terminal window, a key on each row: Yes, proceed; Yes, and don't ask again for commands that start with the same words; Yes, and don't ask again for this command in this session; No, and tell Codex what to do differently.",
      url: 'https://github.com/openai/codex/blob/main/codex-rs/tui/src/bottom_pane/approval_overlay.rs',
    },
    {
      name: 'Zed',
      what: "A menu on the tool's card in the conversation: Allow once and Deny once, Always for the tool, and Always for a pattern of its input when it can find a safe one.",
      url: 'https://zed.dev/docs/ai/tool-permissions',
    },
    {
      name: "Claude's desktop app",
      what: 'To open a site in its browser pane, a card with Deny and up to two of Allow once, Allow for this session and Always allow, each a button of its own.',
      url: 'https://code.claude.com/docs/en/desktop',
    },
    {
      name: 'Chrome',
      what: "Since Chrome 116, a site asking for the camera or location gets Allow this time, Allow on every visit and Don't allow, each a button of its own, stacked. Google's studies found people often aren't ready to decide for good, and a button for each makes plain which one is temporary.",
      url: 'https://developer.chrome.com/blog/one-time-permissions',
    },
    {
      name: 'Firefox',
      what: 'Until Firefox 53, in 2017, its permission prompts were a split button whose dropdown held Always Share Location and Never Share Location. Mozilla made them two buttons and a Remember this decision checkbox, so the other answer would be "a top-level choice outside of the drop-down menu", and later noted that almost nobody notices the checkbox.',
      url: 'https://bugzilla.mozilla.org/show_bug.cgi?id=1282768',
    },
    {
      name: 'iPhone and Android',
      what: 'Asking for your location, both make the one-time grant a button of its own beside the lasting one: Allow Once beside Allow While Using App on iPhone, Only this time on Android.',
      url: 'https://developer.android.com/about/versions/11/privacy/permissions',
    },
    {
      name: "Apple's guidelines",
      what: 'A pull-down button should list at least three items: for one or two, use buttons instead. A disclosure control goes right by what it shows and hides, as the Save dialog grows to show more.',
      url: 'https://developer.apple.com/design/human-interface-guidelines/pull-down-buttons',
    },
    {
      name: 'Nielsen Norman Group',
      what: "The options in a split button's menu \"can have low discoverability\", and its small arrow is \"a major limiting factor on its usability\". Atlassian's guide adds that people mostly use the main button, as the small menu is easy to miss.",
      url: 'https://www.nngroup.com/articles/split-buttons/',
    },
    {
      name: "Chrome's guide to dropdowns",
      what: 'A menu "must remain tethered to a trigger element" as it fits itself to the window: when it would run off the bottom, it flips to open above what opened it.',
      url: 'https://developer.chrome.com/docs/modern-web-guidance/guides/ui-atoms/viewport-aware-dropdowns',
    },
    {
      name: 'Anthropic',
      what: "Claude Code's users accept 93% of its permission prompts, which Anthropic calls approval fatigue: \"people stop paying close attention to what they're approving\".",
      url: 'https://www.anthropic.com/engineering/claude-code-auto-mode',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'The menu opens at the chevron',
      summary:
        "Today's card, with the menu opening where you click: its bottom edge 6px above the chevron and its right edge lined up with the split pill's, growing out of that corner, as wide as its rows. While it's open, it covers the end of the diff. The switch puts it back where it opens today, to compare.",
      Demo: MenuAtChevronDemo,
      pros: [
        'The smallest change: one placement, and the card stays as it is.',
        "The menu appears where you're looking and pointing, and grows out of the chevron, so it's plainly the chevron's.",
        'Menus at the bottom of a window open upward from their button, so it behaves as people expect.',
        'Nothing in the card or the chat moves.',
      ],
      cons: [
        "The other ways to allow stay hidden behind a 28px chevron, so the session's choice, which saves being asked again, is easy to miss.",
        "While it's open, it covers part of the diff or command you're deciding on.",
        "Two clicks for the session's choice, as today.",
      ],
      basis: "GitHub Copilot in VS Code, whose Allow menu opens at its chevron, and Chrome's guide to dropdowns",
    },
    {
      letter: 'B',
      name: 'The card opens to show them',
      summary:
        'The chevron unfolds the other ways to allow in the card itself: the card grows upward into the chat, and they appear as rows right over the buttons, as the chevron turns to point up. The chevron or Escape folds them away again. The switch puts them under the buttons instead, where you might look first.',
      Demo: OpensInCardDemo,
      pros: [
        'Nothing floats over the chat or the diff: the choices are part of the card, next to the button that opened them.',
        "There's always room: the card grows up into the chat, as the text box does when you write.",
        "The rows have the card's whole width, so a long path fits.",
        'Above the buttons, the chevron stays under your pointer, so a second click folds them away.',
      ],
      cons: [
        'Still hidden until you open it, as in A.',
        "The card's top and the diff jump up as it opens.",
        'Under the buttons, the buttons jump up from under your pointer and the rows arrive under it, so a quick double click could choose one. The demo ignores clicks on the rows for 0.4s after they open.',
      ],
      basis: "Apple's disclosure controls, such as the Save dialog growing to show more",
    },
    {
      letter: 'C',
      name: "They're in the card from the start",
      summary:
        "No chevron and no menu: the other ways to allow are listed in the card as it comes, between what it asks about and the buttons, each with its icon. Deny and Allow once stay at the bottom right, where they are today. The switch lays every answer out as one list instead, as Claude Code's extension for VS Code does.",
      Demo: AllInViewDemo,
      pros: [
        "Nothing to find: the session's choice is always in view, as in Claude Code itself.",
        'One click for any answer, and nothing opens, moves or covers the diff.',
        'Over the buttons, Allow once and Deny keep their place at the bottom right of every card.',
        "The rows have the card's whole width, so a long path fits.",
      ],
      cons: [
        'The card is 42px taller with one more way to allow, and 74px with two, every time it asks, so less of the chat shows. As one list, it grows 70px and 102px, and Allow once is no longer the blue button.',
        'More to read at every ask, which you may learn to skip.',
        'A broader grant is one click away, as close as Allow once.',
      ],
      basis:
        "Claude Code, in VS Code and in a terminal, Gemini CLI and Codex, which list every answer; Chrome, Firefox, iPhone, Android and Claude's desktop app, which give each a button of its own; and Apple's advice to use buttons for one or two items",
    },
    {
      letter: 'D',
      name: 'Pick how long, then Allow',
      summary:
        "No menu: at the left of the buttons, a picker of how long to allow it, Once, This session or Always, set to Once on every card. As you pick, Allow says exactly what it'll do, in the words the menu has today.",
      Demo: HowLongDemo,
      pros: [
        'The choice is always in view, and takes no more room than today.',
        'Allow says what will happen before you press it.',
        'A broader grant takes two deliberate steps, so it never happens by accident.',
      ],
      cons: [
        "Still two clicks for the session's choice, and a picker on every card.",
        "Allow's label grows with the choice, which moves Deny to the left.",
        "The picker's names are short, so what This session covers is spelled out only on Allow.",
        "Firefox found almost nobody notices its Remember this decision box beside the buttons, and a picker there may go as unseen.",
      ],
      basis: "Claude Code for VS Code, where how long an approval lasts is changed inside its row, and Firefox's Remember this decision",
    },
    {
      letter: 'E',
      name: 'The buttons move up beside the question',
      summary:
        'Deny and Allow once move up to the right of the question, with what it asks about under them. The chevron then has room below it, and its menu drops down over the diff, as menus usually do.',
      Demo: ButtonsUpTopDemo,
      pros: [
        "The menu opens under the chevron, where you'd look for it.",
        'The question and its answers are on one line, and the card is 28px shorter.',
      ],
      cons: [
        "The buttons no longer stay put: they sit wherever the card's top lands, higher for a longer diff, so your hand can't learn where Allow is.",
        'You read the diff, then go back up to answer it.',
        "The menu covers the diff you're deciding on.",
        'A long question wraps beside the buttons.',
      ],
      basis: "menus that drop down from their button, as Copilot's Allow menu does when it has room",
    },
  ],
  recommendation:
    "C, with the other ways over the buttons. Claude Code itself, in VS Code and in a terminal, Gemini CLI and Codex all list every answer rather than hide some; Firefox took its permission prompts out of a split button's dropdown for the same reason; and Apple's guidelines say to use buttons rather than a menu for one or two items, which is all this menu ever holds. Allowing for the session is the answer that spares you the next ask, so it shouldn't need finding, and Deny and Allow once keep the place your hand knows, at the card's bottom right. It costs 42px with one more way to allow and 74px with two. If you'd rather keep the card as short as it is, A is the fix for the menu itself: it opens where you click, as Copilot's does in VS Code.",
  wide: true,
};
