import type { ChatLine } from './interfaces/ChatLine';
import type { DemoCommit } from './interfaces/DemoCommit';
import type { DemoEvent } from './interfaces/DemoEvent';
import type { DemoPullRequest } from './interfaces/DemoPullRequest';
import type { DemoSnapshot } from './interfaces/DemoSnapshot';

// A step of the session: what happens (caption), and the lines it adds to the
// conversation (chat).
type Step = { caption: string; chat: ChatLine[] };

// Something Claude made, as a list of them holds it (see SampleSession.made): a commit or
// the pull request, by its name among what Claude made (id: a commit's short hash, or
// #128), with when Claude made it (time).
export type MadeItem = { id: string; time: string } & (
  | { commit: DemoCommit; pullRequest?: undefined }
  | { pullRequest: DemoPullRequest; commit?: undefined }
);

// The session every demo plays, a step at a time (see Playback): you ask Claude to fix a
// bug and open a pull request; Claude commits the fix and a test, pushes, and opens the
// pull request; a check fails; Claude commits a fix for it and pushes again; the checks
// pass; and you merge it on GitHub. The commits and the pull request are what the side
// panel shows, as they stand at each step.
export class SampleSession {
  private static readonly TITLE = 'Send people back where they were after signing in';
  private static readonly BRANCH = 'fix-sign-in-redirect';
  private static readonly NUMBER = 128;

  // The pull request's name among what Claude made, as its chip and its row know it.
  static readonly PULL_REQUEST = `#${SampleSession.NUMBER}`;

