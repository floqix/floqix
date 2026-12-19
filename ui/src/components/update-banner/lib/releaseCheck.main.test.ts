// Tests for whether a release on GitHub is a newer version of the app, and what it says
// changed (releaseCheck.main.ts). npm test runs them.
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

test('a higher number in any place is newer, compared as numbers', () => {
  assert.equal(ReleaseCheck.isNewer('v1.2.0', '1.1.0'), true);
  assert.equal(ReleaseCheck.isNewer('v2.0.0', '1.9.9'), true);
  assert.equal(ReleaseCheck.isNewer('v1.1.1', '1.1.0'), true);
  assert.equal(ReleaseCheck.isNewer('v1.10.0', '1.9.0'), true);
});

test('the same version, or an older one, is not newer', () => {
  assert.equal(ReleaseCheck.isNewer('v1.1.0', '1.1.0'), false);
  assert.equal(ReleaseCheck.isNewer('1.1.0', 'v1.1.0'), false);
  assert.equal(ReleaseCheck.isNewer('v1.0.9', '1.1.0'), false);
  assert.equal(ReleaseCheck.isNewer('v0.9.0', '1.0.0'), false);
});

test('a tag without three numbers is never newer', () => {
  assert.equal(ReleaseCheck.isNewer('nightly', '1.1.0'), false);
  assert.equal(ReleaseCheck.isNewer('v1.2', '1.1.0'), false);
});

test("the changes are the notes' list lines, without who made them, or the new contributors", () => {
  assert.deepEqual(ReleaseCheck.changes(NOTES), [
    'Send the whole queue at once when you stop Claude',
    "Give each chat's claude the skills installed in its session",
  ]);
});

test('notes written by hand keep their list lines as they are', () => {
  assert.deepEqual(ReleaseCheck.changes('Fixes:\n- The sidebar keeps its width\n- Pasted pictures show at once\n\nThanks!'), [
    'The sidebar keeps its width',
    'Pasted pictures show at once',
  ]);
  assert.deepEqual(ReleaseCheck.changes(''), []);
});

test('a newer release is the update, with its version, page, date and changes', () => {
  assert.deepEqual(ReleaseCheck.newer(RELEASE, '1.1.0'), {
    version: '1.2.0',
    running: '1.1.0',
    changes: ['Send the whole queue at once when you stop Claude', "Give each chat's claude the skills installed in its session"],
    url: 'https://github.com/floqix/floqix/releases/tag/v1.2.0',
    publishedAt: '2026-12-18T10:00:00Z',
  });
});

test('a release that is the version running, or older, is no update', () => {
  assert.equal(ReleaseCheck.newer(RELEASE, '1.2.0'), null);
  assert.equal(ReleaseCheck.newer(RELEASE, '1.3.0'), null);
});

test('a draft, a pre-release, or something that is no release is no update', () => {
  assert.equal(ReleaseCheck.newer({ ...RELEASE, draft: true }, '1.1.0'), null);
  assert.equal(ReleaseCheck.newer({ ...RELEASE, prerelease: true }, '1.1.0'), null);
  assert.equal(ReleaseCheck.newer({ ...RELEASE, html_url: 'https://example.com/release' }, '1.1.0'), null);
  assert.equal(ReleaseCheck.newer({ message: 'Not Found' }, '1.1.0'), null);
  assert.equal(ReleaseCheck.newer(null, '1.1.0'), null);
  assert.equal(ReleaseCheck.newer('v1.2.0', '1.1.0'), null);
});

test('a release without notes or a date still is one', () => {
  assert.deepEqual(ReleaseCheck.newer({ ...RELEASE, body: null, published_at: null }, '1.1.0'), {
    version: '1.2.0',
    running: '1.1.0',
    changes: [],
    url: 'https://github.com/floqix/floqix/releases/tag/v1.2.0',
    publishedAt: '',
  });
});
