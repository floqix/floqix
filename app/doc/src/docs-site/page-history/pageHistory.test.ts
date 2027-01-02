// These run git on a repository in a temporary folder.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { test } from 'node:test';
import type { TestContext } from 'node:test';
import { pathToFileURL } from 'node:url';
import { TempFolder } from '../../test-helpers/tempFolder.ts';
import { PageHistory } from './pageHistory.ts';

function git(folder: string, day: string, ...args: string[]) {
  const settings = ['user.name=Test', 'user.email=test@example.com', 'commit.gpgSign=false'].flatMap((setting) => ['-c', setting]);
  const date = `${day}T12:00:00Z`;
  execFileSync('git', [...settings, ...args], { cwd: folder, stdio: 'pipe', env: { ...process.env, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date } });
}

// A repository where tasks.md was committed on 1 December and its picture on 5 December, which v1.9.0
// and v1.10.0 both have, and hosts.md on 20 December, which no version has.
function repository(t: TestContext) {
  const folder = new TempFolder(t);
  const commit = (file: string, day: string) => {
    folder.write(file, file);
    git(folder.path, day, 'add', file);
    git(folder.path, day, 'commit', '--quiet', '--message', `Add ${file}`);
  };
  git(folder.path, '2026-12-01', 'init', '--quiet', '--initial-branch=main');
  commit('tasks.md', '2026-12-01');
  commit('tasks.webp', '2026-12-05');
  git(folder.path, '2026-12-06', 'tag', 'v1.10.0');
  git(folder.path, '2026-12-06', 'tag', 'v1.9.0');
  commit('hosts.md', '2026-12-20');
  return folder.path;
}

test('has the day that the page or one of its pictures last changed, and the first version with that', (t) => {
  // Given
  const folder = repository(t);

  // When
  const { changedOn, version } = new PageHistory(folder, ['tasks.md', 'tasks.webp']);

  // Then
  assert.deepEqual({ changedOn, version }, { changedOn: '2026-12-05', version: 'v1.9.0' });
});

test('has no version while the change is in none', (t) => {
  // Given
  const folder = repository(t);

  // When
  const { changedOn, version } = new PageHistory(folder, ['hosts.md']);

  // Then
  assert.deepEqual({ changedOn, version }, { changedOn: '2026-12-20', version: undefined });
});

test("has today for a page that isn't committed yet", (t) => {
  // Given
  const folder = repository(t);

  // When
  const { changedOn } = new PageHistory(folder, ['install.md']);

  // Then
  assert.equal(changedOn, new Date().toISOString().slice(0, 10));
});

test('fails without the whole history, which would date every page alike', (t) => {
  // Given
  const clone = join(new TempFolder(t).path, 'clone');
  execFileSync('git', ['clone', '--quiet', '--depth', '1', pathToFileURL(repository(t)).href, clone], { stdio: 'pipe' });

  // When
  const read = () => new PageHistory(clone, ['tasks.md']);

  // Then
  assert.throws(read, /The repository's whole history isn't here/);
});
