// Tests for what the page keeps of a long animation frame (frameEntry.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FrameEntry } from './frameEntry.ts';

// What the browser reports of a frame that took 300 ms, the last 40 of them on style, layout
// and paint, in which scripts ran.
function entry(scripts: object[]) {
  return { startTime: 1_000, duration: 300, blockingDuration: 250, styleAndLayoutStart: 1_260, scripts };
}

// What it reports of code that invoker called, for 240 ms, 100 of them on style and layout that
// it forced.
function script(invoker: string) {
  return {
    invoker,
    invokerType: 'event-listener',
    sourceURL: 'blob:floqix/assets/index-B3LZYgGi.js',
    sourceFunctionName: 'N0',
    sourceCharPosition: 209_258,
    duration: 240,
    forcedStyleAndLayoutDuration: 100,
  };
}

test('has what the time of a frame went on, with the code that ran and where that is in its file', () => {
  // Given
  const reported = entry([script('DIV#root.onclick')]);

  // When
  const frame = FrameEntry.read(reported);

  // Then
  const expected = {
    at: 1_000,
    ms: 300,
    blocking: 250,
    drawing: 40,
    scripts: [{ invoker: 'DIV#root.onclick', fn: 'N0', file: 'index-B3LZYgGi.js', position: 209_258, ms: 240, forcedLayout: 100 }],
  };
  assert.deepEqual(frame, expected);
});

test("leaves out an image's URL from what called the code", () => {
  // Given
  const reported = entry([
    script('IMG[src=file:///home/me/plan[1].png].onload'),
    script('IMG[src=data:image/png;base64,iVBORw0KGgo=].onload'),
  ]);

  // When
  const { scripts } = FrameEntry.read(reported);

  // Then
  assert.deepEqual(scripts.map(({ invoker }) => invoker), ['IMG.onload', 'IMG.onload']);
});
