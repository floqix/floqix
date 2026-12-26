// Tests for the check that keeps the tests of remote hosts off a machine that's in use
// (throwawayMachine.ts). They change nothing, so they run anywhere, with npm test.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ThrowawayMachine } from './throwawayMachine.ts';

const RUNNER = { GITHUB_ACTIONS: 'true', RUNNER_ENVIRONMENT: 'github-hosted' };

test("one of GitHub's own runners, with no containers but the tests' own, is thrown away after", () => {
  // Given
  const containers = () => ['test-1-host', 'test-2-host'];

  // When
  const problem = ThrowawayMachine.problem(RUNNER, containers);

  // Then
  assert.equal(problem, undefined);
});

test("your own machine isn't, nor is a runner of your own", () => {
  // Given
  const machines = [{}, { GITHUB_ACTIONS: 'true' }, { GITHUB_ACTIONS: 'true', RUNNER_ENVIRONMENT: 'self-hosted' }];

  // When
  const problems = machines.map((env) => ThrowawayMachine.problem(env, () => []));

  // Then
  assert.deepEqual(problems, Array(3).fill("This isn't one: start them with gh workflow run e2e.yml."));
});

test("a machine whose Docker has the app's own container isn't, whatever its environment says", () => {
  // Given
  const containers = () => ['test-1-host', 'floqix'];

  // When
  const problem = ThrowawayMachine.problem(RUNNER, containers);

  // Then
  assert.equal(problem, "Its Docker has a container that isn't theirs, floqix.");
});
