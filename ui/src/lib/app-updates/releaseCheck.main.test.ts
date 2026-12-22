// Tests for what a release on GitHub is as the app shows it, whether it's a version of the
// app other than the one running, and what it says changed (releaseCheck.main.ts). npm
// test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ReleaseCheck } from './releaseCheck.main.ts';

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

// The latest release as GitHub's REST API gives it, with only the fields the check reads.
const RELEASE = {
  tag_name: 'v1.2.0',
  html_url: 'https://github.com/floqix/floqix/releases/tag/v1.2.0',
  published_at: '2026-12-18T10:00:00Z',
  body: NOTES,
  draft: false,
  prerelease: false,
};

test("the changes are the notes' list lines, without who made them, or the new contributors", () => {
  // Given
  const notes = NOTES;

  // When
  const changes = ReleaseCheck.changes(notes);

  // Then
  const expected = ['Send the whole queue at once when you stop Claude', "Give each chat's claude the skills installed in its session"];
  assert.deepEqual(changes, expected);
});

test('notes written by hand keep their list lines as they are', () => {
  // Given
  const notes = 'Fixes:\n- The sidebar keeps its width\n- Pasted pictures show at once\n\nThanks!';

  // When
  const changes = ReleaseCheck.changes(notes);

  // Then
  assert.deepEqual(changes, ['The sidebar keeps its width', 'Pasted pictures show at once']);
});

test('empty notes list no changes', () => {
  // Given
  const notes = '';

  // When
  const changes = ReleaseCheck.changes(notes);

  // Then
  assert.deepEqual(changes, []);
});

test('a newer release is the update, with its version, page, date and changes', () => {
  // Given
  const running = '1.1.0';

  // When
  const update = ReleaseCheck.offeredUpdate(RELEASE, running);

  // Then
  const expected = {
    version: '1.2.0',
    runningVersion: '1.1.0',
    changes: ['Send the whole queue at once when you stop Claude', "Give each chat's claude the skills installed in its session"],
    url: 'https://github.com/floqix/floqix/releases/tag/v1.2.0',
    publishedAt: '2026-12-18T10:00:00Z',
    hasUpdateFiles: false,
  };
  assert.deepEqual(update, expected);
});

test('an older release is the update too, as it is another version', () => {
  // Given
  const running = '1.3.0';

  // When
  const update = ReleaseCheck.offeredUpdate(RELEASE, running);

  // Then
  const expected = {
    version: '1.2.0',
    runningVersion: '1.3.0',
    changes: ['Send the whole queue at once when you stop Claude', "Give each chat's claude the skills installed in its session"],
    url: 'https://github.com/floqix/floqix/releases/tag/v1.2.0',
    publishedAt: '2026-12-18T10:00:00Z',
    hasUpdateFiles: false,
  };
  assert.deepEqual(update, expected);
});

test('a release that is the version running is no update', () => {
  // Given
  const running = '1.2.0';

  // When
  const update = ReleaseCheck.offeredUpdate(RELEASE, running);

  // Then
  assert.equal(update, null);
});

test('a release whose tag has not three numbers is no update', () => {
  // Given
  const releases = [
    { ...RELEASE, tag_name: 'nightly' },
    { ...RELEASE, tag_name: 'v1.2' },
  ];

  // When
  const updates = releases.map((release) => ReleaseCheck.offeredUpdate(release, '1.1.0'));

  // Then
  assert.deepEqual(updates, [null, null]);
});

test('a draft, a pre-release, or something that is no release is no update', () => {
  // Given
  const releases = [
    { ...RELEASE, draft: true },
    { ...RELEASE, prerelease: true },
    { ...RELEASE, html_url: 'https://example.com/release' },
    { message: 'Not Found' },
    null,
    'v1.2.0',
  ];

  // When
  const updates = releases.map((release) => ReleaseCheck.offeredUpdate(release, '1.1.0'));

  // Then
  assert.deepEqual(updates, [null, null, null, null, null, null]);
});

test('a release without notes or a date still is one', () => {
  // Given
  const release = { ...RELEASE, body: null, published_at: null };

  // When
  const update = ReleaseCheck.offeredUpdate(release, '1.1.0');

  // Then
  const expected = {
    version: '1.2.0',
    runningVersion: '1.1.0',
    changes: [],
    url: 'https://github.com/floqix/floqix/releases/tag/v1.2.0',
    publishedAt: '',
    hasUpdateFiles: false,
  };
  assert.deepEqual(update, expected);
});

test("a release that carries an update file, such as Windows' latest.yml, has update files", () => {
  // Given
  const release = { ...RELEASE, assets: [{ name: 'floqix-1.2.0-win-x64.exe' }, { name: 'floqix-1.2.0-win-x64.exe.blockmap' }, { name: 'latest.yml' }] };

  // When
  const read = ReleaseCheck.release(release);

  // Then
  assert.equal(read?.hasUpdateFiles, true);
});

test("a release that carries only installers, or whose files GitHub doesn't list as it should, has no update files", () => {
  // Given
  const releases = [
    { ...RELEASE, assets: [{ name: 'floqix-1.2.0-win-x64.exe' }, { name: 'floqix-1.2.0-linux-amd64.deb' }] },
    { ...RELEASE, assets: [{ name: 'notes-latest.yml' }, { name: 'latest.yml.txt' }] },
    { ...RELEASE, assets: [null, 'latest.yml', { name: 7 }] },
    { ...RELEASE, assets: 'latest.yml' },
  ];

  // When
  const read = releases.map((release) => ReleaseCheck.release(release)?.hasUpdateFiles);

  // Then
  assert.deepEqual(read, [false, false, false, false]);
});

test('a release reads as its version, without the v, what it changed, its page and its date', () => {
  // Given
  const release = RELEASE;

  // When
  const read = ReleaseCheck.release(release);

  // Then
  const expected = {
    version: '1.2.0',
    changes: ['Send the whole queue at once when you stop Claude', "Give each chat's claude the skills installed in its session"],
    url: 'https://github.com/floqix/floqix/releases/tag/v1.2.0',
    publishedAt: '2026-12-18T10:00:00Z',
    hasUpdateFiles: false,
  };
  assert.deepEqual(read, expected);
});
