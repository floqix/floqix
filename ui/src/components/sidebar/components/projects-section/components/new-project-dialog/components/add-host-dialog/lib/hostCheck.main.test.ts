// Tests for how Add a host checks that the app can reach a host (hostCheck.main.ts): what
// each way a step fails says, and reaching a computer on a port. npm test runs them. They
// run neither ssh nor docker, which would need a host to reach.
import assert from 'node:assert/strict';
import net from 'node:net';
import os from 'node:os';
import { test } from 'node:test';
import { HostCheck } from './hostCheck.main.ts';

const ADDRESS = '192.168.1.20';
const KEY = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIGpUuZ1uGq7pXb8Zr3n0fWm4qWbB1Fi8D3k2mP0cWz9X';

test('turns down what would reach ssh as an option, without running it', async () => {
  const problem = await HostCheck.step('test-option', `ubuntu@-oProxyCommand=calc ${KEY}`, 1, os.tmpdir());
  assert.equal(problem?.what, "-oProxyCommand=calc isn't an address.");
});

test('reaches a computer that takes connections on the port', async () => {
  const server = net.createServer((socket) => socket.destroy());
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  assert.ok(address && typeof address === 'object');
  try {
    assert.equal(await HostCheck.reach('test-open', '127.0.0.1', address.port), null);
  } finally {
    server.close();
  }
});

test("says a computer that turns the connection away doesn't take the app's connections", async () => {
  const server = net.createServer();
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  assert.ok(address && typeof address === 'object');
  await new Promise<void>((resolve) => server.close(() => resolve()));
  const problem = await HostCheck.reach('test-refused', '127.0.0.1', address.port);
  assert.equal(problem?.what, `127.0.0.1 doesn't take the app's connections on port ${address.port}.`);
});

test('says what went wrong reaching the computer, by the error', () => {
  assert.equal(HostCheck.reachProblem(ADDRESS, 'ECONNREFUSED', 2222).what, "192.168.1.20 doesn't take the app's connections on port 2222.");
  assert.equal(HostCheck.reachProblem('nope.local', 'ENOTFOUND', 2222).what, "There's no nope.local on the network.");
  for (const code of ['ETIMEDOUT', 'EHOSTUNREACH', 'ENETUNREACH', undefined]) {
    assert.equal(HostCheck.reachProblem(ADDRESS, code, 2222).what, 'Nothing answered at 192.168.1.20.', code);
    assert.match(HostCheck.reachProblem(ADDRESS, code, 2223).fix, /with port 2223 open, such as in an AWS security group/, code);
  }
});

test('says what went wrong signing in, by what ssh printed', () => {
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
  for (const [stderr, what] of cases) assert.equal(HostCheck.signInProblem(ADDRESS, stderr, 2222).what, what, stderr);
});

test("passes on ssh's last words when it can't tell what went wrong", () => {
  const problem = HostCheck.signInProblem(ADDRESS, 'debug: one\nkex_exchange_identification: read: Connection reset\n\n', 2222);
  assert.equal(problem.what, "SSH couldn't sign in to 192.168.1.20.");
  assert.equal(problem.fix, 'kex_exchange_identification: read: Connection reset');
});

test("says what went wrong reaching the app's container, by what docker printed, on a host or on this computer", () => {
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
  for (const [where, stderr, what] of cases) assert.equal(HostCheck.containerProblem(where, stderr).what, what, stderr);
});

test('a pretend step passes after a moment, and ends at once when stopped', async () => {
  assert.equal(await HostCheck.pretend('test-pretend'), null);
  const stopped = HostCheck.pretend('test-stopped');
  HostCheck.stop('test-stopped');
  assert.equal((await stopped)?.what, 'Stopped.');
});

test("takes the host server's answer to hello, or says which side is older", () => {
  assert.equal(HostCheck.helloProblem(ADDRESS, '{"id":1,"result":{"protocol":1}}'), null);
  const older = '{"id":1,"error":{"message":"The app speaks version 2 of the host server\'s protocol, and this host speaks 1: update the host\'s container."}}';
  assert.equal(HostCheck.helloProblem(ADDRESS, older)?.what, 'The container on 192.168.1.20 is from an older version of the app.');
  const newer = '{"id":1,"error":{"message":"The app speaks version 1 of the host server\'s protocol, and this host speaks 2: update the app."}}';
  assert.equal(HostCheck.helloProblem(ADDRESS, newer)?.what, 'The container on 192.168.1.20 is from a newer version of the app.');
  assert.equal(HostCheck.helloProblem('this computer', 'Welcome to Ubuntu')?.what, 'The container on this computer is from an older version of the app.');
});
