// Tests for the files the style checks read (sourceFiles.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SourceFiles } from './sourceFiles.ts';

test('blanks a block comment, keeping its lines where they were', () => {
  // Given
  const text = 'a /* one\ntwo */ b';

  // When
  const blanked = SourceFiles.withoutComments(text, false);

  // Then
  assert.equal(blanked, `a${' '.repeat(7)}\n${' '.repeat(7)}b`);
});

test('blanks a line comment in code, but not the // in a URL', () => {
  // Given
  const text = "const site = 'https://example.com'; // the site";

  // When
  const blanked = SourceFiles.withoutComments(text, false);

  // Then
  assert.equal(blanked, `const site = 'https://example.com'; ${' '.repeat(11)}`);
});

test('keeps // in CSS, where it starts no comment', () => {
  // Given
  const text = 'background: url(//example.com/a.png);';

  // When
  const blanked = SourceFiles.withoutComments(text, true);

  // Then
  assert.equal(blanked, text);
});

test('reads the code and the CSS in src/, each by its path from app/ui/', () => {
  // Given
  const files = ['src/renderer.tsx', 'src/index.css'];

  // When
  const read = [...SourceFiles.read([])].map((file) => file.where);

  // Then
  assert.deepEqual(files.filter((file) => read.includes(file)), files);
});

test('reads none of the notes in src/', () => {
  // Given
  // src/, with a CLAUDE.md in many of its folders.

  // When
  const read = [...SourceFiles.read([])].map((file) => file.where);

  // Then
  assert.deepEqual(read.filter((file) => file.endsWith('.md')), []);
});

test('reads no file that a check ignores, by its path or by its folder’s', () => {
  // Given
  const ignored = ['components/ui/', 'index.css'];

  // When
  const read = [...SourceFiles.read(ignored)].map((file) => file.where);

  // Then
  assert.deepEqual(read.filter((file) => file.startsWith('src/components/ui/') || file === 'src/index.css'), []);
});
