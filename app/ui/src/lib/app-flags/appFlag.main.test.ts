// Tests for a flag that the app is started with (appFlag.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AppFlag } from './appFlag.main.ts';

test('a flag is given with a value or without one, and not by another whose name starts with its own', () => {
  // Given
  const flag = (...args: string[]) => new AppFlag('mock-hosts', ['electron', '.', ...args]);

  // When
  const given = [flag('--mock-hosts'), flag('--mock-hosts=C:\\events'), flag(), flag('--mock-hosts-version=1.6.3'), flag('mock-hosts')].map((each) => each.isGiven());

  // Then
  assert.deepEqual(given, [true, true, false, false, false]);
});

test("a flag's value is all that comes after its =, and empty when it has none or isn't given", () => {
  // Given
  const flag = (...args: string[]) => new AppFlag('dev-server', ['electron', '.', ...args]);

  // When
  const values = [flag('--dev-server=http://localhost:5173/?review=A=B'), flag('--dev-server='), flag('--dev-server'), flag()].map((each) => each.value());

  // Then
  assert.deepEqual(values, ['http://localhost:5173/?review=A=B', '', '', '']);
});

test('a flag given more than once has the last value', () => {
  // Given
  const flag = new AppFlag('app-version', ['electron', '.', '--app-version=1.3.0', '--app-version=1.4.0']);

  // When
  const value = flag.value();

  // Then
  assert.equal(value, '1.4.0');
});
