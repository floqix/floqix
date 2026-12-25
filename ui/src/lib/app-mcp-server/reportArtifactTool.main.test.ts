// Tests for the tool Claude calls to report a commit it made, a pull request it opened or
// a page it made for you to look at (reportArtifactTool.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Artifact } from '../bridge.ts';
import { ReportArtifactTool } from './reportArtifactTool.main.ts';

// What the tool answers a call with args, as Claude wrote them, with the artifacts it
// handed on.
function report(args: unknown) {
  const reported: Artifact[] = [];
  const answer = new ReportArtifactTool((artifact) => reported.push(artifact)).call(args);
  return { answer, reported };
}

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

test('it requires only the kind, as which other field it needs depends on that', () => {
  // Given
  const tool = new ReportArtifactTool(() => {});

  // When
  const { required } = tool.definition.inputSchema;

  // Then
  assert.deepEqual(required, ['kind']);
});

test('a commit Claude reports is handed on, its hash in lower case and its title on one line', () => {
  // When
  const { reported } = report({
    kind: 'commit',
    sha: ' 3F2A9C1 ',
    title: 'Send people back where they were after signing in\n\nThe redirect lost the page.',
    branch: 'fix-sign-in-redirect',
    url: 'https://example.com/not-for-a-commit',
  });

  // Then
  const expected = [{ kind: 'commit', sha: '3f2a9c1', title: 'Send people back where they were after signing in', branch: 'fix-sign-in-redirect' }];
  assert.deepEqual(reported, expected);
});

test('Claude is told that what it reported is listed in the side panel', () => {
  // When
  const { answer } = report({ kind: 'commit', sha: '3f2a9c1' });

  // Then
  assert.deepEqual(answer, { text: 'Done: it is listed in the side panel beside the chat.' });
});

test('a pull request Claude reports is handed on, with its number read from its URL', () => {
  // When
  const { reported } = report({
    kind: 'pull_request',
    url: 'https://github.com/owner/repo/pull/128',
    title: 'Send people back where they were after signing in',
    branch: 'fix-sign-in-redirect',
    base: 'main',
    draft: false,
  });

  // Then
  const expected = [
    {
      kind: 'pull_request',
      url: 'https://github.com/owner/repo/pull/128',
      number: 128,
      title: 'Send people back where they were after signing in',
      branch: 'fix-sign-in-redirect',
      base: 'main',
      draft: false,
    },
  ];
  assert.deepEqual(reported, expected);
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
    const [artifact] = report({ kind: 'pull_request', url }).reported;
    return artifact?.kind === 'pull_request' ? artifact.number : 'not a pull request';
  });

  // Then
  assert.deepEqual(numbers, [7, 12, 31, undefined]);
});

test('a long title is truncated with an ellipsis, an emoji counting as one character', () => {
  // When
  const [artifact] = report({ kind: 'commit', sha: 'abcdef0', title: `${'🙂'.repeat(299)}xy` }).reported;

  // Then
  assert.equal(artifact?.title, `${'🙂'.repeat(299)}…`);
});

test("a folder is kept when it's an absolute path, as Linux, macOS or Windows writes one", () => {
  // Given
  const folders = ['/workspace/project', 'C:\\Users\\me\\project', '\\\\server\\share\\project'];

  // When
  const kept = folders.map((folder) => {
    const [artifact] = report({ kind: 'commit', sha: 'abcdef0', folder }).reported;
    return artifact?.kind === 'commit' ? artifact.folder : undefined;
  });

  // Then
  assert.deepEqual(kept, folders);
});

test('a preview Claude reports is handed on, with its file and its title on one line, and nothing that goes with other kinds', () => {
  // When
  const { reported } = report({
    kind: 'preview',
    file: ' /home/me/project/mockups/pricing.html ',
    title: 'Pricing page, three layouts\n\nCards, a table and one plan.',
    sha: '3f2a9c1',
    branch: 'pricing',
    folder: '/home/me/project',
  });

  // Then
  const expected = [{ kind: 'preview', file: '/home/me/project/mockups/pricing.html', title: 'Pricing page, three layouts' }];
  assert.deepEqual(reported, expected);
});

test("a preview's file is kept when it's an absolute path to a page, as Linux, macOS or Windows writes one, ending in .html or .htm in any case", () => {
  // Given
  const files = ['/workspace/project/mockup.html', 'C:\\Users\\me\\project\\mockup.HTM', '\\\\server\\share\\project\\mockup.Html'];

  // When
  const kept = files.map((file) => {
    const [artifact] = report({ kind: 'preview', file }).reported;
    return artifact?.kind === 'preview' ? artifact.file : undefined;
  });

  // Then
  assert.deepEqual(kept, files);
});

test("what's wrong with a report is what Claude is told, to fix it", () => {
  // When
  const told = WRONG.map(([args]) => report(args).answer.text);

  // Then
  assert.deepEqual(
    told,
    WRONG.map(([, message]) => message),
  );
});

test('a report that is wrong is an error, and nothing is handed on', () => {
  // When
  const outcomes = WRONG.map(([args]) => {
    const { answer, reported } = report(args);
    return { isError: answer.isError, handedOn: reported.length };
  });

  // Then
  assert.deepEqual(
    outcomes,
    WRONG.map(() => ({ isError: true, handedOn: 0 })),
  );
});
