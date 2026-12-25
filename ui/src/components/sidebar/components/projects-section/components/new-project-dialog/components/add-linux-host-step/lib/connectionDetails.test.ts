// Tests for how Add a host checks its fields before it connects (connectionDetails.ts).
// npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ConnectionDetails } from './connectionDetails.ts';

test('the fields, filled in, name the host, trimmed', () => {
  // Given
  const address = ' build-box ';
  const port = ' 22 ';

  // When
  const checked = ConnectionDetails.check(address, port);

  // Then
  assert.deepEqual(checked, { host: { address: 'build-box', port: 22 } });
});

test('an empty address asks for one', () => {
  // Given
  const address = '';
  const port = '22';

  // When
  const checked = ConnectionDetails.check(address, port);

  // Then
  assert.deepEqual(checked, { problem: { field: 'address', text: "Enter the host's hostname or IP address." } });
});

test("an address that ssh would read as an option isn't valid", () => {
  // Given
  const address = '-oProxyCommand=x';
  const port = '22';

  // When
  const checked = ConnectionDetails.check(address, port);

  // Then
  assert.deepEqual(checked, { problem: { field: 'address', text: "-oProxyCommand=x isn't a hostname or an IP address." } });
});

test("an address with a username before it isn't valid, as Claude runs as whoever runs the command", () => {
  // Given
  const address = 'dev@build-box';
  const port = '22';

  // When
  const checked = ConnectionDetails.check(address, port);

  // Then
  assert.deepEqual(checked, { problem: { field: 'address', text: "dev@build-box isn't a hostname or an IP address." } });
});

test("a port number past 65535 isn't valid", () => {
  // Given
  const address = 'build-box';
  const port = '70000';

  // When
  const checked = ConnectionDetails.check(address, port);

  // Then
  assert.deepEqual(checked, { problem: { field: 'port', text: 'Enter a port number from 1 to 65535.' } });
});
