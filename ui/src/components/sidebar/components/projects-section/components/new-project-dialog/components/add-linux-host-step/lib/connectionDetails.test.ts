// Tests for how Add a host checks its fields before Connect (connectionDetails.ts).
// npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ConnectionDetails } from './connectionDetails.ts';

test('the fields, filled in, name the host, trimmed', () => {
  // When
  const checked = ConnectionDetails.check(' build-box ', 'dev', '22');

  // Then
  assert.deepEqual(checked, { host: { address: 'build-box', user: 'dev', port: 22 } });
});

test('an empty address asks for one', () => {
  // When
  const checked = ConnectionDetails.check('', 'dev', '22');

  // Then
  assert.deepEqual(checked, { problem: { field: 'address', text: 'Give the address this computer reaches it at.' } });
});

test("an address that ssh would read as an option isn't taken", () => {
  // When
  const checked = ConnectionDetails.check('-oProxyCommand=x', 'dev', '22');

  // Then
  assert.deepEqual(checked, { problem: { field: 'address', text: "-oProxyCommand=x isn't an address." } });
});

test("a user name with a space in it isn't taken", () => {
  // When
  const checked = ConnectionDetails.check('build-box', 'my user', '22');

  // Then
  assert.deepEqual(checked, { problem: { field: 'user', text: "my user isn't a user name." } });
});

test('a port past 65535 asks for one that is a port', () => {
  // When
  const checked = ConnectionDetails.check('build-box', 'dev', '70000');

  // Then
  assert.deepEqual(checked, { problem: { field: 'port', text: 'Give the port as a number from 1 to 65535.' } });
});
