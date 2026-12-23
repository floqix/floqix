// Tests for how Add a container checks that the app can reach a host (hostCheck.main.ts):
// what each way a step fails says, and reaching a computer on a port. npm test runs them.
// They run neither ssh nor docker, which would need a host to reach.
import assert from 'node:assert/strict';
import net from 'node:net';
import os from 'node:os';
import { test } from 'node:test';
import { HostCheck } from './hostCheck.main.ts';

const ADDRESS = '192.168.1.20';
const KEY = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIGpUuZ1uGq7pXb8Zr3n0fWm4qWbB1Fi8D3k2mP0cWz9X';

// Has server take connections on a free port of this computer's, and gives the port.
async function listen(server: net.Server) {
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  // A server on a port, rather than a pipe, has an address with the port in it.
  if (address === null || typeof address === 'string') throw new Error("The server isn't on a port.");
  return address.port;
}

test('turns down what would reach ssh as an option, without running it', async () => {
  // Given
  const line = `ubuntu@-oProxyCommand=calc ${KEY}`;

  // When
  const problem = await HostCheck.step('test-option', line, 1, os.tmpdir());

  // Then
  assert.equal(problem?.what, "-oProxyCommand=calc isn't an address.");
});

test('reaches a computer that takes connections on the port', async (t) => {
  // Given
  const server = net.createServer((socket) => socket.destroy());
  const port = await listen(server);
  t.after(() => server.close());

  // When
  const problem = await HostCheck.reach('test-open', '127.0.0.1', port);

  // Then
  assert.equal(problem, null);
});

test("says a computer that turns the connection away doesn't take the app's connections", async () => {
  // Given
  // A port that a server took and then let go of, so nothing takes connections on it.
  const server = net.createServer();
  const port = await listen(server);
  await new Promise<void>((resolve) => server.close(() => resolve()));

  // When
  const problem = await HostCheck.reach('test-refused', '127.0.0.1', port);

  // Then
  assert.equal(problem?.what, `127.0.0.1 doesn't take the app's connections on port ${port}.`);
});

test('says what went wrong reaching the computer, by the error', () => {
  // Given
  // The address, the error Node gave, and what the check says.
  const cases: [string, string | undefined, string][] = [
    [ADDRESS, 'ECONNREFUSED', "192.168.1.20 doesn't take the app's connections on port 2222."],
    ['nope.local', 'ENOTFOUND', "There's no nope.local on the network."],
    [ADDRESS, 'ETIMEDOUT', 'Nothing answered at 192.168.1.20.'],
    [ADDRESS, 'EHOSTUNREACH', 'Nothing answered at 192.168.1.20.'],
    [ADDRESS, 'ENETUNREACH', 'Nothing answered at 192.168.1.20.'],
    [ADDRESS, undefined, 'Nothing answered at 192.168.1.20.'],
  ];

  // When
  const said = cases.map(([address, code]) => [address, code, HostCheck.reachProblem(address, code, 2222).what]);

  // Then
  assert.deepEqual(said, cases);
});

test('says to open the port, such as in an AWS security group, when nothing answered', () => {
  // Given
  const codes = ['ETIMEDOUT', 'EHOSTUNREACH', 'ENETUNREACH', undefined];

  // When
  const fixes = codes.map((code) => HostCheck.reachProblem(ADDRESS, code, 2223).fix);

  // Then
  const opensPort = /with port 2223 open, such as in an AWS security group/;
  assert.deepEqual(
    fixes.map((fix) => opensPort.test(fix)),
    [true, true, true, true],
  );
});

test('says what went wrong signing in, by what ssh printed', () => {
  // Given
  // What ssh printed, and what the check says.
  const cases: [string, string][] = [
    ['claude@192.168.1.20: Permission denied (publickey).', "192.168.1.20 didn't let the app in."],
    ['Host key verification failed.', "192.168.1.20's SSH key isn't the one in the line you pasted."],
    [
      '@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@\n@    WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!     @\n@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@\nHost key verification failed.',
      "192.168.1.20's SSH key isn't the one in the line you pasted.",
    ],
    ['ssh: connect to host 192.168.1.20 port 2222: Connection refused', "192.168.1.20 doesn't take the app's connections on port 2222."],
    ['ssh: connect to host 192.168.1.20 port 2222: Connection timed out', 'Nothing answered at 192.168.1.20.'],
    ['ssh: Could not resolve hostname 192.168.1.20: Name or service not known', "There's no 192.168.1.20 on the network."],
  ];

  // When
  const said = cases.map(([stderr]) => [stderr, HostCheck.signInProblem(ADDRESS, stderr, 2222).what]);

  // Then
  assert.deepEqual(said, cases);
});

