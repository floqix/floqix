import type { Review } from '@/lib/interfaces/Review';
import { CommitDetailsDemo } from './components/CommitDetailsDemo';
import { HashLinkDemo } from './components/HashLinkDemo';
import { MenuDemo } from './components/MenuDemo';
import { PushGroupsDemo } from './components/PushGroupsDemo';
import { RowButtonDemo } from './components/RowButtonDemo';
import { WhereMarkDemo } from './components/WhereMarkDemo';

// The design review of how a commit in the chat's side panel opens on GitHub once it's
// pushed, beside viewing it on this computer, which comes later (see src/pages/CLAUDE.md).
export const review: Review = {
  title: 'Opening a commit on GitHub once it’s pushed',
  intro:
    'The side panel lists each commit Claude makes in a chat, as Claude reports it: its hash, title and branch. You’re to be able to open a commit on GitHub once it’s pushed, and later to view any commit on this computer, pushed or not, so a commit’s line needs room for both. In every option below, a click on the line is for viewing the commit here, as every git tool we looked at keeps that click for its own view of a commit; the demos stand in for that view by listing what the commit changed. The options differ in how a line says whether its commit is on GitHub yet, and where you open it there. Each demo plays the same session at the panel’s starting width: Claude commits a fix and a test, pushes them and opens a pull request, then commits a fix for a failing check and pushes that too. It opens with that last commit not pushed yet, so both kinds show. Next and Back step through it, Start over goes back to the empty panel, and a commit lights up as it arrives and again as it’s pushed. Nothing opens: a line under each demo says what a click would have opened. Claude doesn’t say whether a commit is pushed, so the app would ask git, in the commit’s folder, whether a remote branch holds it (git branch -r --contains), as Claude reports the commit, after each git push Claude runs and when the chat opens. That takes no network, as git moves its copy of a branch as it pushes it, and it names the remote, whose address, with /commit/ and the commit’s full hash, opens the commit. For a chat on a host, the host server would ask git there.',
  research: [
    {
      name: 'GitHub Desktop’s history',
      what: 'A commit that isn’t pushed has an up arrow at the end of its row, which says “This commit has not been pushed to the remote repository” while you point at it. A click on a commit shows its files and their diff in the app.',
      url: 'https://github.com/desktop/desktop/blob/562197e57fb7aba8451a734a0a11ad19fe5f51f7/app/src/ui/history/commit-list-item.tsx#L196-L209',
    },
    {
      name: 'GitHub Desktop’s commit menu',
      what: 'View on GitHub sits in a commit’s right-click menu, after Copy SHA, greyed out until the commit is pushed.',
      url: 'https://github.com/desktop/desktop/blob/562197e57fb7aba8451a734a0a11ad19fe5f51f7/app/src/ui/history/commit-list.tsx#L861-L865',
    },
    {
      name: 'Sapling’s Interactive Smartlog',
      what: 'A commit’s right-click menu has Copy Commit Hash for any commit, View Changes in Commit, which shows it locally, for a draft, one that isn’t public yet, and Browse Repo At This Commit, which opens it on the web, only once it’s public. A commit with a pull request has a badge in the colour of its state, which opens it on GitHub.',
      url: 'https://github.com/facebook/sapling/blob/main/addons/isl/src/Commit.tsx',
    },
    {
      name: 'GitLens',
      what: 'An unpushed commit’s avatar turns into a green up arrow, and its hash reads “(unpublished)”. Open Commit on Remote, a globe, is a button on a commit’s line, in its right-click menu, in the blame hover and beside the hash in Commit Details, with Copy Remote Commit URL in the menus. They show for an unpushed commit too.',
      url: 'https://github.com/gitkraken/vscode-gitlens/blob/9860108cccaebea1b34d896f0ce7ee50132c9df3/src/views/nodes/commitNode.ts#L208-L216',
    },
    {
      name: 'VS Code’s GitHub extension',
      what: 'Pointing at a commit in the Source Control Graph shows a card whose foot has Open on GitHub beside the hash and Copy, for every commit. The commit’s right-click menu has Open on GitHub too, which checks only once clicked, saying “No GitHub remotes found that contain this commit” for one that isn’t pushed. Selecting a commit opens its files in place.',
      url: 'https://github.com/microsoft/vscode/blob/1c91914aed890a383db08033967cda600038c34a/extensions/github/src/commands.ts#L158-L178',
    },
    {
      name: 'VS Code’s Source Control Graph',
      what: 'Marks no single commit as unpushed: the current branch runs down a blue line, its upstream a purple one, and since 1.106 an Outgoing Changes row, with a dashed circle, lists what’s still to push.',
      url: 'https://code.visualstudio.com/updates/v1_106',
    },
    {
      name: 'JetBrains IDEs',
      what: 'The Git Log marks no commit as unpushed; branch labels do, and a count of outgoing commits with a green arrow. A commit’s menu ends with View in browser, with GitHub’s mark, whenever the repository is on GitHub, pushed or not. The commit’s files and details show in panes beside the log.',
      url: 'https://github.com/JetBrains/intellij-community/blob/7e64f44be8d3b359f0201920bd06358999fc3dc4/plugins/git4idea/backend/resources/intellij.vcs.git.backend.xml#L613-L619',
    },
    {
      name: 'GitButler',
      what: 'Each commit is a dot on a line whose shape and colour say where it is: a grey circle while it’s only local, a teal diamond once pushed, purple once integrated, each named while you point at it. A click opens its files in the app; Open in browser and Copy commit link are in its right-click menu.',
      url: 'https://github.com/gitbutlerapp/gitbutler/blob/bf11792e6a31e47b2b6eb6c3a1e6e284bbafe6a9/apps/desktop/src/components/commit/CommitTimelineNode.svelte',
    },
    {
      name: 'lazygit',
      what: 'Colours each commit’s hash by where it is: red until it’s pushed, yellow once pushed, green once it’s in master. A key opens the commit in the browser, and another copies its address, pushed or not.',
      url: 'https://github.com/jesseduffield/lazygit/blob/b92cb2afea9a7295b5f4b68fabba17cb107a5151/README.md#what-do-the-commit-colors-represent',
    },
    {
      name: 'Magit',
      what: 'Lists commits apart by where they are, each part under its caption, such as Unpushed to origin/main or Unmerged into its upstream; Recent commits takes their place once nothing is left to push.',
      url: 'https://github.com/magit/magit/blob/746581def259baf8755522d11e5485363d5bb14f/lisp/magit-log.el#L2046-L2090',
    },
    {
      name: 'Zed',
      what: 'A commit’s own view has a button with GitHub’s mark in its toolbar, View on GitHub, and its git graph’s details have View on GitHub beside Copy SHA, both made from the remote with no check that the commit is pushed.',
      url: 'https://github.com/zed-industries/zed/blob/f8d55a03a6e2e625a8e26b69aee45035e07a6e0f/crates/git_ui/src/commit_view.rs#L1576-L1644',
    },
    {
      name: 'Fork',
      what: 'Since its Windows 1.86, buttons in a commit’s details open it in the browser.',
      url: 'https://fork.dev/releasenoteswin',
    },
    {
      name: 'GitHub’s list of commits',
      what: 'Each row’s title opens the commit, and at its end are the hash, cut to seven characters, which opens it too, Copy full SHA, and Browse repository at this point.',
      url: 'https://github.com/react/react/commits/main',
    },
    {
      name: 'GitHub’s page for a commit',
      what: '/commit/ takes a hash cut short while it’s unambiguous, so a link to keep should have the full one. A commit no branch holds any more still opens, under a yellow warning: “This commit does not belong to any branch on this repository, and may belong to a fork outside of the repository.”',
      url: 'https://github.com/react/react/commit/6a1d495d7b3471a4c3970540c97d0ed74bc374a3',
    },
    {
      name: 'Sentry’s releases',
      what: 'Each commit’s row ends in “<author> committed <hash>”, the hash a link to the commit on its host, and plain text where Sentry has no link for the host. View Pull Request sits at the row’s right when there’s one.',
      url: 'https://github.com/getsentry/sentry/blob/master/static/app/views/explore/releases/detail/commitsAndFiles/releaseCommit.tsx',
    },
    {
      name: 'Slack’s GitHub app',
      what: 'Its last public source posts “3 new commits pushed to <branch>”, then a line for each commit: its hash in code style, linking to the commit, and the first line of its message.',
      url: 'https://github.com/integrations/slack/blob/69fc209056b174bc1f96b74f98d4b94fa687a16f/lib/messages/push.js',
    },
    {
      name: 'Netlify',
      what: 'Each deploy a commit set off shows the commit’s hash, which opens it on GitHub, GitLab or Bitbucket.',
      url: 'https://www.netlify.com/blog/2021/12/25/seeing-what-triggered-a-build-for-confidence-in-each-commit/',
    },
    {
      name: 'Claude Code’s desktop app and web',
      what: 'Show a session’s changes as a whole, such as +42 −18, which open its diff, and its pull request once there is one, but list no commits. On the web the card shows once Claude has pushed.',
      url: 'https://code.claude.com/docs/en/desktop',
    },
    {
      name: 'Conductor',
      what: 'Tells whether a branch has commits GitHub doesn’t, as ahead, and offers the next step, such as Create PR, but lists no commits and links none. Nor do Codex, Grok Build or VS Code’s Agents window.',
      url: 'https://www.conductor.build/changelog/0.57.0-sync-agent-configs',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'The hash is the link',
      summary:
        'Once a commit is pushed, its hash turns into a link, in the blue and underline of the app’s links, which opens the commit on GitHub. Until then the hash stays grey, as it is today. A click anywhere else on the line opens the commit on this computer, and Copy hash stays at its end.',
      Demo: HashLinkDemo,
      basis: 'GitHub’s own list of commits, Sentry, Slack and Netlify, which link a commit by its hash, and Sentry’s plain hash where it has nothing to link to',
      pros: [
        'Adds nothing to the line: the hash it already shows becomes the way to GitHub.',
        'The web’s way: GitHub’s own list, Sentry, Slack and Netlify open a commit from its hash.',
        'Shows what’s pushed down the whole list without pointing at anything.',
      ],
      cons: [
        'Sits at the start of the line, where you’d click to open the commit here, so a click a little to the left goes to GitHub instead.',
        'Only a colour and an underline tell a pushed commit from one that isn’t, and nothing says why a hash is grey.',
        'A blue hash on most lines, as most sessions end with everything pushed, pulls the eye from the titles.',
      ],
    },
    {
      letter: 'B',
      name: 'An arrow until it’s pushed, then GitHub beside Copy hash',
      summary:
        'A commit that isn’t pushed yet has an up arrow after its title, as GitHub Desktop marks one, which says so while you point at it. Once it’s pushed, the arrow goes, and pointing at the line shows a button with GitHub’s mark beside Copy hash, which opens the commit there. A click anywhere else on the line opens the commit on this computer.',
      Demo: RowButtonDemo,
      basis: 'GitHub Desktop’s arrow on a commit it hasn’t pushed, and GitLens’s button on a commit’s line',
      pros: [
        'Marks only what’s left to push, which is what you look for once Claude says it’s done: a list with no arrows is all on GitHub.',
        'GitHub is one click away, beside the line’s other button, and the line’s own click stays free for viewing the commit here.',
        'Room for more buttons later, such as Copy link, in the same place.',
      ],
      cons: [
        'The GitHub button shows only while you point at the line.',
        'Up to two buttons and an arrow at the end of a line, in a panel that narrows to 340px.',
        'A pushed commit says nothing of it until you point at it.',
      ],
    },
    {
      letter: 'C',
      name: 'A mark at the start that says where it is',
      summary:
        'Each commit starts with a mark of where it is: git’s mark for a commit, in light grey, while it’s only on this computer, and GitHub’s mark once it’s pushed, which opens it there. Each says what it means while you point at it. A click anywhere else on the line opens the commit on this computer.',
      Demo: WhereMarkDemo,
      basis: 'GitButler’s dot for each commit, a grey circle until it’s pushed and a teal diamond after',
      pros: [
        'Where each commit is shows down the list, in a shape as well as a colour.',
        'The mark that says it’s on GitHub is the button that opens it, so there’s nothing to look for.',
        'Another host gets a mark of its own, such as GitLab’s for a repository there.',
      ],
      cons: [
        'GitHub’s mark on most lines, as most sessions end with everything pushed: busy, for something you do now and then.',
        'Moves each hash and title right by the mark’s width.',
        'Two marks to learn, though each says what it means.',
      ],
    },
    {
      letter: 'D',
      name: 'Not pushed and On GitHub, apart',
      summary:
        'The commits in two parts: Not pushed, then On GitHub, whose caption ends in the branch, which opens its commits on GitHub. Pointing at a commit on GitHub shows GitHub’s mark beside Copy hash, which opens the commit there. As Claude pushes, its commits move from one part to the other, until only On GitHub is left. A click anywhere else on a line opens the commit on this computer.',
      Demo: PushGroupsDemo,
      basis: 'Magit’s Unpushed captions, and the Outgoing Changes row in VS Code’s graph',
      pros: [
        'Says in words what’s pushed and what isn’t, and how many of each.',
        'Links the branch’s commits on GitHub, as well as each commit.',
        'The order stays git log’s, as what isn’t pushed is always the newest.',
      ],
      cons: [
        'Two captions for what’s often two or three commits.',
        'Commits jump from one part to the other as Claude pushes.',
        'A chat that commits on two branches needs a part for each.',
      ],
    },
    {
      letter: 'E',
      name: 'In the commit’s own view',
      summary:
        'The line stays as it is today. A click on it opens the commit, as viewing it on this computer will: where it is, on GitHub or not pushed yet, and on which branch; what it changed; and once it’s pushed, Open on GitHub and Copy link, as the pull request’s card has them.',
      Demo: CommitDetailsDemo,
      basis: 'Zed’s View on GitHub in a commit’s own view, and Fork’s buttons in a commit’s details',
      pros: [
        'The list stays as quiet as today, and the view has room to say in words where the commit is.',
        'Open on GitHub and Copy link look as they do on the pull request’s card.',
        'Starts the view of a commit on this computer now, which the rest of that work fills in.',
      ],
      cons: [
        'Two clicks to GitHub, and whether a commit is pushed shows only once you open it.',
        'Waits on a first version of that view.',
        'An open commit pushes the list down.',
      ],
    },
    {
      letter: 'F',
      name: 'A menu on each line, with any of these',
      summary:
        'The line stays as it is today, with a ⋯ among its buttons; it and a right-click anywhere on the line open the same menu: Open on GitHub and Copy link, greyed out under “Not pushed yet” until the commit is pushed, then Copy hash. A click on the line opens the commit on this computer. It can go with any of the others, which say at a glance what’s pushed.',
      Demo: MenuDemo,
      basis: 'GitHub Desktop’s View on GitHub, greyed out until a commit is pushed, Sapling’s Browse Repo, offered once a commit is public, and the commit menus of VS Code, GitLens, JetBrains IDEs and GitButler',
      pros: [
        'Where nearly every desktop git tool puts it, so it’s where people look.',
        'Room for what comes later, such as reverting a commit, without crowding the line.',
        'A greyed-out row says why the commit can’t open on GitHub yet.',
      ],
      cons: [
        'Hidden: a right-click, or a point and a click, before you see it.',
        'Two clicks to GitHub.',
        'On its own, says nothing at rest about what’s pushed.',
      ],
    },
  ],
  recommendation:
    'B, with F’s menu. The web apps that list commits, GitHub’s own, Sentry, Slack and Netlify, link each by its hash, as A does, but they have no view of a commit to open but GitHub’s. The desktop git tools, which have their own, keep a click on a commit for it and put GitHub a step aside, and so will the panel once commits open here. B does that in the fewest steps: GitHub one click away beside Copy hash, as GitLens has it on the line, at the line’s far end, away from where you click to open the commit. Its arrow marks only what’s left to push, as GitHub Desktop’s does, which is what you look for once Claude says it’s done, and the list goes quiet once everything is pushed, as most sessions end. F’s menu then gathers Open on GitHub, Copy link and Copy hash under a right-click, where most desktop tools put them, with room for what viewing a commit here brings. If you’d rather reach GitHub without pointing at anything, A is the web’s way, and B’s arrow can go with it, to say why a hash is grey. Of the git tools we looked at, only GitHub Desktop holds the link back until a commit is pushed, and Sapling until it’s public; the rest offer it for any commit, which for one that isn’t pushed opens a page GitHub doesn’t have. Asking git first avoids that. None of the agent apps we looked at lists a session’s commits with links at all. Whichever you pick, a commit on a remote other than GitHub would say Open in browser, as the pull request’s card does, and a repository with no remote would show no arrow, as there’s nowhere to push.',
  wide: true,
};
