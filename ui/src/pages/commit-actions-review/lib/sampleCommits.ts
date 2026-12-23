import type { CommitPage, PullRequestArtifact } from '@/lib/bridge';
import type { DemoCommit } from './interfaces/DemoCommit';

// What Claude made in the session every demo shows, as the side panel lists it: four
// commits from Floqix's own repository, which is public, with their messages as git keeps
// them, and the pull request they went in with. They're real so that everything a demo
// offers works: each copies what it says, and Open on GitHub opens the commit's page. The
// times are those the commits were made at, but today, as you'd see them in a session.
export class SampleCommits {
  private static readonly REPOSITORY = 'https://github.com/floqix/floqix';
  private static readonly BRANCH = 'worktree-commit-message-review';

  // How many characters of a hash the panel shows, as git prints one cut short.
  private static readonly SHORT_SHA = 7;

  // The commits, the newest first, as the panel lists them.
  static readonly COMMITS: DemoCommit[] = [
    {
      sha: '58c71b2a529167fc1a29799970855c8d1672d274',
      branch: SampleCommits.BRANCH,
      madeAt: SampleCommits.today(18, 26),
      message: [
        "Remove the design review of reading a commit's whole message",
        '',
        "The user picked D, a commit's own view in the side panel, which a click",
        "on its line opens, and it's built.",
        '',
        'Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>',
      ].join('\n'),
    },
    {
      sha: '2852194317e20ec48dbd9b7150d5498937f6f2a0',
      branch: SampleCommits.BRANCH,
      madeAt: SampleCommits.today(18, 26),
      message: [
        'Open a commit in its own view in the side panel, with its whole message',
        '',
        'The side panel listed each commit on one line, its title cut short, and',
        'showed nothing of its body, as Claude reports only the first line. As',
        "the user picked from a design review, a click on a commit's line now",
        "opens the commit in a view of its own, in the list's place: its whole",
        'title as the heading, its hash, branch and when Claude made it, and its',
        'whole message, never folded.',
        '',
        "- The message comes from git, in the commit's repository, through a new",
        '  request, artifacts:commit-message, which CommitMessages answers, as',
        '  the app already asks git whether a commit is pushed. A commit git',
        "  can't find, or one in a chat on a host, shows the title Claude gave",
        '  and says so.',
        "- The body's paragraphs and list items have git's line breaks joined,",
        '  so they wrap to the panel rather than leave every other line short,',
        '  and its trailers, such as Co-Authored-By, keep a line each.',
        '- The back arrow, or Escape, goes back to the list as it was left, with',
        "  the focus on the commit's line, and the chat doesn't take that Escape",
        '  to stop Claude. Arrows at the top step to the newer and older commits.',
        "- The view's ⋯ has the line's menu, with Copy message first. It checks",
        '  whether the commit is pushed for each commit it shows, so stepping',
        "  never shows another commit's link.",
        "- Each commit's line ends in an arrow that says it opens. The line is",
        '  now a button, which Enter opens too; its ⋯ and right-click menu stay.',
        '',
        'What the commit changed is to come in the same view, under its message.',
        '',
        'Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>',
      ].join('\n'),
    },
    {
      sha: 'a31b7c3d53852b42c418e73c647afa5004a70587',
      branch: SampleCommits.BRANCH,
      madeAt: SampleCommits.today(18, 12),
      message: [
        "Read a commit's message into its title and its body's paragraphs",
        '',
        "git's convention wraps a commit's body at 72 characters, which a side",
        'panel narrower than that wraps again, leaving every other line short.',
        "CommitMessage splits a message into its title and its body's blocks:",
        'paragraphs and list items with their lines joined, to wrap to the',
        'panel, and the trailers at its end, such as Co-Authored-By, a line',
        'each, as the user picked from the design review.',
        '',
        'Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>',
      ].join('\n'),
    },
    {
      sha: 'e774e96ae2af6ccae3085d0530897fc786f56cf6',
      branch: SampleCommits.BRANCH,
      madeAt: SampleCommits.today(11, 19),
      message: [
        "Add a design review of reading a commit's whole message",
        '',
        'The side panel lists each commit Claude makes on one line, its title',
        'cut short, and shows no body, as Claude reports only the first line.',
        'The review shows four ways to read the whole message, each a demo of',
        'the panel beside a chat with four commits whose messages run as Claude',
        "writes them, with switches for the panel's width and for joining the",
        'lines of each paragraph, which git wraps at 72 characters:',
        '',
        "- A: a click opens the line in place, as GitLab's and GitHub's lists",
        "  of commits unfold a commit's description.",
        "- B: a card while you point at the line, as VS Code's graph shows one.",
        '- C: every message whole, folded to three lines with Show more.',
        "- D: a click opens the commit's own view in the panel, in the list's",
        '  place, as desktop git tools show the commit you pick.',
        '',
        'It starts from what git hosts, desktop git tools, editors, agent apps',
        'and design guides do, with links, and recommends D, as a click on a',
        "commit's line is already kept for viewing the commit here, with the",
        'message read from git, as the app already asks git whether a commit',
        'is pushed.',
        '',
        'It stays in this branch until a pick is made, then goes before the',
        'merge that builds the pick.',
        '',
        'Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>',
      ].join('\n'),
    },
  ];

  // The commit each demo opens on: one with a long message, and a newer and an older
  // commit for the arrows to step to.
  static readonly OPEN_FIRST = SampleCommits.COMMITS[1].sha;

  // The pull request Claude opened, as it reported it.
  static readonly PULL_REQUEST: PullRequestArtifact & { reportedAt: number } = {
    kind: 'pull_request',
    url: `${SampleCommits.REPOSITORY}/pull/90`,
    number: 90,
    title: 'Open a commit in its own view in the side panel, with its whole message',
    branch: SampleCommits.BRANCH,
    base: 'main',
    reportedAt: SampleCommits.today(18, 40),
  };

  // commit's hash, cut short.
  static short(commit: DemoCommit) {
    return commit.sha.slice(0, SampleCommits.SHORT_SHA);
  }

  // The address of commit's page on GitHub.
  static address(commit: DemoCommit) {
    return `${SampleCommits.REPOSITORY}/commit/${commit.sha}`;
  }

  // Where commit is on the web, as the app would find it (see CommitPage), once it's
  // pushed or before (pushed).
  static page(commit: DemoCommit, pushed: boolean): CommitPage {
    return pushed ? { url: SampleCommits.address(commit), onGitHub: true } : { unavailable: 'not-pushed' };
  }

  // Today at hours and minutes, as a Date.now() time.
  private static today(hours: number, minutes: number) {
    return new Date().setHours(hours, minutes, 0, 0);
  }
}