test("passes on ssh's last words when it can't tell what went wrong", () => {
  // Given
  const stderr = 'debug: one\nkex_exchange_identification: read: Connection reset\n\n';

  // When
  const problem = HostCheck.signInProblem(ADDRESS, stderr, 2222);

  // Then
  const expected = { what: "SSH couldn't sign in to 192.168.1.20.", fix: 'kex_exchange_identification: read: Connection reset' };
  assert.deepEqual(problem, expected);
});

test("says what went wrong reaching the app's container, by what docker printed, on a host or on this computer", () => {
  // Given
  // Where the container is, what docker printed, and what the check says.
  const cases: [string, string, string][] = [
    [ADDRESS, 'Error response from daemon: No such container: floqix', "The app's container isn't on 192.168.1.20."],
    [ADDRESS, 'Error response from daemon: container 3f2a9c is not running', "The app's container is stopped on 192.168.1.20."],
    [ADDRESS, 'Cannot connect to the Docker daemon at unix:///var/run/docker.sock. Is the docker daemon running?', "Docker isn't running on 192.168.1.20."],
    [
      'this computer',
      'error during connect: Get "http://%2F%2F.%2Fpipe%2FdockerDesktopLinuxEngine/v1.47/containers/floqix/json": open //./pipe/dockerDesktopLinuxEngine: The system cannot find the file specified.',
      "Docker isn't running on this computer.",
    ],
    [
      'this computer',
      'failed to connect to the docker API at npipe:////./pipe/dockerDesktopLinuxEngine; check if the path is correct and if the daemon is running: open //./pipe/dockerDesktopLinuxEngine: The system cannot find the file specified.',
      "Docker isn't running on this computer.",
    ],
    [
      'this computer',
      'permission denied while trying to connect to the Docker daemon socket at unix:///var/run/docker.sock: Get "http://%2Fvar%2Frun%2Fdocker.sock/v1.47/containers/floqix/json": dial unix /var/run/docker.sock: connect: permission denied',
      "Your login on this computer can't use Docker.",
    ],
    [ADDRESS, 'bash: line 1: docker: command not found', "There's no docker command on 192.168.1.20."],
    [ADDRESS, "'docker' is not recognized as an internal or external command,\noperable program or batch file.", "There's no docker command on 192.168.1.20."],
    [
      ADDRESS,
      'OCI runtime exec failed: exec failed: unable to start container process: exec: "host-server": executable file not found in $PATH: unknown',
      'The container on 192.168.1.20 is from an older version of the app.',
    ],
    [ADDRESS, "host-server: can't reach the server at /tmp/host-server.sock: connect ENOENT /tmp/host-server.sock", "The app's container on 192.168.1.20 isn't taking connections."],
  ];

  // When
  const said = cases.map(([where, stderr]) => [where, stderr, HostCheck.containerProblem(where, stderr).what]);

  // Then
  assert.deepEqual(said, cases);
});

test('a pretend step passes after a moment', async () => {
  // Given
  const check = 'test-pretend';

  // When
  const problem = await HostCheck.pretend(check);

  // Then
  assert.equal(problem, null);
});

test('a pretend step ends at once when stopped', async () => {
  // Given
  const step = HostCheck.pretend('test-stopped');

  // When
  HostCheck.stop('test-stopped');
  const problem = await step;

  // Then
  assert.equal(problem?.what, 'Stopped.');
});

test("takes the host server's answer to hello", () => {
  // Given
  const answer = '{"id":1,"result":{"protocol":1}}';

  // When
  const problem = HostCheck.helloProblem(ADDRESS, answer);

  // Then
  assert.equal(problem, null);
});

test("says which side is older when hello isn't answered as the app speaks", () => {
  // Given
  // Where the container is, its first line, and what the check says.
  const older = '{"id":1,"error":{"message":"The app speaks version 2 of the container\'s protocol, and this container speaks 1: update the container."}}';
  const newer = '{"id":1,"error":{"message":"The app speaks version 1 of the container\'s protocol, and this container speaks 2: update the app."}}';
  const cases: [string, string, string][] = [
    [ADDRESS, older, 'The container on 192.168.1.20 is from an older version of the app.'],
    [ADDRESS, newer, 'The container on 192.168.1.20 is from a newer version of the app.'],
    ['this computer', 'Welcome to Ubuntu', 'The container on this computer is from an older version of the app.'],
  ];

  // When
  const said = cases.map(([where, line]) => [where, line, HostCheck.helloProblem(where, line)?.what]);

  // Then
  assert.deepEqual(said, cases);
});
