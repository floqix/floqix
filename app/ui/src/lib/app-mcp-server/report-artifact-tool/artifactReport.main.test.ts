// Tests for how a report Claude makes of an artifact is checked and read
// (artifactReport.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ArtifactKinds } from '../../artifactKinds.ts';
import { ArtifactReport } from './artifactReport.main.ts';

// What Claude is told of a preview without a page's file as an absolute path.
const NO_FILE =
  "A preview needs its file: the page's HTML file, ending in .html or .htm, as an absolute path, such as /home/me/project/.artifacts/pricing-page-three-layouts.html.";

// The reports Claude could get wrong, each with what it's told back.
const WRONG = [
  [{ sha: 'abcdef0' }, "kind must be 'commit', 'pull_request' or 'preview'."],
  [{ kind: 'file', sha: 'abcdef0' }, "kind must be 'commit', 'pull_request' or 'preview'."],
  ['commit abcdef0', 'Report what you made as an object, with its kind.'],
  [{ kind: 'commit', title: 'Fix it' }, 'A commit needs its sha: its hash, as git printed it, in full or abbreviated to 7 characters or more, such as 3f2a9c1.'],
  [{ kind: 'commit', sha: 'abc12' }, 'A commit needs its sha: its hash, as git printed it, in full or abbreviated to 7 characters or more, such as 3f2a9c1.'],
  [{ kind: 'commit', sha: 'HEAD~1' }, 'A commit needs its sha: its hash, as git printed it, in full or abbreviated to 7 characters or more, such as 3f2a9c1.'],
  [{ kind: 'pull_request', title: 'Fix it' }, 'A pull request needs its url, as gh printed it, such as https://github.com/owner/repo/pull/42.'],
  [{ kind: 'pull_request', url: 'file:///etc/passwd' }, 'A pull request needs its url, as gh printed it, such as https://github.com/owner/repo/pull/42.'],
  [{ kind: 'pull_request', url: '128' }, 'A pull request needs its url, as gh printed it, such as https://github.com/owner/repo/pull/42.'],
  [{ kind: 'commit', sha: 'abcdef0', folder: 'project' }, "folder must be the repository's folder as an absolute path, such as /home/me/project."],
  [{ kind: 'preview', title: 'Pricing page' }, NO_FILE],
  [{ kind: 'preview', file: 'mockups/pricing.html' }, NO_FILE],
  [{ kind: 'preview', file: '/home/me/project/mockups/pricing.md' }, NO_FILE],
  [{ kind: 'preview', file: '/home/me/project/mock\u0007ups/pricing.html' }, NO_FILE],
] as const;

test('a commit is read with its hash in lower case and its title on one line', () => {
  // Given
  const input = {
    kind: 'commit',
    sha: ' 3F2A9C1 ',
    title: 'Send people back where they were after signing in\n\nThe redirect lost the page.',
    branch: 'fix-sign-in-redirect',
    url: 'https://example.com/not-for-a-commit',
  };

  // When
  const artifact = ArtifactReport.read(input);

  // Then
  const expected = { kind: 'commit', sha: '3f2a9c1', title: 'Send people back where they were after signing in', branch: 'fix-sign-in-redirect' };
  assert.deepEqual(artifact, expected);
});

test('a pull request is read with its number read from its URL', () => {
  // Given
  const input = {
    kind: 'pull_request',
    url: 'https://github.com/owner/repo/pull/128',
    title: 'Send people back where they were after signing in',
    branch: 'fix-sign-in-redirect',
    base: 'main',
    draft: false,
  };

  // When
  const artifact = ArtifactReport.read(input);

  // Then
  const expected = {
    kind: 'pull_request',
    url: 'https://github.com/owner/repo/pull/128',
    number: 128,
    title: 'Send people back where they were after signing in',
    branch: 'fix-sign-in-redirect',
    base: 'main',
    draft: false,
  };
  assert.deepEqual(artifact, expected);
});

test("a pull request's number is read from GitLab's, Bitbucket's and Azure DevOps' addresses, and from none that has none", () => {
  // Given
  const urls = [
    'https://gitlab.com/group/project/-/merge_requests/7',
    'https://bitbucket.org/team/repo/pull-requests/12/overview',
    'https://dev.azure.com/org/project/_git/repo/pullrequest/31',
    'https://example.com/review/abc',
  ];

  // When
  const numbers = urls.map((url) => {
    const artifact = ArtifactReport.read({ kind: 'pull_request', url });
    return typeof artifact === 'object' && ArtifactKinds.isPullRequest(artifact) ? artifact.number : 'not a pull request';
  });

  // Then
  assert.deepEqual(numbers, [7, 12, 31, undefined]);
});

test('a long title is truncated with an ellipsis, an emoji counting as one character', () => {
  // Given
  const input = { kind: 'commit', sha: 'abcdef0', title: `${'🙂'.repeat(299)}xy` };

  // When
  const artifact = ArtifactReport.read(input);

  // Then
  assert.deepEqual(artifact, { ...input, title: `${'🙂'.repeat(299)}…` });
});

test("a folder is kept when it's an absolute path, as Linux, macOS or Windows writes one", () => {
  // Given
  const folders = ['/workspace/project', 'C:\\Users\\me\\project', '\\\\server\\share\\project'];

  // When
  const kept = folders.map((folder) => {
    const artifact = ArtifactReport.read({ kind: 'commit', sha: 'abcdef0', folder });
    return typeof artifact === 'object' && ArtifactKinds.isCommit(artifact) ? artifact.folder : undefined;
  });

  // Then
  assert.deepEqual(kept, folders);
});

test('a preview is read with its file and its title on one line, and nothing that goes with other kinds', () => {
  // Given
  const input = {
    kind: 'preview',
    file: ' /home/me/project/mockups/pricing.html ',
    title: 'Pricing page, three layouts\n\nCards, a table and one plan.',
    sha: '3f2a9c1',
    branch: 'pricing',
    folder: '/home/me/project',
  };

  // When
  const artifact = ArtifactReport.read(input);

  // Then
  const expected = { kind: 'preview', file: '/home/me/project/mockups/pricing.html', title: 'Pricing page, three layouts' };
  assert.deepEqual(artifact, expected);
});

test("a preview's file is kept when it's an absolute path to a page, as Linux, macOS or Windows writes one, ending in .html or .htm in any case", () => {
  // Given
  const files = ['/workspace/project/mockup.html', 'C:\\Users\\me\\project\\mockup.HTM', '\\\\server\\share\\project\\mockup.Html'];

  // When
  const kept = files.map((file) => {
    const artifact = ArtifactReport.read({ kind: 'preview', file });
    return typeof artifact === 'object' && ArtifactKinds.isPreview(artifact) ? artifact.file : undefined;
  });

  // Then
  assert.deepEqual(kept, files);
});

test("what's wrong with a report is said in words for Claude, to fix it", () => {
  // Given
  const inputs = WRONG.map(([input]) => input);

  // When
  const read = inputs.map((input) => ArtifactReport.read(input));

  // Then
  assert.deepEqual(
    read,
    WRONG.map(([, message]) => message),
  );
});
