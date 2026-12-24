// Tests for finding where the commits in a chat's side panel are on the web
// (commitPageFinder.ts), with a stand-in for the main process. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { CommitPage, CommitRequest } from '../../../../../../../lib/bridge.ts';
import { CommitPageFinder } from './commitPageFinder.ts';

// What the main process may answer of a commit.
const PUSHED: CommitPage = { url: 'https://github.com/acme/webapp/commit/3f2a9c1', onGitHub: true };
const PUSHED_TOO: CommitPage = { url: 'https://github.com/acme/webapp/commit/b71e04d', onGitHub: true };
const NOT_PUSHED: CommitPage = { unavailable: 'not-pushed' };

// Two commits, asked about.
const FIRST: CommitRequest = { sha: '3f2a9c1', folders: ['/work/webapp'] };
const SECOND: CommitRequest = { sha: 'b71e04d', folders: ['/work/webapp'] };

// Lets every answer that has come be taken in.
function taken() {
  return new Promise<void>((resolve) => setImmediate(resolve));
}

test('a commit asked about again before the answer comes is asked about once', () => {
  // Given
  const asked: string[] = [];
  const finder = new CommitPageFinder(async ({ sha }) => {
    asked.push(sha);
    return PUSHED;
  });

  // When
  finder.refresh(FIRST);
  finder.refresh(FIRST);

  // Then
  assert.deepEqual(asked, ['3f2a9c1']);
});

test("a commit that isn't pushed is asked about again once its answer is 3 seconds old, and not before", async (t) => {
  // Given
  t.mock.timers.enable({ apis: ['Date'] });
  const askedAt: number[] = [];
  const finder = new CommitPageFinder(async () => {
    askedAt.push(Date.now());
    return NOT_PUSHED;
  });
  finder.refresh(FIRST);
  await taken();

  // When
  for (const at of [2999, 3000]) {
    t.mock.timers.setTime(at);
    finder.refresh(FIRST);
  }

  // Then
  assert.deepEqual(askedAt, [0, 3000]);
});

test("a commit that's pushed isn't asked about again", async (t) => {
  // Given
  t.mock.timers.enable({ apis: ['Date'] });
  let asked = 0;
  const finder = new CommitPageFinder(async () => {
    asked += 1;
    return PUSHED;
  });
  finder.refresh(FIRST);
  await taken();

  // When
  t.mock.timers.setTime(3_600_000);
  finder.refresh(FIRST);

  // Then
  assert.equal(asked, 1);
});

test("a commit pushed since it was last asked about is found where it is", async (t) => {
  // Given
  t.mock.timers.enable({ apis: ['Date'] });
  const answers = [NOT_PUSHED, PUSHED];
  const finder = new CommitPageFinder(async () => answers.shift() ?? PUSHED);
  finder.refresh(FIRST);
  await taken();

  // When
  t.mock.timers.setTime(3000);
  finder.refresh(FIRST);
  await taken();

  // Then
  assert.deepEqual(finder.pageOf('3f2a9c1'), PUSHED);
});

test('until a commit is found, the guess at where it is is the last one found', async () => {
  // Given
  const finder = new CommitPageFinder(async () => PUSHED);
  finder.refresh(FIRST);
  await taken();

  // When
  const likely = finder.likelyPageOf('b71e04d');

  // Then
  assert.deepEqual(likely, PUSHED);
});

test("once a commit is found, there's no guessing: it's where it was found", async () => {
  // Given
  const finder = new CommitPageFinder(async ({ sha }) => (sha === FIRST.sha ? PUSHED : NOT_PUSHED));
  finder.refresh(SECOND);
  await taken();
  finder.refresh(FIRST);
  await taken();

  // When
  const likely = finder.likelyPageOf('b71e04d');

  // Then
  assert.deepEqual(likely, NOT_PUSHED);
});

test("a commit being asked about gives its own page once it's found, not the last one found", async () => {
  // Given
  const finder = new CommitPageFinder(async ({ sha }) => (sha === FIRST.sha ? PUSHED : PUSHED_TOO));
  finder.refresh(FIRST);
  await taken();

  // When
  finder.refresh(SECOND);
  const page = await finder.onceFound('b71e04d');

  // Then
  assert.deepEqual(page, PUSHED_TOO);
});

test('when asking about a commit fails, the next time asks again', async () => {
  // Given
  let asked = 0;
  const finder = new CommitPageFinder(() => {
    asked += 1;
    return asked === 1 ? Promise.reject(new Error('no answer')) : Promise.resolve(PUSHED);
  });
  finder.refresh(FIRST);
  await taken();

  // When
  finder.refresh(FIRST);
  await taken();

  // Then
  assert.deepEqual(finder.pageOf('3f2a9c1'), PUSHED);
});
