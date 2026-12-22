import type { ChatLine } from './interfaces/ChatLine';
import type { DemoCommit } from './interfaces/DemoCommit';
import type { DemoPullRequest } from './interfaces/DemoPullRequest';
import type { DemoSnapshot } from './interfaces/DemoSnapshot';

// A step of the session: what happens (caption), and the lines it adds to the
// conversation (chat).
type Step = { caption: string; chat: ChatLine[] };

// A commit of the session, with the step Claude makes it at (made) and the one it's
// pushed at (pushedAt).
type SessionCommit = Omit<DemoCommit, 'pushed'> & { made: number; pushedAt: number };

// The session every demo plays, a step at a time (see Playback): you ask Claude to fix a
// bug and open a pull request; Claude commits the fix and a test, pushes them and opens
// the pull request; a check fails, and Claude commits a fix for it; then it pushes that
// too. The commits, each pushed or not, and the pull request are what the side panel
// shows, as they stand at each step, and where GitHub has them is what its links open.
export class SampleSession {
  // The repository on GitHub, and the branch Claude works on.
  static readonly REPOSITORY = 'https://github.com/acme/webapp';
  static readonly BRANCH = 'fix-sign-in-redirect';

  private static readonly TITLE = 'Send people back where they were after signing in';
  private static readonly NUMBER = 128;

  // The pull request's name among what arrives at a step (see DemoSnapshot.fresh).
  static readonly PULL_REQUEST = `#${SampleSession.NUMBER}`;

  // The steps, in order.
  static readonly STEPS: Step[] = [
    {
      caption: 'You ask Claude to fix a bug and open a pull request',
      chat: [
        {
          id: 'ask',
          kind: 'you',
          text: 'After signing in, people land on the home page instead of the page they were on. Fix that, add a test, and open a pull request.',
        },
      ],
    },
    {
      caption: 'Claude commits the fix, on this computer only',
      chat: [
        { id: 'read', kind: 'step', verb: 'Read', text: 'src/auth/redirect.ts' },
        { id: 'edit-redirect', kind: 'step', verb: 'Edited', text: 'src/auth/redirect.ts', additions: 16, deletions: 4 },
        { id: 'edit-session', kind: 'step', verb: 'Edited', text: 'src/auth/session.ts', additions: 2 },
        { id: 'commit-fix', kind: 'step', verb: 'Ran', text: `git commit -m "${SampleSession.TITLE}"` },
      ],
    },
    {
      caption: 'Claude commits a test',
      chat: [
        { id: 'create-test', kind: 'step', verb: 'Created', text: 'tests/redirect.test.ts', additions: 42 },
        { id: 'run-tests', kind: 'step', verb: 'Ran', text: 'npm test' },
        { id: 'commit-test', kind: 'step', verb: 'Ran', text: 'git commit -m "Test the redirect after signing in"' },
      ],
    },
    {
      caption: 'Claude pushes both commits and opens a pull request',
      chat: [
        { id: 'push', kind: 'step', verb: 'Ran', text: `git push -u origin ${SampleSession.BRANCH}` },
        { id: 'open', kind: 'step', verb: 'Ran', text: `gh pr create --title "${SampleSession.TITLE}"` },
        { id: 'opened', kind: 'reply', text: `I've opened #${SampleSession.NUMBER}. I'll wait for its checks.` },
      ],
    },
    {
      caption: 'A check fails, and Claude commits a fix that it hasn’t pushed yet',
      chat: [
        { id: 'watch', kind: 'step', verb: 'Ran', text: `gh pr checks ${SampleSession.NUMBER} --watch`, failed: true },
        { id: 'lint', kind: 'reply', text: 'The lint check failed on an import the fix no longer uses. Removing it.' },
        { id: 'edit-import', kind: 'step', verb: 'Edited', text: 'src/auth/redirect.ts', deletions: 1 },
        { id: 'commit-import', kind: 'step', verb: 'Ran', text: 'git commit -m "Remove an import the redirect no longer uses"' },
      ],
    },
    {
      caption: 'Claude pushes the fix',
      chat: [
        { id: 'push-again', kind: 'step', verb: 'Ran', text: 'git push' },
        { id: 'pushed', kind: 'reply', text: `Pushed. The checks on #${SampleSession.NUMBER} are running again.` },
      ],
    },
  ];

  // The step the demos open on, with two commits pushed and the newest not yet, so each
  // shows both kinds at once. Start over goes back to the first.
  static readonly START = 4;

  // The commits, the oldest first.
  private static readonly COMMITS: SessionCommit[] = [
    {
      sha: '3f2a9c1',
      title: SampleSession.TITLE,
      branch: SampleSession.BRANCH,
      files: [
        { path: 'src/auth/redirect.ts', additions: 16, deletions: 4 },
        { path: 'src/auth/session.ts', additions: 2, deletions: 0 },
      ],
      time: '10:42',
      made: 1,
      pushedAt: 3,
    },
    {
      sha: 'b71e04d',
      title: 'Test the redirect after signing in',
      branch: SampleSession.BRANCH,
      files: [{ path: 'tests/redirect.test.ts', additions: 42, deletions: 0 }],
      time: '10:45',
      made: 2,
      pushedAt: 3,
    },
    {
      sha: 'e09c5a8',
      title: 'Remove an import the redirect no longer uses',
      branch: SampleSession.BRANCH,
      files: [{ path: 'src/auth/redirect.ts', additions: 0, deletions: 1 }],
      time: '10:51',
      made: 4,
      pushedAt: 5,
    },
  ];

  // The step Claude opens the pull request at.
  private static readonly OPENED = 3;

  // What the demos show at step (see DemoSnapshot): everything up to it, the commits and
  // the pull request as they stand then, and what arrived or changed at it.
  static at(step: number): DemoSnapshot {
    const made = SampleSession.COMMITS.filter((commit) => commit.made <= step);
    const commits = made.map(({ made: _made, pushedAt, ...commit }): DemoCommit => ({ ...commit, pushed: pushedAt <= step }));
    const opened = step >= SampleSession.OPENED;
    const fresh = [
      ...made.filter((commit) => commit.made === step || commit.pushedAt === step).map((commit) => commit.sha),
      ...(step === SampleSession.OPENED ? [SampleSession.PULL_REQUEST] : []),
    ];
    return {
      caption: SampleSession.STEPS[step]?.caption ?? '',
      chat: SampleSession.STEPS.slice(0, step + 1).flatMap((each) => each.chat),
      commits,
      pullRequest: opened ? SampleSession.pullRequest(commits.length) : undefined,
      fresh,
    };
  }

  // Where GitHub shows a commit (sha) of the session, as the app would make it from the
  // address of the remote the commit was pushed to.
  static commitAddress(sha: string) {
    return `${SampleSession.REPOSITORY}/commit/${sha}`;
  }

  // Where GitHub lists the commits on a branch, the newest first.
  static branchAddress(branch: string) {
    return `${SampleSession.REPOSITORY}/commits/${branch}`;
  }

  // The pull request, with how many of the session's commits are on its branch.
  private static pullRequest(commits: number): DemoPullRequest {
    return {
      number: SampleSession.NUMBER,
      title: SampleSession.TITLE,
      url: `${SampleSession.REPOSITORY}/pull/${SampleSession.NUMBER}`,
      branch: SampleSession.BRANCH,
      base: 'main',
      commits,
      time: '10:46',
    };
  }
}
