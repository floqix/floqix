// Tests for what a call of Claude's would make of a file (fileVersions.main.ts, with the classes in
// its folder). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FileVersions } from './fileVersions.main.ts';

// What the file would hold after Claude's edit, the only one or one of several.
function after(text: string, ...edits: { old_string: string; new_string: string; replace_all?: boolean }[]) {
  return FileVersions.of(edits.length === 1 ? { file_path: 'notes.md', ...edits[0] } : { file_path: 'notes.md', edits }, text)?.after;
}

// A notebook's file, with a cell that has an ID and lines, and one that has neither.
const NOTEBOOK = JSON.stringify({
  cells: [
    { cell_type: 'code', id: 'load', source: ['import csv\n', 'rows = read()'] },
    { cell_type: 'markdown', source: '# Rows' },
  ],
});

test('Write replaces the whole text, and what ends each line makes no difference', () => {
  // Given
  const input = { file_path: 'notes.md', content: 'one\ntwo\n' };

  // When
  const versions = FileVersions.of(input, 'one\r\n2\r\n');

  // Then
  assert.deepEqual(versions, { before: 'one\n2\n', after: 'one\ntwo\n' });
});

test('an edit is made in the first place that has the text, and with replace_all in every one', () => {
  // Given
  const text = 'web, api and web';
  const edit = { old_string: 'web', new_string: 'apps/web' };

  // When
  const edited = [after(text, edit), after(text, { ...edit, replace_all: true })];

  // Then
  assert.deepEqual(edited, ['apps/web, api and web', 'apps/web, api and apps/web']);
});

test('what an edit puts in is taken as it is written, dollar signs and all', () => {
  // Given
  const edit = { old_string: 'price', new_string: "$& and $'" };

  // When
  const edited = after('the price is', edit);

  // Then
  assert.equal(edited, "the $& and $' is");
});

test('each edit is made to what the one before it left', () => {
  // Given
  const edits = [
    { old_string: 'one', new_string: 'two' },
    { old_string: 'two', new_string: 'three' },
  ];

  // When
  const edited = after('one', ...edits);

  // Then
  assert.equal(edited, 'three');
});

test('deleting a whole line takes its line break too', () => {
  // Given
  const edit = { old_string: '- slugs', new_string: '' };

  // When
  const edited = after('- beds\n- slugs\n- trees\n', edit);

  // Then
  assert.equal(edited, '- beds\n- trees\n');
});

test('an edit with nothing to replace is the whole text of an empty file, and no edit of another', () => {
  // Given
  const edit = { old_string: '', new_string: 'one\n' };

  // When
  const edited = [after('', edit), after('two\n', edit)];

  // Then
  assert.deepEqual(edited, ['one\n', undefined]);
});

test("an edit of text the file doesn't hold can't be made", () => {
  // Given
  const edit = { old_string: 'gone', new_string: 'here' };

  // When
  const versions = FileVersions.of({ file_path: 'notes.md', ...edit }, 'one\n');

  // Then
  assert.equal(versions, undefined);
});

test("straight quotes find the file's curly ones, and what comes in their place gets curly ones", () => {
  // Given
  const edit = { old_string: `It's "ready"`, new_string: `It's "done", isn't it ('yes')` };

  // When
  const edited = after('It’s “ready” now.', edit);

  // Then
  assert.equal(edited, 'It’s “done”, isn’t it (‘yes’) now.');
});

test('only the kind of quote that is curly in the file is curled', () => {
  // Given
  const edit = { old_string: `the week's "plan"`, new_string: `this week's "plan"` };

  // When
  const edited = after('the week’s "plan"', edit);

  // Then
  assert.equal(edited, 'this week’s "plan"');
});

test("a notebook's cell is found by its ID, or by where it is when it has none", () => {
  // Given
  const calls = [
    { notebook_path: 'rows.ipynb', cell_id: 'load', new_source: 'import json' },
    { notebook_path: 'rows.ipynb', cell_id: 'cell-1', new_source: '# All rows' },
  ];

  // When
  const versions = calls.map((input) => FileVersions.of(input, NOTEBOOK));

  // Then
  const expected = [
    { before: 'import csv\nrows = read()', after: 'import json' },
    { before: '# Rows', after: '# All rows' },
  ];
  assert.deepEqual(versions, expected);
});

test('a new cell has nothing before, and a deleted one nothing after', () => {
  // Given
  const calls = [
    { notebook_path: 'rows.ipynb', cell_id: 'load', new_source: 'print(rows)', edit_mode: 'insert' },
    { notebook_path: 'rows.ipynb', cell_id: 'cell-1', new_source: '', edit_mode: 'delete' },
  ];

  // When
  const versions = calls.map((input) => FileVersions.of(input, NOTEBOOK));

  // Then
  assert.deepEqual(versions, [{ before: '', after: 'print(rows)' }, { before: '# Rows', after: '' }]);
});

test("a cell that isn't in the notebook, and a file that isn't one, have no versions", () => {
  // Given
  const input = { notebook_path: 'rows.ipynb', cell_id: 'gone', new_source: '' };

  // When
  const versions = [NOTEBOOK, 'not a notebook', '{"cells":[1]}'].map((text) => FileVersions.of(input, text));

  // Then
  assert.deepEqual(versions, [undefined, undefined, undefined]);
});
