import type { Review } from '@/lib/interfaces/Review';
import { ChipDemo } from './components/chip-demo/ChipDemo';
import { HighlightDemo } from './components/highlight-demo/HighlightDemo';
import { MenuOnlyDemo } from './components/menu-only-demo/MenuOnlyDemo';
import { StripDemo } from './components/strip-demo/StripDemo';

// How a task's description helps you name the skills Claude has in the task's project,
// and shows which names it recognizes, as an editor's IntelliSense does.
export const review: Review = {
  title: 'Skills in a task’s description',
  intro:
    'When you write a task, you should be able to name a skill, such as /ui_ux_design, and have Floqix help: list the skills as you type a slash, and show which names it recognizes. Here are four ways. What a name does matters here. A task reaches Claude in the message that starts it, after "Work on T-27: …", so a /name in the description is never at the start of the message. Claude Code’s docs say a name after plain text doesn’t run the skill but gives Claude permission to use it while it works. So "recognized" means Claude has that skill in this project and may use it, never that it will run. I’ve assumed the skills come from claude itself, as the chat’s slash menu reads its commands: from a claude started in the task’s folder on its host, so a task with No project has only your own and plugins’ skills, and changing the project changes them. They’re read when the task’s page opens, since the page has to mark what you wrote before. Only skills are listed, not Claude Code’s own commands or MCP servers’ prompts, which a message can’t use. Every demo starts from the same task, uses the chat’s menu rows and matching, opens the menu only after a space or at the start of a line, closes it once nothing matches (so /etc/hosts and /health are left alone), and takes the same keys: Up and Down, Tab or Enter to complete, Escape. Enter starts a new line unless a row is picked, so a typo never gets swapped silently. Only what you see after the menu closes differs. Pick staging to see a project whose SSH host is offline. I left out a separate Skills field beside Project: Claude reads the description, so it would change what a task is and what Claude is sent, for no clearer result than D.',
  research: [
    {
      name: 'Claude Code skills',
      what: 'A /name at the start of a message runs the skill. After plain text, as a separate word with no punctuation attached, it only gives Claude permission to use it. argument-hint is shown during autocomplete.',
      url: 'https://code.claude.com/docs/en/skills',
    },
    {
      name: 'Claude Code’s menu',
      what: 'Completes a command partway through a prompt after a space, matching only from the start of a name, so a path such as /tmp/notes.md doesn’t keep the list open. It runs a command only when it starts the message.',
      url: 'https://code.claude.com/docs/en/interactive-mode',
    },
    {
      name: 'Claude Code for VS Code, issue 61861',
      what: 'Its prompt box shows attachments as chips that people found they couldn’t remove with Backspace or Delete. They asked for a ✕ and keyboard deletion. The issue was closed as not planned.',
      url: 'https://github.com/anthropics/claude-code/issues/61861',
    },
    {
      name: 'GitHub Copilot Chat in VS Code',
      what: 'Context you add with # appears as pills inside the prompt’s text, behind an experimental setting that’s on by default. You preview a pill by pointing at it or by moving to it with the arrow keys.',
      url: 'https://code.visualstudio.com/docs/copilot/chat/copilot-chat-context',
    },
    {
      name: 'VS Code prompt files',
      what: 'A prompt file can name tools in its text. One that isn’t available is ignored, with nothing to say so.',
      url: 'https://code.visualstudio.com/docs/copilot/customization/prompt-files',
    },
    {
      name: 'VS Code IntelliSense',
      what: 'A list at the cursor with a details pane for the item picked. Quick suggestions are on in code but off in comments and strings. Enter can be set to accept only when that changes the text.',
      url: 'https://code.visualstudio.com/docs/editing/intellisense',
    },
    {
      name: 'VS Code language features',
      what: 'Once the text is written: diagnostics underline problems, a hover shows what a symbol is, and code actions offer a fix beside a problem, such as a likely name.',
      url: 'https://code.visualstudio.com/api/language-extensions/programmatic-language-features',
    },
    {
      name: 'GitHub',
      what: 'Typing @, # or : in a plain text box opens a list that filters as you type. Tab or Enter completes. The text stays plain Markdown, and references become links only once it’s shown.',
      url: 'https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax',
    },
    {
      name: 'GitHub’s text-expander-element',
      what: 'Wraps a plain textarea. It opens its menu next to the text being expanded, replaces what’s typed with the item’s text, and adds a space after it.',
      url: 'https://github.com/github/text-expander-element',
    },
    {
      name: 'Primer InlineAutocomplete',
      what: 'Opens under the cursor and flips above it when there’s no room. It accepts with Enter by default, and warns that taking over Tab needs care. It suggests no more than about five items.',
      url: 'https://primer.style/product/internal-components/inline-autocomplete',
    },
    {
      name: 'Linear',
      what: 'Its editor turns an issue ID you type or paste into a link to that issue, and records the issue as related.',
      url: 'https://linear.app/docs/editor',
    },
    {
      name: 'Zed',
      what: 'Its agent panel lists skills among the things @ can mention. Code pasted from a buffer becomes a mention, and a separate shortcut pastes it as raw text.',
      url: 'https://zed.dev/docs/ai/agent-panel',
    },
    {
      name: 'Notion, as one critic found it',
      what: 'Its command panel opens on a slash mid-sentence and stays open as you keep typing, until you press Escape.',
      url: 'https://grumpy.website/253',
    },
    {
      name: 'Microsoft 365 Copilot forum',
      what: 'People complain that every slash opens the menu, in Unix paths and HTML closing tags too. They ask for a way to turn it off.',
      url: 'https://techcommunity.microsoft.com/discussions/microsoft365copilot/painful-behavior-of-slash--in-chat-prompts/4416425',
    },
    {
      name: 'WAI-ARIA combobox pattern',
      what: 'List autocomplete with manual selection. The focus stays in the text and the arrows move the active option, which aria-activedescendant names. Escape closes the list and leaves the text as it was.',
      url: 'https://www.w3.org/WAI/ARIA/apg/patterns/combobox/',
    },
    {
      name: 'Wikimedia chip input',
      what: 'Testing found nothing that ties the chips to the input for a screen reader, and a remove button you can’t reach with Tab.',
      url: 'https://phabricator.wikimedia.org/T344849',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'The menu only',
      summary: 'Typing a slash opens the chat’s skill rows under the line, at the slash. Once you’ve completed a name, the description is plain text again, with nothing to show it’s a skill.',
      Demo: MenuOnlyDemo,
      pros: [
        'The smallest change: the chat’s menu, in the description.',
        'The description stays a plain textarea, so editing, pasting, undo and saving work as they do now.',
        'Nothing to keep in step with the text.',
      ],
      cons: [
        'Shows nothing once the menu closes. A typo, a skill written before the feature, or one the new project lacks looks like any other text.',
        'Doesn’t really answer "show me which skills it recognizes".',
      ],
      basis: 'GitHub’s textarea autocomplete and Claude Code’s mid-prompt completion',
    },
    {
      letter: 'B',
      name: 'Marked in the text, with a card at the cursor',
      summary:
        'A’s menu. Once written, a skill the project has is in link blue on a faint fill. A likely typo gets an amber wavy underline. A name written like a skill’s that the project lacks gets a grey dotted one. With the cursor in a name, a card under it says what the skill does, or offers "Change to /code-review" for a typo.',
      Demo: HighlightDemo,
      pros: [
        'The closest to IntelliSense: completion, then highlighting, a details card and a quick fix, as VS Code does in code.',
        'Marks every skill the text names, however it got there: typed, pasted or written before the feature.',
        'The text stays plain, so it’s exactly what Claude reads, and a screen reader reads it as it is. The card is announced as it opens.',
        'Changing the project updates the marks at once.',
      ],
      cons: [
        'The marks are drawn in a layer behind the textarea, which has to match its wrapping exactly. That’s the trickiest piece to build and to test.',
        'The card follows the cursor, not the pointer, as a textarea can’t tell which word you point at. Clicking a name shows it.',
        'A skill only in floqix shows as unrecognized under No project. That’s right, but it can surprise.',
      ],
      basis: 'VS Code’s diagnostics, hovers and code actions; GitHub’s plain-text references',
    },
    {
      letter: 'C',
      name: 'Skills as chips in the text',
      summary:
        'A’s menu. A completed skill, or one the text named when it opened, becomes a chip you can’t type into. Backspace deletes it whole, and clicking it or putting the cursor after it opens its card. If you pick a project without that skill, the chip stays, grey and struck through. A box under it shows the plain text Claude would get.',
      Demo: ChipDemo,
      pros: [
        'The strongest signal: a skill reads as one thing, apart from the words around it.',
        'A chip keeps what you meant when the project changes, rather than falling back to plain words.',
        'Copilot Chat is moving its prompt this way, and it’s how Linear and Notion show a mention.',
      ],
      cons: [
        'Replaces the textarea with an editable rich-text field. Undo, IME input, pasting, selection and the task editor’s images and saving all need work, and that’s where chip editors break.',
        'Chips need deliberate screen reader work, and the docs record complaints about chips that can’t be removed with the keyboard.',
        'A /name you type without the menu stays plain text, so the same skill can show two ways.',
      ],
      basis: 'GitHub Copilot Chat’s inline pills, Linear’s and Notion’s mentions, Zed',
    },
    {
      letter: 'D',
      name: 'A list of the skills under the description',
      summary:
        'A’s menu and a plain description. Under it, a Skills line lists each skill the text names, once each: a book for one the project has, an amber triangle with a dashed edge for a typo or a missing one. Clicking a pill selects that name in the text and opens its card, with the same fix for a typo.',
      Demo: StripDemo,
      pros: [
        'The text stays a plain textarea, with nothing drawn over it, so nothing can drift out of step.',
        'One glance shows every skill the task names, and which are wrong, without reading the whole description.',
        'The pills are buttons, so they work with the keyboard and a screen reader as they are.',
      ],
      cons: [
        'What it says is away from where you type: you look down to check a name.',
        'Says the same thing twice, in the text and in the list, and takes a row of the page.',
      ],
      basis: 'Linear’s related issues, VS Code’s Problems list, Slack’s shortcuts',
    },
  ],
  recommendation:
    'B. It does what you asked: IntelliSense as you type, then a sign for every skill the description names, the same way VS Code marks code. The text stays exactly what Claude reads, with no rich-text editor to build. Its one hard part, the layer behind the text, is contained and testable. Pick D if you’d rather keep the textarea untouched. C reads best but costs the most, and it’s where the complaints are.',
  wide: true,
};
