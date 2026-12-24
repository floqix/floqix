// Tests for what Add a container says when something keeps it from going on
// (containerProblems.main.ts), by what docker, ssh and the container's host server print, on
// each system. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ContainerProblems } from './containerProblems.main.ts';

// The error Node gives when a program isn't on this computer.
const MISSING = Object.assign(new Error('spawn docker ENOENT'), { code: 'ENOENT' });

test("says why Docker doesn't answer, by what docker says on each system", () => {
  // Given
  // What docker said, and what the popup says is wrong.
  const cases: [unknown, string][] = [
    [MISSING, "This computer doesn't have Docker."],
    ['Cannot connect to the Docker daemon at unix:///var/run/docker.sock. Is the docker daemon running?', "Docker isn't running."],
    ['Cannot connect to the Docker daemon at unix:///Users/me/.docker/run/docker.sock. Is the docker daemon running?', "Docker isn't running."],
    [
      'error during connect: Get "http://%2F%2F.%2Fpipe%2FdockerDesktopLinuxEngine/v1.47/containers/floqix/json": open //./pipe/dockerDesktopLinuxEngine: The system cannot find the file specified.',
      "Docker isn't running.",
    ],
    [
      'failed to connect to the docker API at npipe:////./pipe/dockerDesktopLinuxEngine; check if the path is correct and if the daemon is running: open //./pipe/dockerDesktopLinuxEngine: The system cannot find the file specified.',
      "Docker isn't running.",
    ],
    [
      'permission denied while trying to connect to the Docker daemon socket at unix:///var/run/docker.sock: Get "http://%2Fvar%2Frun%2Fdocker.sock/v1.47/containers/floqix/json": dial unix /var/run/docker.sock: connect: permission denied',
      "Your login on this computer can't use Docker.",
    ],
    ['It may still be starting.', "Docker isn't answering yet."],
  ];

  // When
  const said = cases.map(([error]) => [error, ContainerProblems.ofDocker(typeof error === 'string' ? new Error(error) : error).what]);

  // Then
  assert.deepEqual(said, cases);
});

test("passes on Docker's own last words when it can't tell why it doesn't answer", () => {
  // Given
  const error = new Error('Error response from daemon:\nDocker Desktop is unable to start\n');

  // When
  const problem = ContainerProblems.ofDocker(error);

  // Then
  assert.deepEqual(problem, { what: "Docker isn't answering yet.", fix: 'Docker Desktop is unable to start' });
});

test("says what to do about a download that didn't come, by what Docker said", () => {
  // Given
  // What Docker said, and what the popup says to do.
  const cases: [string, string][] = [
    [
      'failed to resolve reference "ghcr.io/floqix/floqix:latest": failed to do request: Head "https://ghcr.io/v2/floqix/floqix/manifests/latest": dial tcp: lookup ghcr.io: no such host',
      'Check that this computer is online, then try again.',
    ],
    ['Get "https://registry-1.docker.io/v2/": net/http: TLS handshake timeout', 'Check that this computer is online, then try again.'],
    ['write /var/lib/docker/tmp/GetImageBlob123: no space left on device', "Docker's disk is full. Make some room on it, then try again."],
    ['error from registry: denied\ndenied', 'denied'],
  ];

  // When
  const said = cases.map(([error]) => [error, ContainerProblems.ofDownload(new Error(error)).fix]);

  // Then
  assert.deepEqual(said, cases);
});

test("says which of the two to update when the container and the app don't speak the same version", () => {
  // Given
  // What the container's host server, or docker for a container that has none, said, and
  // what the popup says is wrong.
  const cases: [string, string][] = [
    ["The app speaks version 2 of the container's protocol, and this container speaks 1: update the container.", 'The container on this computer is from an older version of Floqix.'],
    ["The app speaks version 1 of the container's protocol, and this container speaks 2: update the app.", 'The container on this computer is from a newer version of Floqix.'],
    [
      'OCI runtime exec failed: exec failed: unable to start container process: exec: "host-server": executable file not found in $PATH: unknown',
      'The container on this computer is from an older version of Floqix.',
    ],
    ["The container didn't answer.", "The container is running, but didn't answer."],
  ];

  // When
  const said = cases.map(([error]) => [error, ContainerProblems.ofConnection(new Error(error)).what]);

  // Then
  assert.deepEqual(said, cases);
});

test("tells a container from another version from one that hasn't started yet", () => {
  // Given
  const errors = [
    new Error("The app speaks version 1 of the container's protocol, and this container speaks 2: update the app."),
    new Error('exec: "host-server": executable file not found in $PATH: unknown'),
    new Error("host-server: can't reach the server at /tmp/host-server.sock: connect ENOENT /tmp/host-server.sock"),
  ];

  // When
  const another = errors.map((error) => ContainerProblems.isAnotherVersion(error));

  // Then
  assert.deepEqual(another, [true, true, false]);
});

test("names the program this computer doesn't have", () => {
  // Given
  // The program goes in its own words, whatever Node called it.

  // When
  const said = [ContainerProblems.ofDocker(MISSING), ContainerProblems.ofSsh(MISSING), ContainerProblems.ofKey(MISSING)].map((problem) => problem.what);

  // Then
  assert.deepEqual(said, ["This computer doesn't have Docker.", "This computer doesn't have ssh.", "This computer doesn't have ssh-keygen."]);
});