  // The steps, in order. The demos open on START, the checks passing, where most
  // sessions end, so each shows its whole list at once; Start over goes back to the first.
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
      caption: 'Claude commits the fix',
      chat: [
        { id: 'read', kind: 'step', verb: 'Read', text: 'src/auth/redirect.ts' },
        { id: 'edit-redirect', kind: 'step', verb: 'Edited', text: 'src/auth/redirect.ts', additions: 16, deletions: 4 },
        { id: 'edit-session', kind: 'step', verb: 'Edited', text: 'src/auth/session.ts', additions: 2 },
        { id: 'commit-fix', kind: 'step', verb: 'Ran', text: `git commit -m "${SampleSession.TITLE}"`, artifact: '3f2a9c1' },
      ],
    },
    {
      caption: 'Claude commits a test',
      chat: [
        { id: 'create-test', kind: 'step', verb: 'Created', text: 'tests/redirect.test.ts', additions: 42 },
        { id: 'run-tests', kind: 'step', verb: 'Ran', text: 'npm test' },
        { id: 'commit-test', kind: 'step', verb: 'Ran', text: 'git commit -m "Test the redirect after signing in"', artifact: 'b71e04d' },
      ],
    },
    {
      caption: 'Claude pushes the branch and opens a pull request',
      chat: [
        { id: 'push', kind: 'step', verb: 'Ran', text: `git push -u origin ${SampleSession.BRANCH}` },
        { id: 'open', kind: 'step', verb: 'Ran', text: `gh pr create --title "${SampleSession.TITLE}"`, artifact: SampleSession.PULL_REQUEST },
        { id: 'opened', kind: 'reply', text: `I've opened #${SampleSession.NUMBER}. I'll wait for its checks.` },
      ],
    },
    {
      caption: 'A check fails',
      chat: [
        { id: 'watch', kind: 'step', verb: 'Ran', text: `gh pr checks ${SampleSession.NUMBER} --watch`, failed: true },
        { id: 'lint', kind: 'reply', text: 'The lint check failed on an import the fix no longer uses. Removing it.' },
      ],
    },
    {
      caption: 'Claude commits a fix for the check and pushes it',
      chat: [
        { id: 'edit-import', kind: 'step', verb: 'Edited', text: 'src/auth/redirect.ts', deletions: 1 },
        { id: 'commit-import', kind: 'step', verb: 'Ran', text: 'git commit -m "Remove an import the redirect no longer uses"', artifact: 'e09c5a8' },
        { id: 'push-again', kind: 'step', verb: 'Ran', text: 'git push' },
      ],
    },
    {
      caption: 'The checks pass',
      chat: [
        { id: 'watch-again', kind: 'step', verb: 'Ran', text: `gh pr checks ${SampleSession.NUMBER} --watch` },
        { id: 'done', kind: 'reply', text: `All three checks pass, so #${SampleSession.NUMBER} is ready for review.` },
      ],
    },
    {
      caption: 'You merge it on GitHub',
      chat: [],
    },
  ];

  static readonly START = 6;

  // The commits, the oldest first, each with the step Claude made it at (made) and the one
  // it was pushed at (pushed).
  private static readonly COMMITS: (Omit<DemoCommit, 'pushed'> & { made: number; pushedAt: number })[] = [
    {
      sha: '3f2a9c1',
      title: SampleSession.TITLE,
      files: [
        { path: 'src/auth/redirect.ts', additions: 16, deletions: 4 },
        { path: 'src/auth/session.ts', additions: 2, deletions: 0 },
      ],
      additions: 18,
      deletions: 4,
      time: '10:42',
      made: 1,
      pushedAt: 3,
    },
    {
      sha: 'b71e04d',
      title: 'Test the redirect after signing in',
      files: [{ path: 'tests/redirect.test.ts', additions: 42, deletions: 0 }],
      additions: 42,
      deletions: 0,
      time: '10:45',
      made: 2,
      pushedAt: 3,
    },
    {
      sha: 'e09c5a8',
      title: 'Remove an import the redirect no longer uses',
      files: [{ path: 'src/auth/redirect.ts', additions: 0, deletions: 1 }],
      additions: 0,
      deletions: 1,
      time: '10:51',
      made: 5,
      pushedAt: 5,
    },
  ];

  // The step the pull request is opened at, and how it stands from each step on.
  private static readonly OPENED = 3;
  private static readonly PULL_REQUEST_STATES: Pick<DemoPullRequest, 'state' | 'checks' | 'mergedTime'>[] = [
    { state: 'open', checks: { state: 'running', passed: 0, total: 3 } },
    { state: 'open', checks: { state: 'failed', passed: 2, total: 3, failed: 'lint' } },
    { state: 'open', checks: { state: 'running', passed: 0, total: 3 } },
    { state: 'open', checks: { state: 'passed', passed: 3, total: 3 } },
    { state: 'merged', checks: { state: 'passed', passed: 3, total: 3 }, mergedTime: '10:58' },
  ];

  // What happens to what Claude made, each with the step it happens at.
  private static readonly EVENTS: (DemoEvent & { step: number })[] = [
    { id: 'made-fix', kind: 'commit', sha: '3f2a9c1', text: SampleSession.TITLE, time: '10:42', step: 1 },
    { id: 'made-test', kind: 'commit', sha: 'b71e04d', text: 'Test the redirect after signing in', time: '10:45', step: 2 },
    { id: 'pushed', kind: 'push', text: `Pushed 2 commits to ${SampleSession.BRANCH}`, time: '10:46', step: 3 },
    { id: 'opened', kind: 'opened', text: `Opened pull request #${SampleSession.NUMBER}`, time: '10:46', step: 3 },
    { id: 'failed', kind: 'failed', text: 'The lint check failed', time: '10:49', step: 4 },
    { id: 'made-import', kind: 'commit', sha: 'e09c5a8', text: 'Remove an import the redirect no longer uses', time: '10:51', step: 5 },
    { id: 'pushed-again', kind: 'push', text: 'Pushed 1 commit', time: '10:51', step: 5 },
    { id: 'passed', kind: 'passed', text: 'All 3 checks passed', time: '10:54', step: 6 },
    { id: 'merged', kind: 'merged', text: 'Merged into main', time: '10:58', step: 7 },
  ];

  // What the demos show at step (see DemoSnapshot): everything up to it, the commits and
  // the pull request as they stand then, and what arrived or changed at it.
  static at(step: number): DemoSnapshot {
    const commits = SampleSession.COMMITS.filter((commit) => commit.made <= step).map(
      ({ made: _made, pushedAt, ...commit }): DemoCommit => ({ ...commit, pushed: pushedAt <= step }),
    );
    const inPullRequest = commits.filter((commit) => commit.pushed);
    const state = step >= SampleSession.OPENED ? SampleSession.PULL_REQUEST_STATES[step - SampleSession.OPENED] : undefined;
    const pullRequest: DemoPullRequest | undefined = state && {
      number: SampleSession.NUMBER,
      title: SampleSession.TITLE,
      url: `https://github.com/acme/webapp/pull/${SampleSession.NUMBER}`,
      branch: SampleSession.BRANCH,
      base: 'main',
      ...state,
      commits: inPullRequest.length,
      additions: inPullRequest.reduce((sum, commit) => sum + commit.additions, 0),
      deletions: inPullRequest.reduce((sum, commit) => sum + commit.deletions, 0),
      time: '10:46',
    };
    const fresh = [
      ...SampleSession.COMMITS.filter((commit) => commit.made === step).map((commit) => commit.sha),
      ...(state ? [SampleSession.PULL_REQUEST] : []),
      ...SampleSession.EVENTS.filter((event) => event.step === step).map((event) => event.id),
    ];
    return {
      caption: SampleSession.STEPS[step]?.caption ?? '',
      chat: SampleSession.STEPS.slice(0, step + 1).flatMap((each) => each.chat),
      commits,
      pullRequest,
      events: SampleSession.EVENTS.filter((event) => event.step <= step).map(({ step: _step, ...event }) => event),
      fresh,
    };
  }

  // Everything Claude has made at a step (snapshot), in the order it made it, the oldest
  // first: the pull request comes where Claude opened it, after the commits before it, and
  // stays there as it changes.
  static made(snapshot: DemoSnapshot) {
    const items: MadeItem[] = snapshot.commits.map((commit) => ({ id: commit.sha, time: commit.time, commit }));
    const pullRequest = snapshot.pullRequest;
    if (pullRequest) items.push({ id: SampleSession.PULL_REQUEST, time: pullRequest.time, pullRequest });
    return items.sort((a, b) => a.time.localeCompare(b.time));
  }
}
