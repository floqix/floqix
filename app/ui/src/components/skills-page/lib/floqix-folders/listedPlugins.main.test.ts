// Tests for the plugins as Claude Code last listed them (listedPlugins.main.ts), on the mock
// claude's. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MockClaudePlugins } from '../claude-plugins/mockClaudePlugins.main.ts';
import { ListedPlugins } from './listedPlugins.main.ts';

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

test('it says whether Claude Code has answered yet', async () => {
  // Given
  const plugins = new ListedPlugins(new MockClaudePlugins());

  // When
  const asking = plugins.askAgain();
  const before = plugins.hasAnswered();
  await asking;

  // Then
  assert.deepEqual([before, plugins.hasAnswered()], [false, true]);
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
  t.mock.method(claudePlugins, 'check', async () => ({ problem: "Claude Code didn't say which plugins it has in time." }));

  // When
  await plugins.askAgain();

  // Then
  assert.deepEqual(plugins.last(), before);
});
