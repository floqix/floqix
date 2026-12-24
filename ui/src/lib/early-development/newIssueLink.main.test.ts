// Tests for the link that opens a new issue on GitHub to report a problem
// (newIssueLink.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { NewIssueLink } from './newIssueLink.main.ts';

test("the link to report a problem opens the issue form with the app's version and operating system filled in", () => {
  // Given
  const version = '1.3.0';
  const system = 'win32 10.0.26300 x64';

  // When
  const link = NewIssueLink.forProblem(version, system);

  // Then
  assert.equal(link, 'https://github.com/floqix/floqix/issues/new?template=problem.yml&version=1.3.0&system=win32+10.0.26300+x64');
});
