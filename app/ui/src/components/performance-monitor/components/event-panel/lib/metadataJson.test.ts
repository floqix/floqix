// Tests for an event's metadata as JSON (metadataJson.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MetadataJson } from './metadataJson.ts';

test("each line has the field's name apart from the rest", () => {
  // Given
  const metadata = { state: 'idle', count: 2 };

  // When
  const lines = MetadataJson.lines(metadata);

  // Then
  assert.deepEqual(lines, [
    { indent: '', name: '', rest: '{' },
    { indent: '  ', name: '"state":', rest: ' "idle",' },
    { indent: '  ', name: '"count":', rest: ' 2' },
    { indent: '', name: '', rest: '}' },
  ]);
});

test("a value that looks like a field's name stays a value", () => {
  // Given
  const metadata = { labels: ['"a": b', 'c:'] };

  // When
  const lines = MetadataJson.lines(metadata);

  // Then
  assert.deepEqual(
    lines.filter(({ name }) => name).map(({ name }) => name),
    ['"labels":'],
  );
});

test("a field's name can have a quotation mark and a colon in it", () => {
  // Given
  const metadata = { 'a": b': 1 };

  // When
  const [, line] = MetadataJson.lines(metadata);

  // Then
  assert.deepEqual(line, { indent: '  ', name: '"a\\": b":', rest: ' 1' });
});

test('the lines put together are the JSON you copy', () => {
  // Given
  const metadata = { process: 'floqix-1', branches: ['main', 'next'], commit: { hash: 'a1283f33', title: 'Say "hi"' } };

  // When
  const text = MetadataJson.lines(metadata)
    .map(({ indent, name, rest }) => indent + name + rest)
    .join('\n');

  // Then
  assert.equal(text, MetadataJson.text(metadata));
});
