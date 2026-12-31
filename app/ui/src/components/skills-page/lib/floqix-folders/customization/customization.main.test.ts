// Tests for how a project's copy of something you've added is, by what was found of it there
// (customization.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FloqixFolder } from '../../../../../../../host/src/floqix-folder/floqixFolder.ts';
import { TempFolder } from '../../../../../../../host/src/test-helpers/tempFolder.ts';
import { McpServerCustomization } from './mcpServerCustomization.main.ts';
import { SkillCustomization } from './skillCustomization.main.ts';

// An MCP server called notes, and the hash of a copy of it.
const NOTES = { name: 'notes', config: { command: 'notes' } };
const [HASH] = FloqixFolder.hashesOf({ skills: [], plugins: [], mcpServers: [NOTES] }).values();

// What the server's state is with what was found of its copy.
async function stateWith(found?: { hash?: string; edited: boolean }) {
  const state = await new McpServerCustomization(NOTES).stateOf(found && { id: 'mcpServers/notes', writtenAt: '2026-12-01T09:41:00.000Z', ...found });
  return state.text;
}

test("a copy is synced while it's the same as yours, whatever Floqix last wrote there", async () => {
  // Given
  const found = [{ hash: HASH, edited: false }, { hash: HASH, edited: true }];

  // When
  const states = await Promise.all(found.map(stateWith));

  // Then
  assert.deepEqual(states, ['synced', 'synced']);
});

test("a copy that isn't the same as yours says which of the two has changed", async () => {
  // Given
  const found = [{ hash: 'other', edited: false }, { hash: 'other', edited: true }];

  // When
  const states = await Promise.all(found.map(stateWith));

  // Then
  assert.deepEqual(states, ['older', 'edited']);
});

test("a copy whose files can't all be read was changed in the project", async () => {
  // Given
  const found = { edited: true };

  // When
  const state = await stateWith(found);

  // Then
  assert.equal(state, 'edited');
});

test('no copy found is one missing', async () => {
  // Given
  const found = undefined;

  // When
  const state = await stateWith(found);

  // Then
  assert.equal(state, 'missing');
});

test("a skill whose folder is gone can't be compared", async () => {
  // Given
  const skill = new SkillCustomization(`${TempFolder.make()}/gone`);

  // When
  const comparing = skill.stateOf();

  // Then
  await assert.rejects(comparing);
});
