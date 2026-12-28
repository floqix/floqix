// Tests for what a chat tells the sidebar of its session at work (workReport.ts). npm test
// runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { WorkReport } from './workReport.ts';

// A session as a render of its chat has it: idle, with a message sent at 1000, but for what
// a test gives (session), and when the answer that the render is the first to show came
// (answeredAt), if it shows one.
type Render = { busy?: boolean; working?: boolean; failed?: boolean; answeredAt?: number };

// What the chat tells the sidebar over renders, the first first.
function toldOver(renders: Render[]) {
  const told: string[] = [];
  const report = new WorkReport();
  for (const { answeredAt, ...session } of renders) {
    if (answeredAt !== undefined) report.answered(answeredAt);
    report.tell(
      { busy: false, working: false, nextGoes: false, failed: false, messages: [{ role: 'user', text: 'Start the dev server', at: 1000 }], ...session },
      (working, at) => told.push(`${working ? 'working since' : 'stopped at'} ${at}`),
      (failed) => told.push(failed ? 'ran into a problem' : 'done'),
    );
  }
  return told;
}

// Claude at work on your message; its answer, while a command works on in the background; and
// that command ended.
const AT_WORK: Render = { busy: true, working: true };
const ANSWERED: Render = { busy: true, answeredAt: 2000 };
const FAILED: Render = { busy: true, failed: true, answeredAt: 2000 };

test("an answer is told once Claude's commands have ended in the background too", () => {
  // Given
  const renders = [AT_WORK, ANSWERED];

  // When
  const told = { meanwhile: toldOver(renders), after: toldOver([...renders, {}]) };

  // Then
  assert.deepEqual(told, { meanwhile: [], after: ['stopped at 2000', 'done'] });
});

test('an error is told as it comes, while a command works on in the background', () => {
  // Given
  const renders = [AT_WORK, FAILED];

  // When
  const told = toldOver(renders);

  // Then
  assert.deepEqual(told, ['stopped at 2000', 'ran into a problem']);
});

test("an error isn't told again once the command has ended", () => {
  // Given
  const renders = [AT_WORK, FAILED, { failed: true }];

  // When
  const told = toldOver(renders);

  // Then
  assert.deepEqual(told, ['stopped at 2000', 'ran into a problem']);
});

test('once Claude has gone on by itself after an error, its next answer is told too', () => {
  // Given
  // The error stays the latest answer until Claude gives another.
  const goesOn: Render = { busy: true, working: true, failed: true };

  // When
  const told = toldOver([AT_WORK, FAILED, goesOn, { answeredAt: 3000 }]);

  // Then
  assert.deepEqual(told, ['stopped at 2000', 'ran into a problem', 'stopped at 3000', 'done']);
});

test('a chat that starts over while its commands work on says so, unless its session stopped on an error', () => {
  // Given
  const answered: Render = { busy: true };
  const failed: Render = { busy: true, failed: true };

  // When
  const told = { answered: toldOver([answered]), failed: toldOver([failed]) };

  // Then
  assert.deepEqual(told, { answered: ['working since 1000'], failed: [] });
});
