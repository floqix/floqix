// Tests for what a claude has in a project without the copies there (ownCustomizations.ts). Where Claude
// Code keeps the MCP servers that the user has added was tried on claude 2.1.357.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { TempFolder } from '../test-helpers/tempFolder.ts';
import { OwnCustomizations } from './ownCustomizations.ts';

test("the user's MCP servers are there: those for every project, and those for this one alone, by the repository's root", () => {
  // Given
  const [root, claudeCode] = [fs.realpathSync.native(TempFolder.make()), TempFolder.make()];
  const project = path.join(root, 'packages', 'web');
  fs.mkdirSync(path.join(root, '.git'));
  fs.mkdirSync(project, { recursive: true });
  const named = (name: string) => ({ mcpServers: { [name]: { command: name } } });
  const projects = { [root.replaceAll('\\', '/')]: named('postgres'), '/code/other': named('redis') };
  fs.writeFileSync(path.join(claudeCode, '.claude.json'), JSON.stringify({ ...named('github'), projects }));

  // When
  const servers = new OwnCustomizations(project, { CLAUDE_CONFIG_DIR: claudeCode }).mcpServers();

  // Then
  assert.deepEqual(servers, ['github', 'postgres']);
});
