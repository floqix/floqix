// Tests for telling what a host server says to an app that expected the other kind of host
// (wrongHostKind.main.ts), in the host server's own words. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { WrongHostKind as HostServerWords } from '../../../../../../../host/src/protocol/wrongHostKind.ts';
import { WrongHostKind } from './wrongHostKind.main.ts';

test("tells that the app reached the wrong kind of host, by the host server's words for each, and not by anything else it says", () => {
  // Given
  const said = [HostServerWords.messageOf('container'), HostServerWords.messageOf('ssh-host'), 'This server speaks version 2 of the protocol: update the app.', ''];

  // When
  const wrong = said.map((each) => WrongHostKind.isSaid(each));

  // Then
  assert.deepEqual(wrong, [true, true, false, false]);
});
