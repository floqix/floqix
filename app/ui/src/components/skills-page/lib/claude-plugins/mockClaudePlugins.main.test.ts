// Tests for the mock claude's plugins (mockClaudePlugins.main.ts), and through it what
// ClaudePlugins does alike for the real claude, as they're enabled, disabled and
// uninstalled.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DelayedClaudePlugins } from './delayedClaudePlugins.main.ts';
import { MockClaudePlugins } from './mockClaudePlugins.main.ts';

// The mock's plugin with the ID id, as the page lists it.
async function listed(mock: MockClaudePlugins, id: string) {
  const plugin = (await mock.check()).plugins?.find((each) => each.id === id);
  if (!plugin) throw new Error(`The mock has no plugin with the ID ${id}.`);
  return plugin;
}

test('a plugin disabled is listed as disabled', async () => {
  // Given
  const mock = new MockClaudePlugins();

  // When
  await mock.setEnabled(await listed(mock, 'code-review@claude-plugins-official'), false);

  // Then
  assert.equal((await listed(mock, 'code-review@claude-plugins-official')).enabled, false);
});

test("a plugin that couldn't be loaded no longer says why once it's disabled", async () => {
  // Given
  const mock = new MockClaudePlugins();
  const failed = await listed(mock, 'changelog@acme-tools');

  // When
  await mock.setEnabled(failed, false);

  // Then
  const { loadErrors, ...rest } = failed;
  assert.deepEqual([loadErrors, await listed(mock, 'changelog@acme-tools')], [['Hook load failed: JSON Parse error: Unexpected EOF'], { ...rest, enabled: false }]);
});

test('a plugin uninstalled is gone from the list', async () => {
  // Given
  const mock = new MockClaudePlugins();

  // When
  await mock.uninstall(await listed(mock, 'github@claude-plugins-official'));

  // Then
  const ids = (await mock.check()).plugins?.map((plugin) => plugin.id);
  assert.deepEqual(ids, ['changelog@acme-tools', 'code-review@claude-plugins-official', 'release-notes@acme-tools', 'cc-plugin-verbs@builtin', 'cc-plugin-you-should-know@builtin']);
});

test("a plugin disabled while Claude Code is still answering is disabled in the answer to who asks after that", async () => {
  // Given
  const delayed = new DelayedClaudePlugins();
  const plugin = await listed(new MockClaudePlugins(), 'code-review@claude-plugins-official');
  const before = delayed.check();
  await delayed.asked();
  await delayed.setEnabled(plugin, false);

  // When
  const after = delayed.check();
  delayed.answer();

  // Then
  const enabled = (await Promise.all([before, after])).map(({ plugins }) => plugins?.find(({ id }) => id === plugin.id)?.enabled);
  assert.deepEqual(enabled, [true, false]);
});

test("Claude Code is asked only once more, however many ask while it's still answering", async () => {
  // Given
  const delayed = new DelayedClaudePlugins();
  const first = delayed.check();
  await delayed.asked();

  // When
  const others = [delayed.check(), delayed.check(), delayed.check()];
  delayed.answer();

  // Then
  await Promise.all([first, ...others]);
  assert.equal(delayed.timesAsked, 2);
});

test("a plugin built into Claude Code isn't uninstalled", async () => {
  // Given
  const mock = new MockClaudePlugins();

  // When
  const change = await mock.uninstall(await listed(mock, 'cc-plugin-verbs@builtin'));

  // Then
  assert.deepEqual(change, { problem: "It's built into Claude Code, so it can't be uninstalled. Disable it instead." });
});

test("a plugin your organization manages isn't disabled", async () => {
  // Given
  const mock = new MockClaudePlugins();

  // When
  const change = await mock.setEnabled(await listed(mock, 'release-notes@acme-tools'), false);

  // Then
  assert.deepEqual(change, { problem: "Your organization manages it, so it can't be changed here." });
});
