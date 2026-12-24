// Tests for the chapters a Linux host's setup is told in (hostSetupChapters.ts): where
// each has got to, and what a finished one says it achieved. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HostSetupChapters } from './hostSetupChapters.ts';
import { HostSetupSteps, type SetupStepId } from './hostSetupSteps.ts';
import type { LinuxHost } from './interfaces/LinuxHost.ts';
import type { SetupStep } from './interfaces/SetupStep.ts';

const HOST: LinuxHost = { address: 'build-box', user: 'dev', port: 22 };

// Every step, as a setup reports them, each pending unless the test gives it more.
function steps(fields: Partial<Record<SetupStepId, Partial<SetupStep>>>): SetupStep[] {
  return HostSetupSteps.ORDER.map((id) => ({ id, state: 'pending', checking: false, version: null, found: null, problem: null, progress: null, started: null, elapsed: 0, output: [], attempt: 1, ...fields[id] }));
}

// The chapter of steps named id.
function chapter(all: SetupStep[], id: string) {
  const found = HostSetupChapters.of(all).find((c) => c.id === id);
  if (!found) throw new Error(`No chapter ${id}`);
  return found;
}

test("the chapters' states follow their steps'", () => {
  // Given
  const all = steps({ reach: { state: 'done' }, verify: { state: 'done' }, system: { state: 'done' }, node: { state: 'running' } });

  // When
  const states = HostSetupChapters.of(all).map((c) => c.state);

  // Then
  assert.deepEqual(states, ['done', 'running', 'pending']);
});

test('a chapter under way says which of its steps it is on', () => {
  // Given
  const all = steps({ node: { state: 'done' }, server: { state: 'running' } });

  // When
  const position = HostSetupChapters.position(chapter(all, 'install'));

  // Then
  assert.equal(position, '2 of 3');
});

test('a finished Connect says where it connected', () => {
  // Given
  const all = steps({ reach: { state: 'done' }, verify: { state: 'done' }, system: { state: 'done', found: 'Ubuntu 24.04 · x86-64 · systemd' } });

  // When
  const summary = HostSetupChapters.summary(chapter(all, 'connect'), HOST);

  // Then
  assert.deepEqual(summary, { line: 'Connected to build-box · Ubuntu 24.04 · x86-64', alreadyThere: null });
});

test('a finished Install names what it installed, and what was already there', () => {
  // Given
  const all = steps({ node: { state: 'done', version: '24.13.0' }, server: { state: 'done', version: '1.4.7' }, claude: { state: 'found', version: '2.1.353' } });

  // When
  const summary = HostSetupChapters.summary(chapter(all, 'install'), HOST);

  // Then
  assert.deepEqual(summary, { line: 'Installed Node.js 24.13.0 and the host server 1.4.7', alreadyThere: 'Claude Code 2.1.353 was already there' });
});

test('a finished Finish with the warning says the server runs until you log out', () => {
  // Given
  const all = steps({ signin: { state: 'found' }, service: { state: 'warning' } });

  // When
  const summary = HostSetupChapters.summary(chapter(all, 'finish'), HOST);

  // Then
  assert.deepEqual(summary, { line: 'Claude was already signed in, but the server runs until you log out', alreadyThere: null });
});
