import type { Review } from '@/lib/interfaces/Review';
import { AutoOpenDemo } from './components/AutoOpenDemo';
import { ConversationLineDemo } from './components/ConversationLineDemo';
import { CountDemo } from './components/CountDemo';
import { FlyDemo } from './components/FlyDemo';
import { LineAndCountDemo } from './components/LineAndCountDemo';
import { NoteDemo } from './components/NoteDemo';
import { PillDemo } from './components/PillDemo';

// How you find out that Claude made a commit or opened a pull request, which the chat's
// side panel lists.
export const review: Review = {
  title: 'Knowing when Claude has made something',
  intro:
    "Claude reports each commit it makes and each pull request it opens, and the chat's side panel lists them. But nothing tells you: the panel starts closed behind a grey icon in the chat's top right corner, and in the conversation the report is a step called report_artifact, from floqix, that folds away under \"Worked for\" once Claude answers. And as Claude often works while you're in another chat, you're seldom looking when it happens. Each demo plays the same made-up chat, in which Claude commits twice and opens a pull request. Watch it happen plays it as you'd see it live. Come back later shows it as you'd find it after being away, which is how you'll usually meet it. In each, the button in the top right corner opens and closes the panel as in the app, and what you haven't seen lights up in the panel as it opens.",
  research: [
    {
      name: 'Claude.ai',
      what: 'An artifact appears in a window beside the conversation as Claude makes it, and stays in its message as a card: reaching the card and pressing Return opens it in the panel again. Every artifact is also kept on an Artifacts page.',
      url: 'https://support.claude.com/en/articles/17457950-use-artifacts-with-a-keyboard-or-screen-reader',
    },
    {
      name: 'Claude Code on the desktop and the web',
      what: 'A panel beside the chat holds a Changes card with the session\'s line counts, such as "+42 -18", which open the diff, and Create PR. Once the pull request is open, the card shows it with the status of its checks. On the desktop the panel shows by itself once a session starts, while the window is wide enough, and a notification says when a session you aren\'t looking at finishes.',
      url: 'https://code.claude.com/docs/en/desktop',
    },
    {
      name: 'Codex',
      what: 'OpenAI\'s Codex app puts a badge for each task\'s pull request on its row in the list, and on its pull request button: draft, open, merged or closed. A Recents list keeps the pull requests you\'ve opened, and finished tasks can notify you.',
      url: 'https://learn.chatgpt.com/docs/changelog',
    },
    {
      name: 'Conductor',
      what: "Its sidebar of workspaces, each an agent at work, groups them into backlog, in progress, in review and done, names each by its pull request's title, and shows its GitHub status at a glance: merged, failing checks, conflicts.",
      url: 'https://www.conductor.build/changelog/0.44.0-new-sidebar-rebuilt-composer-codex-checkpoints',
    },
    {
      name: 'GitHub Copilot in VS Code',
      what: 'A pill above the chat box counts the files the agent changed, with their line counts, and opens them side by side. The changes wait there, with Keep and Undo, until you take or drop them.',
      url: 'https://code.visualstudio.com/docs/agents/run/review-code-edits',
    },
    {
      name: 'Cursor',
      what: "Sends a notification from the system when an agent finishes or needs you, once it's turned on in Settings. Its cloud agents open a pull request when they finish, and one started from Slack posts there, with links, when it's done.",
      url: 'https://cursor.com/changelog/1-5',
    },
    {
      name: 'ChatGPT canvas',
      what: 'At its launch, canvas opened by itself in a window beside the chat whenever ChatGPT judged it would help. OpenAI made it less likely to open for code, so as not to disrupt people who code a lot.',
      url: 'https://openai.com/index/introducing-canvas/',
    },
    {
      name: 'VS Code',
      what: "A view can put a count on its icon in the activity bar, as Source Control counts the files you've changed. The count goes once there's nothing left to count.",
      url: 'https://code.visualstudio.com/updates/v1_72',
    },
    {
      name: 'JetBrains IDEs',
      what: 'After a push, a balloon in the bottom right says "Pushed 2 commits to main", with Create pull request, or View pull request when there is one, and goes by itself. The Notifications window keeps every balloon until you clear it, with a dot on the new ones.',
      url: 'https://www.jetbrains.com/help/idea/notifications.html',
    },
    {
      name: 'Chrome',
      what: "A finished download animates from the middle of the page into the downloads button in the toolbar over half a second, unless the tab is hidden. The button's bubble then opens by itself for five seconds, and the button stays for an hour.",
      url: 'https://github.com/chromium/chromium/blob/main/chrome/browser/ui/views/download/bubble/download_toolbar_ui_controller.cc',
    },
    {
      name: 'Gmail',
      what: '"Message sent" shows in the bottom left once a message goes, with Undo and View message, for the 5 to 30 seconds you chose to be able to undo in.',
      url: 'https://support.google.com/mail/answer/2819488',
    },
    {
      name: 'Material Design',
      what: "A snackbar shows for a while near the foot of the screen and goes without you doing anything. It carries at most one action, and only one shows at a time.",
      url: 'https://github.com/material-components/material-components-android/blob/master/docs/components/Snackbar.md',
    },
    {
      name: "Apple's guidelines",
      what: 'Use a badge only for how many unread things there are, keep it up to date, and take it away once they\'re dealt with. Keep badges for what matters, so they don\'t lose their meaning.',
      url: 'https://developer.apple.com/design/human-interface-guidelines/notifications',
    },
    {
      name: 'Nielsen Norman Group on change blindness',
      what: "People miss changes in a part of the screen far from where they're looking. Show a change next to where their attention is, or draw the eye to it with motion, used sparingly.",
      url: 'https://www.nngroup.com/articles/change-blindness-definition/',
    },
    {
      name: 'Nielsen Norman Group on notifications',
      what: 'A mark about something belongs right beside it, and a notification that asks nothing of you is easily missed.',
      url: 'https://www.nngroup.com/articles/indicators-validations-notifications/',
    },
  ],
  options: [
    {
      letter: 'A',
      name: "A count on the side panel's button",
      summary:
        'A blue count on the corner of the button says how many commits and pull requests arrived while the panel was closed. It pops in as each arrives and stays until you open the panel, which clears it, the new ones lighting up there.',
      Demo: CountDemo,
      pros: [
        'The smallest change: the panel and the chat stay as they are.',
        'It stays until you look, so it works when you come back later, not only while you watch.',
        "How desktop apps say a closed panel has something new, as VS Code counts changes on Source Control's icon.",
        'It says what the grey icon is for: something is in there.',
      ],
      cons: [
        "It's in the corner, away from the conversation and the text box where your eyes are, and people miss changes away from where they're looking.",
        'A number says how many, not what: you open the panel to find out it was a pull request.',
        "Apple keeps badges for what matters, so they don't lose their meaning: counting every commit, it may become one you learn to ignore.",
      ],
      basis: "VS Code's badges on its views' icons, and Apple's guidance on badges",
    },
    {
      letter: 'B',
      name: 'A line in the conversation',
      summary:
        'Each commit and pull request takes the place of its report_artifact step, on a line of its own like a changed file\'s: "Committed 3f2a9c1 Return to the page…", or "Opened pull request #57…" by GitHub\'s green icon. It stays in view under "Worked for" once Claude answers, and clicking it opens the panel with it lit up.',
      Demo: ConversationLineDemo,
      pros: [
        "Where you're reading, at the point in Claude's work where it happened, and still there when you come back.",
        "It says what was made, the hash or the pull request's number and its title, not only that something was.",
        'Clicking it opens the panel, which shows you where they all are.',
        'It replaces a step that means nothing to most people, "report_artifact · floqix".',
        'As Claude.ai keeps each artifact in its message, as a card that opens it again.',
      ],
      cons: [
        "Scroll up past it, or come back to a long chat, and you don't see it.",
        'A turn with many commits adds a line for each.',
        'Nothing says the panel holds them all until you click one.',
      ],
      basis: "Claude.ai's artifact cards, and the conversation's own lines for changed files",
    },
    {
      letter: 'C',
      name: 'A pill under the text box',
      summary:
        'Once Claude has made something, a pill joins the agents and commands pills under the text box, "#57 · 2 commits", with a blue dot while some are new. It lights up as each arrives, and opens the side panel.',
      Demo: PillDemo,
      pros: [
        "Under the text box, where you look before you type, and in view however far you've scrolled.",
        "It says what's there: the pull request's number and how many commits.",
        "Drawn as the agents and commands pills are, so it reads as one of the chat's own.",
      ],
      cons: [
        "The row is already full: in a narrow window the model's name is cut short sooner.",
        "It says what the panel's title says, in a second place.",
        'Nothing ties it to when in the conversation each was made.',
      ],
      basis: "GitHub Copilot's pill of changed files over the chat box, and the app's agents and commands pills",
    },
    {
      letter: 'D',
      name: 'The panel opens by itself',
      summary:
        'The first commit or pull request opens the side panel by itself, with it lit up, and the next ones light up in it as they come. Once you close it, it stays closed, as you left it.',
      Demo: AutoOpenDemo,
      pros: [
        "Hard to miss, and it shows you the panel itself, which teaches where it is.",
        'Nothing new to draw: only the panel you already have.',
        "As Claude.ai opens an artifact beside the chat as Claude makes it, and Claude Code's desktop app shows its panel of changes once a session starts, when there's room.",
      ],
      cons: [
        "It takes room from the chat unasked, perhaps while you're reading, and in a narrow window narrows the conversation.",
        "Once you've closed it, it tells you nothing more: the next commit could go unseen.",
        "Coming back later, you find it open, but nothing marks what's new in it.",
        'OpenAI made ChatGPT\'s canvas less likely to open by itself for code, so as not to get in the way of people at work.',
      ],
      basis: "Claude.ai's artifacts, and Claude Code's panel of changes on the desktop",
    },
    {
      letter: 'E',
      name: 'A note under the button',
      summary:
        'As each arrives, a note slides down under the side panel\'s button for six seconds, "Opened pull request #57" over its title, with Show, which opens the panel. More in that time join it, "2 commits and a pull request", and pointing at it holds it.',
      Demo: NoteDemo,
      pros: [
        'It says what was made and points at where it went, with a way there.',
        'It goes by itself: nothing stays on screen.',
        'As Gmail says a message was sent, with View message, and JetBrains IDEs say a push went through.',
      ],
      cons: [
        "Six seconds: if you weren't looking, as when Claude works while you're elsewhere, you never see it. Come back later shows nothing.",
        "It comes up over the chat and pulls your eye from what you're reading.",
        'A note that asks nothing of you is easily missed, Nielsen Norman Group finds.',
        "Nothing keeps it once it's gone, where JetBrains IDEs keep every balloon in a Notifications window.",
      ],
      basis: "Gmail's \"Message sent\", JetBrains IDEs' notifications, and Material Design's snackbar",
    },
    {
      letter: 'F',
      name: 'It flies into the button',
      summary:
        "Each commit and pull request shows for a moment at the end of the conversation, then flies in an arc into the side panel's button, which counts it as it lands, as A's does. Under reduced motion there's only the count.",
      Demo: FlyDemo,
      pros: [
        'The flight shows where it went, which teaches where the panel is without a word.',
        'Movement catches the eye, even at its edge.',
        "It leaves A's count behind, so coming back later still works.",
      ],
      cons: [
        "Motion across the chat, three times in this turn, while you may be reading.",
        'Coming back later, it is A: the flight only helps if you happen to watch.',
        "More to build than A, for the same mark that lasts.",
      ],
      basis: "Chrome's downloads, which animate into the toolbar's downloads button",
    },
    {
      letter: 'G',
      name: 'The line and the count together',
      summary:
        "B's line in the conversation for each commit and pull request, and A's count on the button of what you haven't seen. Opening the panel from either clears the count.",
      Demo: LineAndCountDemo,
      pros: [
        "The line tells you where you're reading, and names what was made; the count tells you from anywhere in the chat, however far you've scrolled.",
        "Both last until you look, so coming back later works as well as watching.",
        'Each points to the panel: the line opens it, and the count says it has something new.',
      ],
      cons: [
        'Two new things to build where A or B would be one.',
        'The count still counts every commit, which some may find noisy.',
      ],
      basis: "Claude.ai's artifact cards, and VS Code's badges",
    },
  ],
  recommendation:
    "G: B's line, with A's count. The line keeps what Claude made where it happened, in the conversation you're reading, as Claude.ai keeps an artifact in its message. It says what was made, opens the panel, and replaces the report_artifact step, which means nothing to most people. The count marks what you haven't seen from anywhere in the chat, and clears once you look, as Apple asks of a badge. Both last until you look, as Codex, Conductor and Claude Code keep a pull request's state on screen rather than in a note that goes. E and F help only while you watch, and with Claude working in the background you mostly aren't. D teaches the panel best, but takes room from the chat unasked, and C repeats the line in a row that's already full.",
  wide: true,
};
