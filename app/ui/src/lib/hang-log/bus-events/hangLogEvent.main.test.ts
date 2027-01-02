// Tests for what an event of the hang log keeps (hangLogEvent.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PageHangEvent } from './pageHangEvent.main.ts';

test('has its numbers to one decimal place, and nothing for what is left out', () => {
  // Given
  const event = new PageHangEvent({ kind: 'frame', ms: 955.0999999, press: undefined, frames: [{ ms: 955.04, scripts: [{ fn: 'N0', position: 209_258 }] }] });

  // When
  const metadata = event.metadata();

  // Then
  assert.deepEqual(metadata, { kind: 'frame', ms: 955.1, frames: [{ ms: 955, scripts: [{ fn: 'N0', position: 209_258 }] }] });
});
