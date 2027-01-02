// Tests for the hash of what a copy holds (copyHash.ts).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { CopiedFile } from '../protocol/interfaces/CopiedFile.ts';
import { CopyHash } from './copyHash.ts';

// A file of a copy, at its path (at), with text in it.
function file(at: string, text: string, executable = false): CopiedFile {
  return { path: at, data: Buffer.from(text).toString('base64'), executable };
}

test('files have the same hash in any order, and whether or not they are programs', () => {
  // Given
  const files = [file('SKILL.md', '# Deploy'), file('run.sh', '#!/bin/sh')];

  // When
  const hashes = [files, files.toReversed(), files.map((each) => ({ ...each, executable: true }))].map(CopyHash.ofFiles);

  // Then
  assert.deepEqual(hashes, [hashes[0], hashes[0], hashes[0]]);
});

test('files that differ in a name, in what one holds, or in where one ends and the next starts have other hashes', () => {
  // Given
  const copies = [
    [file('a.md', 'one'), file('b.md', 'two')],
    [file('a.md', 'one'), file('c.md', 'two')],
    [file('a.md', 'one'), file('b.md', 'three')],
    [file('a.md', 'one')],
    [file('a.md', 'onetwo'), file('b.md', '')],
    [],
  ];

  // When
  const hashes = copies.map(CopyHash.ofFiles);

  // Then
  assert.equal(new Set(hashes).size, copies.length);
});

test("an MCP server's config has the same hash in whatever order its settings are, but not its arguments", () => {
  // Given
  const config = { command: 'notes', args: ['--db', 'a.db'], env: { HOME: '/home/me', TOKEN: 't0ken' } };
  const settingsMoved = { env: { TOKEN: 't0ken', HOME: '/home/me' }, args: ['--db', 'a.db'], command: 'notes' };
  const argumentsMoved = { ...config, args: ['a.db', '--db'] };

  // When
  const hash = CopyHash.ofConfig(config);

  // Then
  assert.deepEqual([settingsMoved, argumentsMoved].map((each) => CopyHash.ofConfig(each) === hash), [true, false]);
});
