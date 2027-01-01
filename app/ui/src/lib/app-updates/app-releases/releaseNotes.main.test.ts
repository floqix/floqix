// Tests for what a release's notes on GitHub say changed (releaseNotes.main.ts). npm test runs
// them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ReleaseNotes } from './releaseNotes.main.ts';

// GitHub's own notes for a release, as the release workflow has it write them.
const NOTES = [
  "## What's Changed",
  '* Send the whole queue at once when you stop Claude by @someone in https://github.com/floqix/floqix/pull/12',
  "* Give each chat's claude the skills installed in its session by @some-one in https://github.com/floqix/floqix/pull/13",
  '',
  '## New Contributors',
  '* @newcomer made their first contribution in https://github.com/floqix/floqix/pull/13',
  '',
  '',
  '**Full Changelog**: https://github.com/floqix/floqix/compare/v1.1.0...v1.2.0',
].join('\r\n');

test("the changes are the notes' list lines, without who made them, or the new contributors", () => {
  // Given
  const notes = NOTES;

  // When
  const changes = ReleaseNotes.changes(notes);

  // Then
  const expected = ['Send the whole queue at once when you stop Claude', "Give each chat's claude the skills installed in its session"];
  assert.deepEqual(changes, expected);
});

test("what's under the hood isn't in the changes, as whoever uses the app wouldn't notice it", () => {
  // Given
  const notes = [
    "## What's Changed",
    '### New',
    "* Open a page of a host's own from the Hosts page by @someone in https://github.com/floqix/floqix/pull/12",
    '### Under the hood',
    '* Sweep unions out of the project components by @someone in https://github.com/floqix/floqix/pull/13',
    '### Other changes',
    '* Bump motion from 14.14.0 to 15.0.3 in /app/ui by @dependabot[bot] in https://github.com/floqix/floqix/pull/14',
  ].join('\n');

  // When
  const changes = ReleaseNotes.changes(notes);

  // Then
  assert.deepEqual(changes, ["Open a page of a host's own from the Hosts page", 'Bump motion from 14.14.0 to 15.0.3 in /app/ui']);
});

test('notes written by hand keep their list lines as they are', () => {
  // Given
  const notes = 'Fixes:\n- The sidebar keeps its width\n- Pasted images show at once\n\nThanks!';

  // When
  const changes = ReleaseNotes.changes(notes);

  // Then
  assert.deepEqual(changes, ['The sidebar keeps its width', 'Pasted images show at once']);
});

test('empty notes list no changes', () => {
  // Given
  const notes = '';

  // When
  const changes = ReleaseNotes.changes(notes);

  // Then
  assert.deepEqual(changes, []);
});
