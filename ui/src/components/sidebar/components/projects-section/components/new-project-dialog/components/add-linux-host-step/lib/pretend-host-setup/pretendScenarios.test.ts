// Tests for how a pretend setup of a Linux host plays (pretendScenarios.ts), the stand-in
// Add a host follows until the real setup over SSH is built. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { LinuxHost } from '../interfaces/LinuxHost.ts';
import { PretendScenarios } from './pretendScenarios.ts';

const HOST: LinuxHost = { address: 'build-box', user: 'dev', port: 22 };

test('a new computer is downloading Node.js a few seconds in', () => {
  // When
  const node = PretendScenarios.stepsAt('fresh', HOST, 4.4, {}).find((step) => step.id === 'node');

  // Then
  assert.deepEqual({ state: node?.state, progress: Math.round((node?.progress ?? 0) * 100) / 100 }, { state: 'running', progress: 0.57 });
});

test('a new computer waits for Claude to be signed in once it is installed', () => {
  // When
  const signin = PretendScenarios.stepsAt('fresh', HOST, 13.5, {}).find((step) => step.id === 'signin');

  // Then
  assert.equal(signin?.state, 'needs');
});

test('a new computer is set up once Claude is signed in', () => {
  // When
  const states = PretendScenarios.stepsAt('fresh', HOST, 30, { signedInAt: 14 }).map((step) => step.state);

  // Then
  assert.deepEqual(states, ['done', 'done', 'done', 'done', 'done', 'done', 'done', 'done']);
});

test("Claude Code fails to install when the host can't reach claude.ai", () => {
  // When
  const claude = PretendScenarios.stepsAt('fails', HOST, 9.5, {}).find((step) => step.id === 'claude');

  // Then
  assert.equal(claude?.problem, "build-box couldn't reach claude.ai, where Anthropic's installer downloads it from.");
});

test('Try again installs Claude Code and goes on to the end', () => {
  // When
  const states = PretendScenarios.stepsAt('fails', HOST, 99, { retryAt: 10 }).map((step) => step.state);

  // Then
  assert.deepEqual(states, ['done', 'done', 'done', 'done', 'done', 'done', 'found', 'done']);
});

test('a host that already has Claude Code ends with the warning', () => {
  // When
  const states = PretendScenarios.stepsAt('ready', HOST, 99, {}).map((step) => step.state);

  // Then
  assert.deepEqual(states, ['done', 'done', 'done', 'done', 'done', 'found', 'found', 'warning']);
});

test("a host that doesn't answer yet keeps the app waiting", () => {
  // When
  const reach = PretendScenarios.stepsAt('silent', HOST, 7.5, {}).find((step) => step.id === 'reach');

  // Then
  assert.equal(reach?.state, 'running');
});
