// Tests for the hangs found in what the browser reports (pageHangs.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import type { FoundHang } from './FoundHang.ts';
import { PageHangs } from './pageHangs.ts';

// What finds the hangs, those it has told of, and the page's clock, by which it goes.
function pageHangs(t: TestContext) {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const clock = { now: 0 };
  const told: FoundHang[] = [];
  const hangs = new PageHangs((hang) => told.push(hang), () => clock.now);
  return { clock, told, hangs };
}

// Moves clock on to time, in steps, as the mock runs a timer that's set during a tick only in the
// next one.
function passUntil(t: TestContext, clock: { now: number }, time: number) {
  while (clock.now < time) {
    clock.now += 100;
    t.mock.timers.tick(100);
  }
}

function click(id: number, at: number, ms: number) {
  return { id, at, kind: 'click', ms };
}

function key(id: number, at: number, ms: number) {
  return { id, at, kind: 'key', ms };
}

// A frame whose time all went on one task, which the browser counts as blocking but for its first
// 50ms, or one that kept input waiting for less (blocking).
function frame(at: number, ms: number, blocking = ms - 50) {
  return { at, ms, blocking, drawing: 0, scripts: [] };
}

test('a slow click and the long frame it waited for are one hang, whichever the browser reports first', (t) => {
  // Given
  const { clock, told, hangs } = pageHangs(t);
  const [clicked, waitedFor] = [click(1, 1_000, 900), frame(1_010, 870)];
  passUntil(t, clock, 1_900);

  // When
  hangs.addFrame(waitedFor);
  passUntil(t, clock, 2_000);
  hangs.addInteraction(clicked);
  passUntil(t, clock, 5_000);

  // Then
  assert.deepEqual(told, [{ at: 1_000, ms: 900, interaction: clicked, frames: [waitedFor], others: 0 }]);
});

test('a click that took less than 200 ms is no hang, nor is the frame it waited for', (t) => {
  // Given
  const { clock, told, hangs } = pageHangs(t);
  passUntil(t, clock, 1_200);

  // When
  hangs.addInteraction(click(1, 1_000, 192));
  hangs.addFrame(frame(1_010, 180));
  passUntil(t, clock, 5_000);

  // Then
  assert.deepEqual(told, []);
});

test('a click takes as long as the slowest of its events', (t) => {
  // Given
  const { clock, told, hangs } = pageHangs(t);
  passUntil(t, clock, 1_800);

  // When
  hangs.addInteraction(click(1, 1_000, 400));
  hangs.addInteraction(click(1, 1_080, 640));
  hangs.addInteraction(click(1, 1_090, 320));
  passUntil(t, clock, 5_000);

  // Then
  assert.deepEqual(told.map(({ at, ms }) => ({ at, ms })), [{ at: 1_080, ms: 640 }]);
});

test('keys typed during a hang are counted with it', (t) => {
  // Given
  const { clock, told, hangs } = pageHangs(t);
  passUntil(t, clock, 1_900);

  // When
  hangs.addFrame(frame(1_010, 870));
  hangs.addInteraction(click(1, 1_000, 900));
  hangs.addInteraction(key(2, 1_200, 704));
  hangs.addInteraction(key(3, 1_500, 400));
  passUntil(t, clock, 5_000);

  // Then
  assert.deepEqual(told.map(({ interaction, others }) => ({ id: interaction?.id, others })), [{ id: 1, others: 2 }]);
});

test('a second click that also waited for a frame of its own is a hang of its own', (t) => {
  // Given
  const { clock, told, hangs } = pageHangs(t);
  const [first, second] = [frame(1_010, 870), frame(1_885, 300)];
  passUntil(t, clock, 2_200);

  // When
  hangs.addFrame(first);
  hangs.addInteraction(click(1, 1_000, 880));
  hangs.addFrame(second);
  hangs.addInteraction(click(2, 1_500, 688));
  passUntil(t, clock, 5_000);

  // Then
  assert.deepEqual(told.map(({ interaction, frames }) => ({ id: interaction?.id, frames })), [
    { id: 1, frames: [first] },
    { id: 2, frames: [first, second] },
  ]);
});

test('a frame that no click waited for is a hang when it would have kept one waiting for 200 ms', (t) => {
  // Given
  const { clock, told, hangs } = pageHangs(t);
  const busy = frame(1_000, 200);
  const longOnly = frame(3_000, 900, 20);
  passUntil(t, clock, 3_900);

  // When
  hangs.addFrame(busy);
  hangs.addFrame(longOnly);
  passUntil(t, clock, 6_000);

  // Then
  assert.deepEqual(told, [{ at: 1_000, ms: 200, frames: [busy], others: 0 }]);
});

test('a hang of half a minute, which the browser reports in parts, is one hang', (t) => {
  // Given
  const { clock, told, hangs } = pageHangs(t);
  const [held, clicked] = [frame(1_000, 32_000), click(1, 2_000, 31_008)];
  clock.now = 33_000;

  // When
  hangs.addFrame(held);
  passUntil(t, clock, 33_100);
  hangs.addInteraction(click(1, 2_000, 31_000));
  hangs.addInteraction(clicked);
  passUntil(t, clock, 36_000);

  // Then
  assert.deepEqual(told, [{ at: 2_000, ms: 31_008, interaction: clicked, frames: [held], others: 0 }]);
});

test('a timer that comes due during a long frame waits for the browser to report what came before it', (t) => {
  // Given
  const { clock, told, hangs } = pageHangs(t);
  passUntil(t, clock, 1_400);
  hangs.addFrame(frame(1_000, 400));

  // When
  clock.now = 4_000;
  t.mock.timers.tick(1_000);
  hangs.addInteraction(click(1, 1_000, 408));
  hangs.addFrame(frame(1_420, 2_580));
  passUntil(t, clock, 7_000);

  // Then
  assert.deepEqual(told.map(({ at, interaction, frames }) => ({ at, id: interaction?.id, frames: frames.length })), [
    { at: 1_000, id: 1, frames: 1 },
    { at: 1_420, id: undefined, frames: 1 },
  ]);
});

test('while long frames keep coming, it tells of each once that has been over for a second', (t) => {
  // Given
  const { clock, told, hangs } = pageHangs(t);

  // When
  for (let second = 0; second < 12; second += 1) {
    passUntil(t, clock, second * 1_000 + 500);
    hangs.addFrame(frame(second * 1_000, 500));
  }

  // Then
  assert.deepEqual(told.map(({ at }) => at), [0, 1_000, 2_000, 3_000, 4_000, 5_000, 6_000, 7_000, 8_000, 9_000]);
});

test('a hang that goes on is not told of in parts', (t) => {
  // Given
  const { clock, told, hangs } = pageHangs(t);
  const [first, second] = [frame(1_000, 1_000), frame(2_001, 2_000)];
  const clicked = click(1, 1_500, 2_504);

  // When
  passUntil(t, clock, 2_000);
  hangs.addFrame(first);
  hangs.addInteraction(click(1, 1_500, 504));
  passUntil(t, clock, 4_000);
  hangs.addFrame(second);
  hangs.addInteraction(clicked);
  passUntil(t, clock, 7_000);

  // Then
  assert.deepEqual(told.map(({ at, ms, frames }) => ({ at, ms, frames })), [{ at: 1_500, ms: 2_504, frames: [first, second] }]);
});
