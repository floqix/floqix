import type { Review } from '@/lib/interfaces/Review';
import { CommitPageDemo } from './components/CommitPageDemo';
import { HoverCardDemo } from './components/HoverCardDemo';
import { UnfoldDemo } from './components/UnfoldDemo';
import { WholeMessageDemo } from './components/WholeMessageDemo';

// How the chat's side panel lets you read a commit's whole message, where each commit is
// now a line with its title cut short and no body.
export const review: Review = {
  title: "Reading a commit's whole message in the side panel",
  intro:
    "The side panel lists each commit Claude makes on a line of its own, as git log --oneline does: its hash, its title cut short to the line, when Claude made it, and its ⋯ menu. Its body isn't there at all, as Claude reports only the first line, yet the body is where Claude's messages say why a change was made and what it does. This review is about how you read a commit's whole message there. A click on a commit's line is already kept for viewing the commit on this computer, which is to come, as every git tool keeps that click for its own view of a commit. So two of the options make the message the start of that view, where what the commit changed would go too: A in place, and D as a view of its own. The other two show the message without the click, leaving it for that view: B on a card while you point at the line, and C by showing every message. Each demo shows the panel beside the chat, with a session's four commits, their messages as Claude writes them. The switches over each make the panel as narrow as it goes, 340px, or wide, 700px, and show the body as git keeps it, wrapped at 72 characters, which a narrower panel wraps again, leaving every other line short, or with each paragraph's lines joined, which is how the demos start. The ⋯ menus open as the app's do, but their rows do nothing but copy.",
  research: [
    {
      name: "GitHub's list of commits",
      what: 'Each title whole, wrapping. A commit with a body has a small … button after its title, "Show description for 7b7dab8", which unfolds the body under the title as git keeps it, in a small grey fixed-width font. A pull request\'s Commits tab is the same list.',
      url: 'https://github.blog/changelog/2024-12-11-refreshed-pull-request-commits-page-now-generally-available',
    },
    {
      name: "GitHub's page for a commit",
      what: 'Folded long messages behind Show more while it was being redesigned, and showed them whole again after people objected: "Please don\'t make me click multiple times."',
      url: 'https://github.com/orgs/community/discussions/139005',
    },
    {
      name: 'GitLab',
      what: "A commit with a description has a chevron at its line's end, and a click on the line's empty space does the same: the description slides open under the line, fetched as it opens, in a fixed-width font. In a narrow panel the title wraps rather than being cut short, and the line's buttons give way.",
      url: 'https://docs.gitlab.com/user/project/repository/commits/',
    },
    {
      name: 'Gitea and Forgejo',
      what: 'A … button after the title, which Forgejo names "Toggle full commit message", shows the body under it, as git keeps it.',
      url: 'https://codeberg.org/forgejo/forgejo/src/branch/forgejo/templates/repo/commits_list.tmpl',
    },
    {
      name: 'Azure DevOps',
      what: "An arrow beside a long message opens the whole of it in the list; a click on the message opens the commit's own page.",
      url: 'https://learn.microsoft.com/en-us/azure/devops/repos/git/commit-history?view=azure-devops',
    },
    {
      name: 'GitHub Desktop',
      what: "Its history lists each commit's title on one line, never its body. The commit you pick shows above its files and diff, its body in a box 80px tall that scrolls, with Expand for the whole of it, and its users have asked for that to stay expanded as they flick through commits.",
      url: 'https://github.com/desktop/desktop/issues/20852',
    },
    {
      name: 'JetBrains IDEs',
      what: "The Git log's Details pane, at its right under the files the commit you pick changed, shows its whole message, hash, author and branches.",
      url: 'https://www.jetbrains.com/help/idea/log-tab.html',
    },
    {
      name: 'Fork, Tower, Sourcetree, GitKraken and Sublime Merge',
      what: 'Each shows the commit you pick in a pane of its own, beside or under the list, with its whole message and what it changed. Fork marks a commit that has a body with ↩︎ in its list.',
      url: 'https://fork.dev/releasenotes',
    },
    {
      name: "VS Code's Source Control Graph",
      what: 'Pointing at a commit opens a card with its whole message, every line break kept, under its author and date, with its line counts and buttons; a click on the commit opens what it changed. The Timeline view has the same card.',
      url: 'https://code.visualstudio.com/docs/sourcecontrol/history',
    },
    {
      name: 'GitLens',
      what: "Its Commit Graph shows each commit's body after its title, which it does unless you turn it off, and puts the details of the commit you pick beside the graph, or under it when there isn't room.",
      url: 'https://help.gitkraken.com/gitlens/gitlens-settings/',
    },
    {
      name: 'lazygit',
      what: "A key shows the whole message of the commit you're on in a popup over its diff, which follows you as you move through the commits.",
      url: 'https://github.com/jesseduffield/lazygit/blob/master/docs/keybindings/Keybindings_en.md',
    },
    {
      name: 'Bitbucket',
      what: "Runs a message's lines together on one line, cut short at the column's edge, with the whole of it in a tooltip, which its users report as hard to read.",
      url: 'https://jira.atlassian.com/browse/BCLOUD-23847',
    },
    {
      name: 'Agent apps',
      what: "Claude Code's desktop app shows a session's changes and its pull request, but lists no commits. Conductor puts a pull request's commits in its timeline, and Codex can show one commit's changes, but neither's documentation says how a long message reads.",
      url: 'https://code.claude.com/docs/en/desktop',
    },
    {
      name: 'Nielsen Norman Group on tooltips',
      what: '"Don\'t use tooltips for information that is vital to task completion", and keep them brief, as "lengthy content is no longer a \'tip\'". Microsoft adds that a long one "may time out before the user has finished reading".',
      url: 'https://www.nngroup.com/articles/tooltip-guidelines/',
    },
    {
      name: 'Nielsen Norman Group on accordions',
      what: "Open things in place when people won't need many of them at once, and let several be open, with a caret and the whole heading to click; when they need most of them, show them all, as opening each gets tedious.",
      url: 'https://www.nngroup.com/articles/accordions-on-desktop/',
    },
    {
      name: 'Material Design and Apple',
      what: "Picking an item in a list opens its details, which in a narrow window take the list's place, with Back. Apple: for items with a lot of text, list their titles and show the text in a detail view; keep a popover to a small amount of information, and a tooltip to 60 to 75 characters.",
      url: 'https://m3.material.io/foundations/layout/canonical-layouts/list-detail',
    },
    {
      name: "Primer, GitHub's design system",
      what: 'Wrap text rather than cut it short. A tooltip is "rarely appropriate" for text cut short, as the keyboard can\'t reach it: give a way to read the whole of it, such as a toggle.',
      url: 'https://primer.style/accessibility/patterns/truncation',
    },
    {
      name: 'WCAG and WAI-ARIA',
      what: "What shows on hover or focus must close without moving the pointer, and stay while the pointer moves onto it. A disclosure is a button with aria-expanded, its arrow pointing right while it's closed and down while it's open.",
      url: 'https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'Open the line in place',
      summary:
        "Each commit stays on its line, with a chevron at its end, as a step in the chat has. A click on the line, or Enter, opens it where it is, as a step opens onto its command: its title wraps onto as many lines as it needs, the chevron turns down, and its body unfolds under the title, in line with it. Another click closes it, and any number can be open at once. The newest starts open here.",
      Demo: UnfoldDemo,
      basis: "GitLab's list of commits, whose chevron, or a click on the line's empty space, unfolds a commit's description under it, and GitHub's, Gitea's and Azure DevOps', which unfold it from a button by the title",
      pros: [
        'You read it where it is: the list, the pull request and the chat stay in view, and two can be open at once to compare them.',
        "What the web's git hosts do on their lists of commits, and how a step in the chat opens onto its command, with the same chevron.",
        'The list stays a line per commit, as you picked, until you open one.',
      ],
      cons: [
        "What a commit changed needs a place too, once it comes: under the message, where an open commit can run to pages in a narrow list, or a view of its own, opened from the open commit.",
        "The body sits in the title's column, about 60px in, which leaves it a narrow column at 340px.",
      ],
    },
    {
      letter: 'B',
      name: 'A card while you point at it',
      summary:
        "Each commit stays on its line, as now. Pointing at the line for half a second, or reaching it with Tab, opens a card at the panel's left, over the chat, with the whole title, the hash, branch and time, and the whole body. The card stays while the pointer moves onto it, to select or scroll its text, and goes when the pointer leaves both, or on Escape. A click on the line stays free for viewing the commit's changes.",
      Demo: HoverCardDemo,
      basis: "VS Code's Source Control Graph and Timeline, and GitLens's hovers",
      pros: [
        'Nothing in the panel moves: the list keeps its place, a line each.',
        'Quick to glance at several messages, by moving the pointer down the list.',
        "Leaves the click on the line for the commit's changes, as VS Code's graph does.",
      ],
      cons: [
        "Every guide we read keeps what shows on a hover to a few words, and says not to put there what you need to read: Claude's messages run to twenty lines.",
        "With the keyboard, Tab opens the card, but its text can't be reached to scroll or select.",
        'It covers the conversation, and opens as you pass over the list.',
      ],
    },
    {
      letter: 'C',
      name: 'Every message whole, folded',
      summary:
        "Each commit shows its whole message, as git log does when it isn't told to keep each to a line: its hash and time on a line with its ⋯, its title under them, wrapped, and its body under the title, folded to its first three lines, fading out, with Show more under it, as under a long message you send. A click on a commit stays free for viewing its changes.",
      Demo: WholeMessageDemo,
      basis: "git log without --oneline, GitLens's Commit Graph, which shows each body after its title, and Material Design's lists, which keep the text under a title to three lines",
      pros: [
        'The start of every message is in view without a click, and no title is ever cut short.',
        "Leaves the click free for the commit's changes.",
        "Show more is the chat's own, from the long messages you send.",
      ],
      cons: [
        'The list gets long: four commits fill the panel, so it no longer gives the session at a glance.',
        'Gives up the line per commit you picked from the earlier review.',
        'Three lines seldom reach the point of a body, so most messages still take a click.',
      ],
    },
    {
      letter: 'D',
      name: "The commit's own view in the panel",
      summary:
        "Each commit stays on its line, with an arrow at its end. A click opens the commit's own view in the panel, in the list's place, as viewing a commit on this computer would: its whole title as the heading, its hash, branch and time, then its whole body, never folded, in 13px text, with what it changed to go under it once the app shows a commit's changes. Its ⋯ menu adds Copy message. The back arrow, or Escape, goes back to the list, to the line you came from, and the arrows at the top step to the newer and older commits. The newest commit's view shows first here.",
      Demo: CommitPageDemo,
      basis: "GitHub Desktop, JetBrains IDEs, Fork, Tower, Sourcetree and GitKraken, which show the commit you pick with its whole message and what it changed, here in the one pane Material Design's list-detail layout gives a narrow window",
      pros: [
        "What every desktop git tool shows when you pick a commit: its whole message, with room under it for what it changed, which the click is kept for.",
        'The whole panel for one message, in the largest text, and the arrows step through the commits to read them one after another.',
        'The list stays a line per commit, as you picked.',
      ],
      cons: [
        'The list, the pull request and the other commits go while you read one, so comparing two means going back and forth.',
        'A second level in a small panel, with a back arrow, where nothing else in the panel works that way yet.',
        'The most to build of the four.',
      ],
    },
  ],
  recommendation:
    "D. A click on a commit's line is already kept for viewing the commit on this computer, and every desktop git tool's view of a commit shows its whole message with what it changed. D starts that view now, with the message, and what the commit changed joins it there when it comes, so the whole commit is in one place. In a panel this narrow the view takes the list's place, with a back arrow, as Material Design's list-detail layout does in a narrow window, and its arrows step through the commits to read them one after another. It shows the message whole, never folded, as GitHub learned when it folded long messages on its commit page and had to show them whole again. Built, the list would keep its place behind the view, so going back lands where you were. If you'd rather read without leaving the list, A is what GitHub, GitLab and Gitea do on their lists of commits, and the open commit could open its changes in a view later. B is VS Code's way, but every guide we read keeps what shows on a hover to a few words, and C gives up the list. Whichever you pick, the app would read the message with git, in the commit's repository, as it already asks git whether a commit is pushed: that costs nothing, gives git's own words, and fills in the commits already listed too. In a chat on a host, where the app can't ask git yet, the panel would show the title Claude reported and say so, as the commit's menu does, unless Claude reports the whole message as well, for a few hundred tokens a commit. And I'd join the lines of each paragraph, as the demos start: the git tools keep git's line breaks in a fixed-width font, but their panes are wide enough for 72 characters, and this panel isn't.",
  wide: true,
};
