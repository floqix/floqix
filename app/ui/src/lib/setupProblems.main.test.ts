// Tests for what Add a container and Add a host say when something keeps them from going on
// (setupProblems.main.ts), by what docker, ssh and the container's host server print, on
// each system. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SetupProblems } from './setupProblems.main.ts';

// The error Node gives when a program isn't on the local machine.
const MISSING = Object.assign(new Error('spawn docker ENOENT'), { code: 'ENOENT' });

test("says why Docker doesn't answer, by what docker says on each system", () => {
  // Given
  // What docker said, and what the dialog says is wrong.
  const cases: [unknown, string][] = [
    [MISSING, "Docker isn't installed."],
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
      "Your user isn't allowed to use Docker.",
    ],
    ['It may still be starting.', "Docker isn't answering yet."],
  ];

  // When
  const said = cases.map(([error]) => [error, SetupProblems.ofDocker(typeof error === 'string' ? new Error(error) : error).what]);

  // Then
  assert.deepEqual(said, cases);
});

test("passes on Docker's own last words when it can't tell why it doesn't answer", () => {
  // Given
  const error = new Error('Error response from daemon:\nDocker Desktop is unable to start\n');

  // When
  const problem = SetupProblems.ofDocker(error);

  // Then
  assert.deepEqual(problem, { what: "Docker isn't answering yet.", fix: 'Docker Desktop is unable to start' });
});

test("says what to do about a download that didn't come, by what Docker said", () => {
  // Given
  // What Docker said, and what the dialog says to do.
  const cases: [string, string][] = [
    [
      'failed to resolve reference "ghcr.io/floqix/floqix:latest": failed to do request: Head "https://ghcr.io/v2/floqix/floqix/manifests/latest": dial tcp: lookup ghcr.io: no such host',
      'Check your internet connection, then try again.',
    ],
    ['Get "https://registry-1.docker.io/v2/": net/http: TLS handshake timeout', 'Check your internet connection, then try again.'],
    ['write /var/lib/docker/tmp/GetImageBlob123: no space left on device', "Docker's disk is full. Make some room on it, then try again."],
    ['error from registry: denied\ndenied', 'denied'],
  ];

  // When
  const said = cases.map(([error]) => [error, SetupProblems.ofDownload(new Error(error)).fix]);

  // Then
  assert.deepEqual(said, cases);
});

test("says why the container didn't start, rather than what docker prints after that", () => {
  // Given
  // What docker printed, as it creates the container and as it starts one that's there, and
  // what the dialog says: docker 29's words, then those of older versions.
  const reason = 'Error response from daemon: failed to set up container networking: network bridge not found';
  const cases: [string, string][] = [
    [`docker: ${reason}\n\nRun 'docker run --help' for more information`, `docker: ${reason}`],
    [`${reason}\nfailed to start containers: floqix`, reason],
    [`docker: ${reason}.\nSee 'docker run --help'.`, `docker: ${reason}.`],
    [`${reason}\nError: failed to start containers: floqix`, reason],
  ];

  // When
  const said = cases.map(([error]) => [error, SetupProblems.ofStart(new Error(error)).fix]);

  // Then
  assert.deepEqual(said, cases);
});

test("says that there's no folder at the path you gave", () => {
  // Given
  const folder = '/srv/code';

  // When
  const problem = SetupProblems.ofFolder(folder);

  // Then
  assert.deepEqual(problem, { what: "There's no folder at /srv/code.", fix: 'Create it, then try again, or enter another folder under Advanced.' });
});

test('says how to mount another folder when the one that the container has mounted is gone', () => {
  // Given
  const folder = '/srv/code';

  // When
  const problem = SetupProblems.ofMountedFolder(folder);

  // Then
  assert.deepEqual(problem, { what: "There's no folder at /srv/code.", fix: 'Create it, then try again. To mount another folder, or none, add the container again.' });
});

test("says where to share a folder that Docker Desktop doesn't share with containers", () => {
  // Given
  // What Docker Desktop says now, and what it said before.
  const errors = [
    'Error response from daemon: mounts denied: \nThe path /srv/code is not shared from the host and is not known to Docker.\nYou can configure shared paths from Docker -> Preferences... -> Resources -> File Sharing.\nSee https://docs.docker.com/desktop/mac for more info.',
    'docker: Error response from daemon: Mounts denied: \nThe path /srv/code\nis not shared from OS X and is not known to Docker.',
  ];

  // When
  const problems = errors.map((error) => SetupProblems.ofStart(new Error(error), '/srv/code'));

  // Then
  const expected = { what: "Docker Desktop doesn't share /srv/code with containers.", fix: "Add it in Docker Desktop's settings, under Resources > File sharing, then try again." };
  assert.deepEqual(problems, [expected, expected]);
});

test("says which of the two to update when the container and the app don't speak the same version", () => {
  // Given
  // What the container's host server, or docker for a container that has none, said, and
  // what the dialog says is wrong.
  const cases: [string, string][] = [
    ["The app speaks version 2 of the container's protocol, and this container speaks 1: update the container.", 'The container on your local machine is from an older version of Floqix.'],
    ["The app speaks version 1 of the container's protocol, and this container speaks 2: update the app.", 'The container on your local machine is from a newer version of Floqix.'],
    [
      'OCI runtime exec failed: exec failed: unable to start container process: exec: "host-server": executable file not found in $PATH: unknown',
      'The container on your local machine is from an older version of Floqix.',
    ],
    ["The host server didn't answer.", "The container is running, but didn't answer."],
  ];

  // When
  const said = cases.map(([error]) => [error, SetupProblems.ofConnection(new Error(error)).what]);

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
  const another = errors.map((error) => SetupProblems.isAnotherVersion(error));

  // Then
  assert.deepEqual(another, [true, true, false]);
});

test("names the program that isn't installed", () => {
  // Given
  // The program goes in its own words, whatever Node called it.

  // When
  const said = [SetupProblems.ofDocker(MISSING), SetupProblems.ofSsh(MISSING), SetupProblems.ofKey(MISSING)].map((problem) => problem.what);

  // Then
  assert.deepEqual(said, ["Docker isn't installed.", "ssh isn't installed.", "ssh-keygen isn't installed."]);
});

test('says which kind of host it reached in place of the one being added, and calls each by its name', () => {
  // Given
  const kinds = ['container', 'ssh-host'] as const;

  // When
  const said = kinds.map((kind) => [SetupProblems.wrongKind(kind, 'my-pc', 2222).what, SetupProblems.newer(kind, 'my-pc').what]);

  // Then
  assert.deepEqual(said, [
    ['my-pc on port 2222 is an SSH host, not a container.', 'The container on my-pc is from a newer version of Floqix.'],
    ['my-pc on port 2222 is a container, not an SSH host.', 'The host server on my-pc is from a newer version of Floqix.'],
  ]);
});
