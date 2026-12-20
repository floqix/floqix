import type { Review } from '@/lib/interfaces/Review';
import { BranchDemo } from './components/BranchDemo';
import { FeedDemo } from './components/FeedDemo';
import { GroupedDemo } from './components/GroupedDemo';
import { LinkedDemo } from './components/LinkedDemo';
import { StatusDemo } from './components/StatusDemo';

// How the side panel at a chat's right shows what Claude made in the chat, its artifacts:
// for now, the commits it made and the pull requests it opened.
export const review: Review = {
  title: 'How the side panel shows what Claude made',
  intro:
    "Claude is to tell the app each time it makes a commit or opens a pull request, through a tool the app gives it, report_artifact, and the side panel at the chat's right is to show them, under the name Artifacts. This review is about how the panel shows them. Each demo plays the same session at the panel's starting width, 500px: you ask Claude to fix a bug and open a pull request; it commits the fix and a test, pushes, and opens pull request 128; a check fails; it commits a fix and pushes again; the checks pass; and you merge it on GitHub. Each demo opens with the checks passing, where most sessions end. Next and Back step through it, and Start over goes back to before Claude made anything, to see the panel empty and each thing arrive, lit up in the blue a renamed tab lights up in. A click on a commit shows its files. Claude reports a commit's hash or a pull request's address, with its title and branch; the rest, a pull request's state and checks, a commit's files and line counts, the app would look up with git and GitHub's gh, as the products below do. The buttons only show what they'd do.",
  research: [
    {
      name: "Claude Code's desktop app",
      what: "A panel of cards beside the chat. Its Changes card shows the lines the session changed, +12 −1, which open the diff, and once Claude opens a pull request, the pull request with how its checks stand. A menu beside its title has Auto-fix, which has Claude fix failing checks, and Merge when ready. It follows the pull request with gh.",
      url: 'https://code.claude.com/docs/en/desktop#monitor-pull-request-status',
    },
    {
      name: "Claude Code's agent view",
      what: "Each session's row ends with its pull request's number in one colour that sums it up: yellow while it waits on checks or review, or a check failed; green once it's ready; purple merged; grey a draft or closed. A session with several says 3 PRs, coloured by the one that most needs you. In a terminal, the footer shows the pull request's number, underlined in the colour of its review.",
      url: 'https://code.claude.com/docs/en/agent-view#pull-request-status',
    },
    {
      name: "Claude Code's own artifacts",
      what: "A session can publish a live web page, such as a walkthrough of a pull request, which Claude Code calls an artifact: a pill under the prompt shows its name or how many there are, and /artifacts lists them, this session's first. The same word as this panel's, for something else.",
      url: 'https://code.claude.com/docs/en/artifacts',
    },
    {
      name: 'Conductor',
      what: "Its Checks tab shows a workspace's git status, its pull request, checks, deployments, review comments and to-dos, and counts the failing and unresolved ones as what blocks the merge. Its pull request page puts git status, checks, comments and commits in one timeline. It reads them with gh, for the workspaces in view.",
      url: 'https://www.conductor.build/docs/reference/checks',
    },
    {
      name: 'Grok Build, Cursor until November',
      what: "An agent's pull request has a view of its own with Changes, Reviews and Commits tabs, and any agent can open a tab listing its pull requests. Rows in the sidebar show a pull request's state, grouped as CI Failing, Action Required and Ready.",
      url: 'https://grok.com/product/build/changelog',
    },
    {
      name: "VS Code's Agents window",
      what: "The session's pull request shows as a pill above the chat's input, one pill for several with a list to pick from. Create PR commits, pushes and opens it; Agent merge then watches it, fixing reviews, checks and conflicts until it can merge.",
      url: 'https://code.visualstudio.com/docs/agents/run/agents-window',
    },
    {
      name: "VS Code's agent artifacts",
      what: "An experimental panel by the chat's input lists a session's artifacts, the pull requests and issues it works on among them, apart from what it only read, grouped by where they came from, such as Screenshots and Plans.",
      url: 'https://code.visualstudio.com/docs/agents/run/artifacts',
    },
    {
      name: "GitHub's Copilot app",
      what: "A pull request's view has its summary, its reviews and, at the bottom, its checks, with Fix failing checks, and Agent Merge, which merges it as soon as GitHub allows, even across restarts.",
      url: 'https://docs.github.com/en/copilot/how-tos/github-copilot-app/managing-issues-and-pull-requests',
    },
    {
      name: 'OpenAI Codex',
      what: "A pull request Codex opens is only a link in the conversation. Its users have asked OpenAI for a card for it in the chat, as Claude's apps have.",
      url: 'https://community.openai.com/t/dedicated-pr-handoff-review-card-in-codex-chat-ui/1380713',
    },
    {
      name: "GitHub's pull requests",
      what: "A pull request's Commits tab lists them by day, the oldest first, each with its title and short hash, and Copy full SHA. Its state is a label with an icon in its colour, always with the word: green for open, grey for a draft, purple once merged, red once closed. The new Overview opens with whether it's ready: its checks and approvals.",
      url: 'https://github.blog/changelog/2026-11-05-new-pull-request-overview-page-in-public-preview',
    },
    {
      name: 'GitHub Desktop',
      what: "Each commit in History is its summary over how long ago, with an up arrow at its end until it's pushed, and no hash.",
      url: 'https://github.com/desktop/desktop/blob/development/app/src/ui/history/commit-list-item.tsx',
    },
    {
      name: 'Jira',
      what: "An issue's development panel has a line for each kind, such as 3 commits and 1 pull request, the pull requests' with one word for their state, OPEN, MERGED or DECLINED. A click lists them, greying the commits a pull request has merged.",
      url: 'https://support.atlassian.com/jira-software-cloud/docs/view-development-information-for-an-issue/',
    },
    {
      name: 'Lovable',
      what: 'Each change is a card in the chat and a row in its History panel, whose menu has Go to message in chat and View code changes.',
      url: 'https://docs.lovable.dev/features/projects/history',
    },
    {
      name: 'Vibe Kanban',
      what: "Commits what the agent leaves when it stops, opens the pull request itself with gh, and asks gh how it stands every minute. A pull request the agent opened by itself has to be linked by hand.",
      url: 'https://github.com/BloopAI/vibe-kanban/blob/09576b3e6589abe3ee11d090fc1abd506bc39272/crates/services/src/services/pr_monitor.rs#L68',
    },
    {
      name: 'Nielsen Norman Group',
      what: 'A status tracker shows the latest update most prominently, and keeps the earlier ones beside it with their dates.',
      url: 'https://www.nngroup.com/articles/status-tracker-progress-update/',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'One list of everything, newest first',
      summary:
        "A row for each thing Claude made, commits and pull requests together, in the order Claude made them, the newest at the top. A commit's row has its title, short hash, time and line counts; a pull request's, its title, number, state and checks, its icon in the colour of its state. A click opens a row to show more: a commit's files, or the pull request's branches and commits. The switch puts the newest at the bottom, as the chat reads.",
      Demo: FeedDemo,
      basis: "Lovable's History panel and GitHub Desktop's history, a row each",
      pros: [
        'The simplest: one list and one kind of row, which any later kind of artifact, such as a file or a screenshot, joins as another row.',
        "Reads as a log of the session's output, in the order it happened.",
        'Two lines a row, so a long session fits a lot in the panel.',
      ],
      cons: [
        'The pull request, usually what matters most, sits among the commits, and moves down as Claude commits more.',
        'Nothing shows which commits went into the pull request.',
        "A pull request's change, such as a check failing, happens in a row that may be out of view.",
      ],
    },
    {
      letter: 'B',
      name: 'The pull request on top, the commits under it',
      summary:
        "What Claude made, by kind. The pull request has a card of its own at the top, with its title, number, state, branches, checks, commits and line counts, and Open on GitHub and Copy link. Under it, the commits, the newest first, a line each, as git log lists them: hash, title, line counts and time. Before there's a pull request, the commits are all there is.",
      Demo: GroupedDemo,
      basis: "Claude Code's desktop app, whose Changes card holds the pull request and its checks, and Jira's development panel, a part for each kind",
      pros: [
        "The pull request, where the session's work ends up, stays at the top, with room for everything about it, including why a check failed.",
        'The commits are dense, a line each, the hash first, as developers read git log.',
        'Each kind has its place, so a later kind of artifact gets a section of its own.',
      ],
      cons: [
        'Doesn\'t show which commits are in the pull request, beyond its count of them.',
        'With two or three pull requests in a chat, their cards push the commits down.',
        'Two layouts, a card and a line, to keep consistent.',
      ],
    },
    {
      letter: 'C',
      name: 'The commits inside their pull request',
      summary:
        "The pull request heads a card, with its number, state and checks, and the commits that went into it hang under it on a line, the newest at the top, a dot each: filled once pushed, hollow until then. Before there's a pull request, the branch heads the card and says there's none yet, and the pull request takes its place once Claude opens it. A click on a commit shows its files.",
      Demo: BranchDemo,
      basis: "Grok Build's pull request view, with its Commits tab, and GitHub's own pull request page",
      pros: [
        'Shows how the pieces fit: these commits are this pull request, as a pull request\'s own page lists them.',
        "Shows what isn't pushed yet, which matters while Claude works towards a pull request.",
        'A session with two branches or pull requests gets a card for each.',
      ],
      cons: [
        "The app has to read git to know which commits are on which branch; Claude's reports alone don't say.",
        'A commit on no branch of a pull request, such as one straight to main, needs a card of its own.',
        'The most nested of the five, in a narrow panel.',
      ],
    },
    {
      letter: 'D',
      name: 'Where things stand, then what happened',
      summary:
        "A card at the top says where things stand now: once there's a pull request, its state, title, branches, checks and line counts, with Open on GitHub and Copy link; before that, the branch, its commits, and that they're not pushed and there's no pull request yet. Under it, a timeline of what happened, the newest first: each commit, push, check and merge, with its time, its dot in the colour of what it was.",
      Demo: StatusDemo,
      basis: "Conductor's Checks tab and pull request timeline, and Nielsen Norman Group's status trackers",
      pros: [
        'Answers what you open the panel to find out: is it up, is it green, is it merged.',
        "The timeline keeps what happened on the way, such as the check that failed, which a list of artifacts loses as they change.",
        "Its timeline is drawn as the subagents' timelines the app already has.",
      ],
      cons: [
        'Made for one pull request a chat; a chat with two needs a card each, or a way to pick one.',
        'Its pushes and checks come from watching git and GitHub, beyond what Claude reports.',
        'The most to build.',
      ],
    },
    {
      letter: 'E',
      name: 'A card in the chat for each, tied to the list',
      summary:
        "Each thing Claude made also gets a card in the conversation, under the step that made it, and the panel lists them as A does. A click on a card picks its row in the panel, which scrolls to it and lights up; a row's speech bubble, Show in chat, scrolls the conversation to its card and lights that up. The list in the panel could as well be B's, C's or D's.",
      Demo: LinkedDemo,
      basis: "Lovable's Go to message in chat, and the card Codex's users asked for",
      pros: [
        'You see what Claude made where it made it, even with the panel closed.',
        'Ties each artifact to the part of the conversation that led to it, both ways.',
        'Goes with any of A to D.',
      ],
      cons: [
        "Adds cards to a conversation that's already long, each repeating the line of the step above it.",
        'Two places that show the same thing, to keep in step.',
        'More than was asked for: the panel alone may be enough.',
      ],
    },
  ],
  recommendation:
    "C. Every app built for this puts the pull request first, its state and checks summed up in one colour, and the few that list commits at all, Grok Build and GitHub, list them inside the pull request they went into. C does both, and tells the session's story in git's own terms: commits on a branch, pushed, a pull request, merged, with what isn't pushed yet in plain sight. Claude reports each commit's branch with it, which is what puts them together, and the app can ask git when it doesn't. A chat with two pull requests gets a card for each. If what you most want is to see at a glance whether it's green, D's card does that best, but it's the most to build. E's card in the chat can come later with any of them. Whichever you pick, the panel's name is still open: Claude Code now calls a web page a session publishes an artifact, so Artifacts may confuse once both show in the app.",
  wide: true,
};
