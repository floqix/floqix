// Tests for telling who follows an object that it has changed (changeNotifier.ts), but for
// what its hooks draw, which takes a page. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ChangeNotifier } from './changeNotifier.ts';

test('tells everyone who follows the object of each change', () => {
  // Given
  const notifier = new ChangeNotifier();
  const told: string[] = [];
  notifier.subscribe(() => told.push('first'));
  notifier.subscribe(() => told.push('second'));

  // When
  notifier.notify();
  notifier.notify();

  // Then
  assert.deepEqual(told, ['first', 'second', 'first', 'second']);
});

test('tells someone who no longer follows the object nothing more', () => {
  // Given
  const notifier = new ChangeNotifier();
  const told: string[] = [];
  const unsubscribe = notifier.subscribe(() => told.push('first'));
  notifier.subscribe(() => told.push('second'));

  // When
  unsubscribe();
  notifier.notify();

  // Then
  assert.deepEqual(told, ['second']);
});
