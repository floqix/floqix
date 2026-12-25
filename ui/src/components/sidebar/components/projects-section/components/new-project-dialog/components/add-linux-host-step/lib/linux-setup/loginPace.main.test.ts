// Tests for when Add a host's setup may log in to a host (loginPace.main.ts), with a clock
// moved by hand. npm test runs them.
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { LoginPace } from './loginPace.main.ts';

// The most failed logins within 10 minutes that fail2ban, as it comes, doesn't block an
// address for, and those 10 minutes, in seconds.
const MOST_FAILURES = 4;
const WINDOW_S = 600;

// Logs in at pace each time it's due, for seconds, each login failing, and gives when each
// came, in seconds. atEach, if given, is called at each second.
function failFor(t: TestContext, pace: LoginPace, seconds: number, atEach = (_second: number) => {}) {
  const logins: number[] = [];
  for (let second = 0; second < seconds; second += 1) {
    atEach(second);
    if (pace.isDue()) {
      pace.start();
      pace.failed();
      logins.push(second);
    }
    t.mock.timers.tick(1000);
  }
  return logins;
}

// The most of logins, each at a time in seconds, that came within any WINDOW_S.
function mostInWindow(logins: number[]) {
  return Math.max(...logins.map((from) => logins.filter((at) => at >= from && at <= from + WINDOW_S).length));
}

function newPace(t: TestContext) {
  t.mock.timers.enable({ apis: ['Date'] });
  return new LoginPace();
}

test("until the command was copied, it doesn't log in", (t) => {
  // Given
  const pace = newPace(t);

  // When
  const logins = failFor(t, pace, 1200);

  // Then
  assert.deepEqual(logins, []);
});

test('once the command was copied, it logs in a few times in the first minute or so, and again when that can no longer get it blocked', (t) => {
  // Given
  const pace = newPace(t);
  pace.commandMayHaveRun('soon');

  // When
  const logins = failFor(t, pace, 640);

  // Then
  assert.deepEqual(logins, [10, 30, 70, 620]);
});

test('coming back to the window logs in at once', (t) => {
  // Given
  const pace = newPace(t);
  pace.commandMayHaveRun('soon');
  t.mock.timers.tick(5000);

  // When
  pace.commandMayHaveRun('now');

  // Then
  assert.equal(pace.isDue(), true);
});

test('coming back to the window logs in after the tries it makes by itself have failed', (t) => {
  // Given
  const pace = newPace(t);
  pace.commandMayHaveRun('soon');
  failFor(t, pace, 120);

  // When
  pace.commandMayHaveRun('now');

  // Then
  assert.equal(pace.isDue(), true);
});

test('however often you copy the command and come back to the window, no host sees enough failures to block the app', (t) => {
  // Given
  const pace = newPace(t);

  // When
  const logins = failFor(t, pace, 3600, (second) => {
    if (second % 40 === 0) pace.commandMayHaveRun('soon');
    if (second % 9 === 0) pace.commandMayHaveRun('now');
  });

  // Then
  assert.equal(mostInWindow(logins), MOST_FAILURES);
});

test('a new setup of the same host counts the logins that failed in the last', (t) => {
  // Given
  t.mock.timers.enable({ apis: ['Date'] });
  const request = { address: 'build-box', port: 22, code: '' };
  const first = LoginPace.of(request);
  first.commandMayHaveRun('soon');
  failFor(t, first, 120);
  const second = LoginPace.of(request);

  // When
  const logins = failFor(t, second, 60, () => second.commandMayHaveRun('now'));

  // Then
  assert.equal(logins.length, 1);
});

test("a host that accepts the app's key is asked every few seconds, as no login there fails", (t) => {
  // Given
  const pace = newPace(t);
  pace.commandMayHaveRun('now');
  pace.start();
  pace.succeeded();

  // When
  t.mock.timers.tick(7000);

  // Then
  assert.equal(pace.isDue(), true);
});
