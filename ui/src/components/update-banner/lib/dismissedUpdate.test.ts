// Tests for which versions the update banner stays closed for once you've closed it
// (dismissedUpdate.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DismissedUpdate } from './dismissedUpdate.ts';

test('a banner never closed hides no version', () => {
  assert.equal(DismissedUpdate.hides('1.2.0', null), false);
});

test('the version you closed it on, or an older one, stays hidden', () => {
  assert.equal(DismissedUpdate.hides('1.2.0', '1.2.0'), true);
  assert.equal(DismissedUpdate.hides('1.1.9', '1.2.0'), true);
  assert.equal(DismissedUpdate.hides('1.1.0', '1.2.0'), true);
  assert.equal(DismissedUpdate.hides('0.9.0', '1.0.0'), true);
});

test('a newer version shows it again, compared as numbers', () => {
  assert.equal(DismissedUpdate.hides('1.2.1', '1.2.0'), false);
  assert.equal(DismissedUpdate.hides('1.3.0', '1.2.0'), false);
  assert.equal(DismissedUpdate.hides('2.0.0', '1.9.9'), false);
  assert.equal(DismissedUpdate.hides('1.10.0', '1.9.0'), false);
});

test('a version without three numbers keeps nothing hidden', () => {
  assert.equal(DismissedUpdate.hides('1.2.0', 'nightly'), false);
  assert.equal(DismissedUpdate.hides('1.2.0', ''), false);
  assert.equal(DismissedUpdate.hides('nightly', '1.2.0'), false);
});
