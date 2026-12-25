// Tests that the app understands what a host server says to one that expected the other kind
// of host (wrongHostKind.main.ts), in the host server's own words. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { WrongHostKind as HostServerWords } from '../../../host/src/wrongHostKind.ts';
import { WrongHostKind } from './wrongHostKind.main.ts';

test('tells that it reached the container, where it expected an SSH host', () => {
  // Given
  const said = [HostServerWords.messageOf('container'), HostServerWords.messageOf('ssh-host'), 'Permission denied'];

  // When
  const container = said.map((each) => WrongHostKind.isContainer(each));

  // Then
  assert.deepEqual(container, [true, false, false]);
});

test('tells that it reached an SSH host, where it expected the container', () => {
  // Given
  const said = [HostServerWords.messageOf('container'), HostServerWords.messageOf('ssh-host'), 'Permission denied'];

  // When
  const sshHost = said.map((each) => WrongHostKind.isSshHost(each));

  // Then
  assert.deepEqual(sshHost, [false, true, false]);
});
