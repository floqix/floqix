// Tests for the chapters a Linux host's setup is told in (hostSetupChapters.ts): where
// each has got to, and what a finished one says it achieved. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HostSetupChapters } from './hostSetupChapters.ts';
import { HostSetupSteps, type SetupStepId } from './hostSetupSteps.ts';
import type { LinuxHost } from './interfaces/LinuxHost.ts';
import type { SetupStep } from './interfaces/SetupStep.ts';

const HOST: LinuxHost = { address: 'build-box', port: 22 };

// Every step, each one that hasn't started unless the test gives it more.
function steps(fields: Partial<Record<SetupStepId, Partial<SetupStep>>>): SetupStep[] {
  const ids: SetupStepId[] = [...HostSetupSteps.ORDER, 'signin'];
  return ids.map((id) => ({ ...HostSetupSteps.pending(id), elapsed: 0, ...fields[id] }));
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

test('a finished Connect says where it connected, and what runs there', () => {
  // Given
  const all = steps({ reach: { state: 'done' }, verify: { state: 'done' }, system: { state: 'done', found: 'Ubuntu 24.04 · x86-64' } });

  // When
  const summary = HostSetupChapters.summary(chapter(all, 'connect'), HOST);

  // Then
  assert.deepEqual(summary, { line: 'Connected to build-box · Ubuntu 24.04 · x86-64', under: null });
});

test('a finished Install names what it installed, and what was already there', () => {
  // Given
  const all = steps({ node: { state: 'done', version: '24.24.0' }, server: { state: 'done' }, claude: { state: 'found', version: '2.1.353' } });

  // When
  const summary = HostSetupChapters.summary(chapter(all, 'install'), HOST);

  // Then
  assert.deepEqual(summary, { line: 'Installed Node.js 24.24.0 and the host server', under: 'Claude Code 2.1.353 was already there' });
});

test('an Install that found everything there says so', () => {
  // Given
  const all = steps({ node: { state: 'found', version: '24.24.0' }, server: { state: 'found' }, claude: { state: 'found', version: '2.1.353' } });

  // When
  const summary = HostSetupChapters.summary(chapter(all, 'install'), HOST);

  // Then
  assert.deepEqual(summary, { line: 'Node.js 24.24.0, the host server and Claude Code 2.1.353 were already there', under: null });
});

test('a finished Finish says that the host server started, and which account Claude is signed in as', () => {
  // Given
  const all = steps({ service: { state: 'done' }, signin: { state: 'done', found: 'you@example.com' } });

  // When
  const summary = HostSetupChapters.summary(chapter(all, 'finish'), HOST);

  // Then
  assert.deepEqual(summary, { line: 'Started the host server', under: 'Claude is signed in as you@example.com' });
});

test('a finished Finish says only that Claude is signed in when Claude names no account, as with an API key', () => {
  // Given
  const all = steps({ service: { state: 'done' }, signin: { state: 'done' } });

  // When
  const summary = HostSetupChapters.summary(chapter(all, 'finish'), HOST);

  // Then
  assert.deepEqual(summary, { line: 'Started the host server', under: 'Claude is signed in' });
});
