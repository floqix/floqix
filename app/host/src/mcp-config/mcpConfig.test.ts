import assert from 'node:assert/strict';
import { test } from 'node:test';
import { McpConfig } from './mcpConfig.ts';

test('a file that starts with a byte order mark is read as any other', () => {
  // Given
  const text = '\uFEFF{"mcpServers":{"notes":{"command":"notes"}}}';

  // When
  const servers = McpConfig.parse(text).servers();

  // Then
  assert.deepEqual(servers, { notes: { command: 'notes' } });
});

test("what isn't as it should be has no servers", () => {
  // Given
  const texts = ['', 'notes', 'null', '["notes"]', '{}', '{"mcpServers":null}', '{"mcpServers":["notes"]}'];

  // When
  const servers = texts.map((text) => McpConfig.parse(text).servers());

  // Then
  assert.deepEqual(servers, texts.map(() => ({})));
});
