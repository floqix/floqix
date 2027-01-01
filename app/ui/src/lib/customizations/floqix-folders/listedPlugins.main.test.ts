// Tests for the plugins as Claude Code last listed them (listedPlugins.main.ts), on the mock
// claude's. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MockClaudePlugins } from '../claude-plugins/mockClaudePlugins.main.ts';
import { ListedPlugins } from './listedPlugins.main.ts';

// What Claude Code says when it can't list its plugins.
const NO_ANSWER = { problem: "Claude Code didn't say which plugins it has in time." };

test('a plugin that has changed in Claude Code is listed as it is now, once that has been asked again', async () => {
  // Given
  const claudePlugins = new MockClaudePlugins();
  const plugins = new ListedPlugins(claudePlugins);
  await plugins.askAgain();
  const [plugin] = plugins.last();
  await claudePlugins.setEnabled(plugin, !plugin.enabled);

  // When
  await plugins.askAgain();

  // Then
  assert.equal(plugins.last()[0].enabled, !plugin.enabled);
});

test("Claude Code's answer can be waited for while it's being asked", async () => {
  // Given
  const plugins = new ListedPlugins(new MockClaudePlugins());
  void plugins.askAgain();

  // When
  await plugins.answered();

  // Then
  assert.notEqual(plugins.last().length, 0);
});

test("Claude Code is asked by who waits for its first answer, when nobody has asked yet", async () => {
  // Given
  const plugins = new ListedPlugins(new MockClaudePlugins());

  // When
  await plugins.answeredOnce();

  // Then
  assert.notEqual(plugins.last().length, 0);
});

test("Claude Code is asked again by who waits for its first answer, when it couldn't say the last time", async (t) => {
  // Given
  const claudePlugins = new MockClaudePlugins();
  t.mock.method(claudePlugins, 'check').mock.mockImplementationOnce(async () => NO_ANSWER);
  const plugins = new ListedPlugins(claudePlugins);
  await plugins.askAgain();

  // When
  await plugins.answeredOnce();

  // Then
  assert.notEqual(plugins.last().length, 0);
});

test('who waits for the first answer of a Claude Code that can never say goes on without it', async (t) => {
  // Given
  t.mock.method(console, 'error', () => {});
  const claudePlugins = new MockClaudePlugins();
  t.mock.method(claudePlugins, 'check', () => Promise.reject(new Error('spawn EBUSY')));
  const plugins = new ListedPlugins(claudePlugins);
  void plugins.askAgain();

  // When
  await plugins.answeredOnce();

  // Then
  assert.deepEqual(plugins.last(), []);
});

test('it says whether Claude Code has said which plugins it has yet', async (t) => {
  // Given
  const claudePlugins = new MockClaudePlugins();
  t.mock.method(claudePlugins, 'check').mock.mockImplementationOnce(async () => NO_ANSWER);
  const plugins = new ListedPlugins(claudePlugins);
  const answered = [plugins.hasAnswered()];

  // When
  await plugins.askAgain();
  answered.push(plugins.hasAnswered());
  await plugins.askAgain();
  answered.push(plugins.hasAnswered());

  // Then
  assert.deepEqual(answered, [false, false, true]);
});

test("who waits for Claude Code's first answer doesn't wait for the next, while it's asked again", async (t) => {
  // Given
  const claudePlugins = new MockClaudePlugins();
  const plugins = new ListedPlugins(claudePlugins);
  await plugins.askAgain();
  // From now on, it never answers.
  t.mock.method(claudePlugins, 'check', () => Promise.withResolvers().promise);
  void plugins.askAgain();

  // When
  await plugins.answeredOnce();

  // Then
  assert.notEqual(plugins.last().length, 0);
});

test("those that Claude Code last listed stay when it can't say which it has", async (t) => {
  // Given
  const claudePlugins = new MockClaudePlugins();
  const plugins = new ListedPlugins(claudePlugins);
  await plugins.askAgain();
  const before = plugins.last();
  t.mock.method(claudePlugins, 'check', async () => NO_ANSWER);

  // When
  await plugins.askAgain();

  // Then
  assert.deepEqual(plugins.last(), before);
});
