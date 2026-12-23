import type { Review } from '@/lib/interfaces/Review';
import { BesideDemo } from './components/beside-demo/BesideDemo';
import { OwnRowDemo } from './components/OwnRowDemo';
import { SomeOutDemo } from './components/SomeOutDemo';
import { TopRowDemo } from './components/TopRowDemo';

// Where an open commit's actions go in the chat's side panel, now that its view has the
// room to show them rather than keep them in its ⋯.
export const review: Review = {
  title: 'An open commit’s actions, out of its ⋯',
  intro:
    'A click on a commit in the side panel opens it in a view of its own, whose ⋯ holds Copy message, Open on GitHub, Copy link and Copy hash. The view has room to show them, so each option brings them out, and A, B and C drop the ⋯ altogether. A commit’s line in the list keeps its ⋯ and its right-click menu in all four. The demos show real commits from Floqix’s own repository, so each icon really copies, and Open on GitHub opens your browser. The switches over a demo change all four at once: how wide the panel is, whether the commits are pushed yet, and whether the panel has its new Artifacts and Performance tabs, which take room from the top row.',
  research: [
    {
      name: 'GitHub',
      what: 'An open commit has no ⋯ of its own. A copy icon sits right beside its hash, and Browse files is a button with an icon and words, which drops to the icon alone where there’s little room.',
      url: 'https://github.com/desktop/desktop/commit/c946f77afcd5a98804cf5ec18c713b106da5f3f7',
    },
    {
      name: 'GitLab and Gitea',
      what: 'Both have a copy icon beside the hash and a button in words for browsing the files, and keep a menu only for rarer things, such as Cherry-pick and Revert.',
      url: 'https://github.com/gitlabhq/gitlabhq/blob/master/app/views/projects/commit/_commit_box.html.haml',
    },
    {
      name: 'GitHub Desktop',
      what: 'In the list, a commit has a long right-click menu, with Copy SHA and View on GitHub in it. Once it’s open, its hash has a copy button beside it, and there’s no ⋯.',
      url: 'https://github.com/desktop/desktop/blob/development/app/src/ui/history/expandable-commit-summary.tsx',
    },
    {
      name: 'Zed',
      what: 'An open commit has no ⋯: a Commit SHA button, whose copy icon turns into a green check once it has copied, and icons with tooltips, View on GitHub among them.',
      url: 'https://github.com/zed-industries/zed/blob/main/crates/git_ui/src/commit_view.rs',
    },
    {
      name: 'GitLens',
      what: 'Over an open commit are its hash, which a click copies, a globe that opens it on the web, and a ⋮ for the rest. Copy Message is an icon of its own at the message’s top right.',
      url: 'https://github.com/gitkraken/vscode-gitlens/blob/main/src/webviews/apps/commitDetails/components/gl-details-commit-panel.ts',
    },
    {
      name: 'VS Code',
      what: 'The card over a commit ends with its hash, a copy icon beside it, and Open on GitHub in words.',
      url: 'https://github.com/microsoft/vscode/blob/main/extensions/git/src/hover.ts',
    },
    {
      name: 'Gmail',
      what: 'An open message has Archive, Report spam, Delete and more as icons in a row over it, with a ⋮ for the rest.',
      url: 'https://support.google.com/mail/answer/2473038?hl=en',
    },
    {
      name: 'Nielsen Norman Group',
      what: '“Don’t: Use contextual menus to hide one or two items that could easily be accommodated within the available space.” In its studies, people “often had little idea what specific options were hidden behind the kebab and meatball icons”.',
      url: 'https://www.nngroup.com/articles/contextual-menus-guidelines/',
    },
    {
      name: 'Apple',
      what: '“Avoid putting all of a view’s actions in one pull-down button. A view’s primary actions need to be easily discoverable, so you don’t want to hide them”.',
      url: 'https://developer.apple.com/design/human-interface-guidelines/pull-down-buttons',
    },
    {
      name: 'Microsoft',
      what: 'Windows’ guidelines: “Because you can put commands near (or on) the objects they affect, putting commands on the canvas makes them easy and obvious to use.”',
      url: 'https://learn.microsoft.com/en-us/windows/apps/design/basics/commanding-basics',
    },
    {
      name: 'Nielsen Norman Group, on icons',
      what: '“Icon labels should be visible at all times, without any interaction from the user.” So words beat icons, where there’s room for them.',
      url: 'https://www.nngroup.com/articles/icon-usability/',
    },
    {
      name: 'Outlook',
      what: 'Its team tried new icons and new places for its toolbar’s buttons before “one change caused a total turnaround: labeling the important toolbar buttons.”',
      url: 'https://learn.microsoft.com/en-us/archive/blogs/jensenh/the-importance-of-labels',
    },
    {
      name: 'GitHub Primer',
      what: 'In a row of buttons, those that don’t fit go into a menu at its end, and the row should “use either icons or text labels, but not both”.',
      url: 'https://primer.style/product/components/action-bar/guidelines/',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'Icons where the ⋯ was',
      summary:
        'The four actions as icons at the end of the top row, after a thin line that sets them apart from the arrows, with the menu’s own icons, each named in a tooltip. Until the commit is pushed, GitHub and Copy link are greyed out, and their tooltips say why. Where the row is too narrow for all of it, the words Commit and its hash give way, as the line under the title has the hash too.',
      Demo: TopRowDemo,
      pros: [
        'The closest to what you described: the menu’s icons, in its place, a click each.',
        'Always in reach, as the top row stays put while a long message scrolls.',
        'An opened preview has its Reload and Open in browser there too.',
      ],
      cons: [
        'With the new tabs, ten icons in one row and hardly a word, with the ways around the panel and what you do with the commit side by side.',
        'Three of the four copy something, so it takes the tooltips to tell them apart.',
        'At 340 px it’s full: one more action would bring the ⋯ back.',
      ],
      basis: 'Gmail’s row over an open message, and Zed’s icons over an open commit',
    },
    {
      letter: 'B',
      name: 'A row of their own under the title',
      summary:
        'Open on GitHub as a small grey button in words, as on the pull request’s card, then Copy link, Copy hash and Copy message as icons, in a row between the commit’s title and its message. Until the commit is pushed, the button and Copy link are greyed out, and the row ends with Not pushed yet.',
      Demo: OwnRowDemo,
      pros: [
        'The main action says what it does, with no tooltip needed.',
        'Matches the pull request’s card, which has Open on GitHub with Copy link beside it.',
        'All four in one place, with the most room for others later.',
      ],
      cons: [
        'One more row between the title and the message.',
        'The three icons still take their tooltips to tell apart, and words and icons share a row, which Primer advises against.',
        'Scrolls away with a long message.',
      ],
      basis: 'the app’s own pull request card, and the buttons in words on GitHub, GitLab and Gitea',
    },
    {
      letter: 'C',
      name: 'Each beside what it’s about',
      summary:
        'The hash at the top copies itself with a click, and has a copy icon to say so. A copy icon at the end of the title copies the whole message. The line with the branch and time ends in GitHub’s mark and Copy link, and no longer repeats the hash. Until the commit is pushed, Not pushed yet stands in for those two.',
      Demo: BesideDemo,
      pros: [
        'What each copies is clear from what it sits beside, as with the hash on GitHub, GitLab, Gitea, GitHub Desktop and VS Code, and the message in GitLens.',
        'No new row, and only the hash’s small icon more in the top row, which has room to spare even at 340 px with the new tabs.',
        'Nothing is ever greyed out: it says Not pushed yet in words.',
      ],
      cons: [
        'The four are in three places, so there’s no one spot to look for what you can do with a commit.',
        'The icon beside the title copies the whole message, not only the title, which only its tooltip says.',
        'All but the hash scroll away with a long message.',
      ],
      basis: 'the copy icon beside the hash in nearly every git tool, GitLens’s beside the message, and VS Code’s card over a commit',
    },
    {
      letter: 'D',
      name: 'Two icons, and the ⋯ for the rest',
      summary:
        'Open on GitHub and Copy hash, the two that git tools show most, come out as icons beside the ⋯, which keeps Copy message and Copy link.',
      Demo: SomeOutDemo,
      pros: [
        'The smallest change, and only two more icons in the top row.',
        'The ⋯ has room for whatever comes later, as in GitLens and GitButler.',
      ],
      cons: [
        'Keeps the ⋯, and for two rows, which Nielsen Norman Group says not to do where there’s room for them.',
        'Which two come out is a guess at what you use most.',
        'Copy message, which no other menu has, stays the hardest to find.',
      ],
      basis: 'GitLens’s and GitButler’s panels for an open commit',
    },
  ],
  recommendation:
    'C. The guides and most of the products agree with you: once a commit is open, its actions come out of the menu, and GitHub, GitHub Desktop and Zed have no ⋯ there at all. Three of our four actions copy something, so side by side their icons are hard to tell apart; in C, what each sits beside says what it copies. It also adds only the hash’s small copy icon to a top row that’s about to get two tabs. If you’d rather have everything in one place, with Open on GitHub in words, B is the next best, for one more row.',
  wide: true,
};
