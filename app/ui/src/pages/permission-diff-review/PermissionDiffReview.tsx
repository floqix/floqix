import type { Review } from '@/lib/interfaces/Review';
import { BesideChatDemo } from './components/beside-chat-demo/BesideChatDemo';
import { GrowingPromptDemo } from './components/GrowingPromptDemo';
import { InConversationDemo } from './components/in-conversation-demo/InConversationDemo';
import { SamePromptDemo } from './components/SamePromptDemo';

// How the app shows what Claude would change in a file as it asks you to allow it.
export const review: Review = {
  title: 'What you see before you let Claude change a file',
  wide: true,
  intro:
    "When Claude asks to change a file, the permission prompt shows what Claude sent, not what would change. A file it writes whole, like the CLAUDE.md in your screenshot, is all green and stops after 16,384 characters. An edit made everywhere in a file shows as a single change. In all four options, the app compares Claude's version with the file first, so you see only what changes, with how many lines beside the question. It truncates a diff only past 5,000 lines, and says so without sending you to a file that isn't written yet. The options differ in where the change shows, and how much room it gets. Deny, Allow once, its menu and Escape stay as they are. The changes are made up: pick one over any demo, and all four show it.",
  research: [
    {
      name: 'This app',
      what: "Claude Code sends the real diff only once a change is made. So the conversation, which comes after, shows what changed, and the permission prompt can't yet. Claude's questions are asked in the conversation and previews open beside the chat, both as you picked: C and D follow those.",
    },
    {
      name: 'Claude Code for VS Code',
      what: 'Opens the change as a diff in the editor when Claude asks, and you answer in the chat. D is the closest to that.',
      url: 'https://code.claude.com/docs/en/vs-code-guide',
    },
    {
      name: 'The same fault',
      what: 'A report on Claude Code itself: for a file Claude writes whole, it “renders entire file as all-green additions (no removals, no context)”.',
      url: 'https://github.com/anthropics/claude-code/issues/59078',
    },
    {
      name: 'The opposite fault',
      what: "Another report: with all of a long diff in it, Claude Code's prompt pushes the conversation off the screen. So the box in B stops at half the height of the chat.",
      url: 'https://github.com/anthropics/claude-code/issues/66875',
    },
    {
      name: 'Codex for VS Code',
      what: 'Its users say “Only 4 lines are visible”, and that the larger view opens only once a change is accepted, so they accept first and look later. That is the risk in A.',
      url: 'https://community.openai.com/t/codex-vscode-extension-tiny-fixed-size-review-window/1375002',
    },
    {
      name: 'Zed',
      what: '“The prompt shows the file path, not the proposed change.” You review what changed afterwards.',
      url: 'https://zed.dev/docs/ai/tool-permissions',
    },
    {
      name: 'GitHub',
      what: "Loads a file's diff by itself up to 400 lines or 20 KB, and at most 20,000 lines or 500 KB of it. The 5,000 lines here are between the two.",
      url: 'https://docs.github.com/en/repositories/creating-and-managing-repositories/repository-limits',
    },
    {
      name: 'GitHub, for prose',
      what: 'Wraps long lines in the diffs of files such as Markdown, to “Review without scrolling”. A CLAUDE.md is prose too, often with a paragraph to a line.',
      url: 'https://github.blog/news-insights/the-library/soft-wrapping-on-prose-diffs/',
    },
    {
      name: 'WCAG',
      what: "Wants people to read “without having to scroll in two dimensions”, unless wrapping the text would lose its meaning. The box in A scrolls both ways, as today's does.",
      url: 'https://www.w3.org/WAI/WCAG22/Understanding/reflow.html',
    },
    {
      name: 'Checkmarx',
      what: "Hid a harmful command from people using Claude Code, by making the prompt so long that the part to worry about was out of view. So every option says how much there is, and when it isn't all shown.",
      url: 'https://checkmarx.com/zero-post/bypassing-ai-agent-defenses-with-lies-in-the-loop/',
    },
    {
      name: 'NN/g',
      what: 'A confirmation must “explain what the computer is about to do”.',
      url: 'https://www.nngroup.com/articles/confirmation-dialog/',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'The same prompt, with the real change',
      summary: "Only what's in the box changes. The box stays six lines tall, and a long line goes off to the right, as in the conversation.",
      Demo: SamePromptDemo,
      pros: [
        'The least to build, and it fixes what your screenshot shows.',
        'The prompt takes no more room than it does now, so the conversation stays in view.',
        'The same diff as the one you get in the conversation once the change is made.',
      ],
      cons: [
        'You see six lines at a time, and a change to a single line is already nine, with the lines around it.',
        'In a file with long lines, what changes is often past the right edge, and nothing says so.',
      ],
      basis: 'the prompt today, and Codex for VS Code',
    },
    {
      letter: 'B',
      name: 'The prompt grows with the change',
      summary:
        'The box is as tall as the change, up to half the height of the chat, and scrolls past that. Long lines wrap, and the words that change are darker, so nothing is off to the side.',
      Demo: GrowingPromptDemo,
      pros: [
        "The question, the change and your answer are always in view together, wherever you've scrolled to.",
        'In a long line, your eye goes straight to the words that change.',
        'A command Claude asks to run shows in the same place, so there is one way it asks.',
      ],
      cons: [
        "At the app's default window size, it shows 14 lines at a time, so you scroll most changes, in a box inside the chat.",
        'With a long change, the prompt takes about two thirds of the chat until you answer.',
        "Code loses its shape where a long line wraps. Prose doesn't.",
      ],
      basis: "Claude Code's prompt in a terminal, but with a limit to its height",
    },
    {
      letter: 'C',
      name: 'In the conversation',
      summary:
        "All of the change shows at the end of the conversation, where it will be once it's made, wrapped as in B. The prompt only asks, and while the change is out of view, it has a button that takes you to it.",
      Demo: InConversationDemo,
      pros: [
        "The most lines without a click, 21 at the app's default window size, and nothing to scroll but the conversation.",
        "Claude's questions are asked in the conversation already, as you picked.",
        'The prompt is about as tall as the text box, so little moves when Claude asks.',
      ],
      cons: [
        "The question and the change come apart: if you've scrolled away, you can answer with the change out of view.",
        'A long change fills the chat until you answer, so you scroll up for what Claude said before it.',
        'Once you allow it, it shrinks to the smaller box a change has in the conversation now.',
        'A command would still show in the prompt, so Claude would ask in two ways.',
      ],
      basis: "how this app asks you Claude's questions",
    },
    {
      letter: 'D',
      name: 'Beside the chat, when you open it',
      summary:
        'The prompt keeps its six lines, as in A, and Open diff shows all of the change in the side panel, where previews open. With no room for both, the panel covers the chat, and asks there.',
      Demo: BesideChatDemo,
      pros: [
        "The most room, 26 lines at the app's default window size, and in a wide window the conversation stays in view beside it.",
        'The prompt itself stays as small as it is now.',
      ],
      cons: [
        'A click more for nearly every change, as six lines rarely hold one, so it is easy to allow it without looking.',
        "At the app's default window size there's no room for both, so it covers the chat, for five lines more than C shows without a click.",
        'Escape closes the diff while it covers the chat, and denies anywhere else.',
        'The most to build.',
      ],
      basis: 'Claude Code for VS Code',
    },
  ],
  recommendation:
    "C. It shows the most of a change the moment Claude asks, 21 lines at the app's default window size against 14 in B and six in A, and you read on by scrolling the conversation, not a box inside it. It also follows what you've chosen before: Claude asks its questions in the conversation, and a command the app asks you to run always shows whole, wrapped rather than cut off. If you often scroll back while Claude works, take B, where the change never leaves the question. A is the least that fixes what your screenshot shows.",
};
