// Tests for which of the app's releases on GitHub Settings lists, to go back to an
// earlier version or forward to a newer one (recentReleases.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { RecentReleases } from './recentReleases.main.ts';

// It's 20 December 2026, at noon.
const NOW = Date.parse('2026-12-20T12:00:00Z');

// A release as GitHub's REST API lists it, with only the fields the list reads: version's
// tag and page, the day it was published, and notes with one change.
function release(version: string, published: string, more: object = {}) {
  return {
    tag_name: `v${version}`,
    html_url: `https://github.com/floqix/floqix/releases/tag/v${version}`,
    published_at: `${published}T10:00:00Z`,
    body: `## What's Changed\n* Changes in ${version}`,
    draft: false,
    prerelease: false,
    ...more,
  };
}

test('the list has the latest release, then every release before it from the last two weeks, when that is more than two', () => {
  // Given
  const releases = [
    release('1.6.0', '2026-12-19'),
    release('1.5.0', '2026-12-15'),
    release('1.4.0', '2026-12-10'),
    release('1.3.0', '2026-12-07'),
    release('1.2.0', '2026-11-30'),
  ];

  // When
  const listed = RecentReleases.pick(releases, '1.6.0', NOW);

  // Then
  assert.deepEqual(listed.map((each) => each.version), ['1.6.0', '1.5.0', '1.4.0', '1.3.0']);
});

test('the list has the two releases before the latest, when fewer were published in the last two weeks', () => {
  // Given
  const releases = [
    release('1.5.0', '2026-12-18'),
    release('1.4.0', '2026-11-20'),
    release('1.3.0', '2026-11-02'),
    release('1.2.0', '2026-10-15'),
  ];

  // When
  const listed = RecentReleases.pick(releases, '1.5.0', NOW);

  // Then
  assert.deepEqual(listed.map((each) => each.version), ['1.5.0', '1.4.0', '1.3.0']);
});

test('the list goes newest first by version, whatever order GitHub gives the releases in', () => {
  // Given
  const releases = [release('1.3.0', '2026-12-15'), release('1.10.0', '2026-12-19'), release('1.9.0', '2026-12-17')];

  // When
  const listed = RecentReleases.pick(releases, '1.10.0', NOW);

  // Then
  assert.deepEqual(listed.map((each) => each.version), ['1.10.0', '1.9.0', '1.3.0']);
});

test('the list leaves out drafts, pre-releases, releases newer than the latest, and anything older than 1.2.0', () => {
  // Given
  const releases = [
    release('1.5.0', '2026-12-19', { prerelease: true }),
    release('1.4.1', '2026-12-18', { draft: true }),
    release('1.4.0', '2026-12-17'),
    release('1.3.0', '2026-12-16'),
    release('1.2.0', '2026-12-15'),
    release('1.1.0', '2026-12-14'),
    release('1.0.0', '2026-12-13'),
  ];

  // When
  const listed = RecentReleases.pick(releases, '1.3.0', NOW);

  // Then
  assert.deepEqual(listed.map((each) => each.version), ['1.3.0', '1.2.0']);
});

test('a listed release has its version, what it changed, its page and its date', () => {
  // Given
  const releases = [release('1.3.0', '2026-12-16')];

  // When
  const listed = RecentReleases.pick(releases, '1.3.0', NOW);

  // Then
  const expected = [
    {
      version: '1.3.0',
      changes: ['Changes in 1.3.0'],
      url: 'https://github.com/floqix/floqix/releases/tag/v1.3.0',
      publishedAt: '2026-12-16T10:00:00Z',
      hasUpdateFiles: false,
    },
  ];
  assert.deepEqual(listed, expected);
});

test('an answer from GitHub that is no list lists nothing', () => {
  // Given
  const answer = { message: 'Not Found' };

  // When
  const listed = RecentReleases.pick(answer, '1.3.0', NOW);

  // Then
  assert.deepEqual(listed, []);
});
