// The host server's messages (see CLAUDE.md, beside src/), for the server and for the app,
// which talks to it. Each is one line of JSON, both ways, over whatever joins the two:
// `host-server connect`, which the container's SSH server runs for the app's key, or
// `docker exec -i floqix host-server connect` on the local machine.
//
// The app sends requests, { id, method, params }, and the server answers each with
// { id, result } or { id, error: { message } }, in the order they came, but for those that
// wait for something else: visit, for a process's own answer, previewPage, checkFolder and
// readTextFile, for a file, and makeWorktree and removeWorktree, for git; projectSkills, for
// the skills' files; health, when it's to run the checks first, for those; and update, for
// the latest version to be installed. What a process does comes as events, { method: 'event',
// params }, each with a sequence number (seq), from 1 for each process.
// The server keeps every event on disk, so after a reconnect the app can ask for the ones
// it missed (see attach in Requests). What the app writes to a process has a sequence
// number too (input), so after a reconnect it can send again whatever it isn't sure
// arrived, and the server writes each just once.
import type { ErrorEventBody } from './interfaces/ErrorEventBody.ts';
import type { ErrorProcessEvent } from './interfaces/ErrorProcessEvent.ts';
import type { ExitEventBody } from './interfaces/ExitEventBody.ts';
import type { ExitProcessEvent } from './interfaces/ExitProcessEvent.ts';
import type { LinkEventBody } from './interfaces/LinkEventBody.ts';
import type { LinkProcessEvent } from './interfaces/LinkProcessEvent.ts';
import type { OutputEventBody } from './interfaces/OutputEventBody.ts';
import type { OutputProcessEvent } from './interfaces/OutputProcessEvent.ts';
import type { Requests } from './interfaces/Requests.ts';

// One of the signals kill sends (see Protocol.SIGNALS).
export type Signal = (typeof Protocol.SIGNALS)[number];

// What a host server runs on: in the app's container, directly on an SSH host, or on the
// local machine, as a child process of the app's. The app adds and reaches the first two in the
// same way, so hello checks that it reached the kind it meant to.
export type HostKind = (typeof Protocol.HOST_KINDS)[number];

export type Method = keyof Requests;

export type Response =
  | { id: number | string; result: Requests[Method]['result'] }
  | { id: number | string | null; error: { message: string } };

// What a host server checks of its host (see HealthChecks), by the names that every app knows:
// that there's room on the disks that claude and the server use, and files can be written to
// them (disk); that there's memory left (memory); that a program can start and exit there
// (process); and that claude is installed and signed in, and the host can connect to the server
// that claude uses (claude). A newer server may check more.
export type HealthCheckName = 'disk' | 'memory' | 'process' | 'claude';

// What one health check found: that all is well, or what's wrong (problem), and why, in words
// that go to the server's log too, and are all that not-working says. What HealthCheckName calls
// claude is three checks here: that Claude Code is installed and answers (claude-code), that
// it's signed in (sign-in), and that the host can connect to the server it uses, at hostname
// (api). A disk is that of folder, with how much of it is free and how big it is, in bytes,
// where its file system says, and the memory has how much of it is available. A newer server may
// check more, and find other problems.
export type HealthCheckResult = { why?: string } & (
  | { check: 'claude-code'; problem?: 'not-installed' | 'not-working' }
  | { check: 'sign-in'; problem?: 'signed-out' }
  | { check: 'api'; hostname: string; problem?: 'no-connection' }
  | { check: 'disk'; folder?: string; free?: number; total?: number; problem?: 'low-space' | 'low-inodes' | 'not-working' }
  | { check: 'memory'; available: number; total: number; problem?: 'low-memory' }
  | { check: 'process'; problem?: 'not-exiting' | 'not-working' }
);

// What a process did: wrote to stdout or to stderr (see OutputEventBody); couldn't start, or
// couldn't be sent a signal (see ErrorEventBody); opened a page in a browser, which the app
// asked to do for it (see LinkEventBody); or ended, which is always its last event (see
// ExitEventBody).
export type ProcessEventBody = OutputEventBody | ErrorEventBody | LinkEventBody | ExitEventBody;

// What a process did, as the server sends it, with which process it is and where the event
// comes among its events (see ProcessEventOrigin), one interface for each kind.
export type ProcessEvent = OutputProcessEvent | ErrorProcessEvent | LinkProcessEvent | ExitProcessEvent;

// A page Claude made on the host for you to look at, as its file holds it now: the page's
// HTML (html); or why it can't be shown (unavailable): there's no such file (not-found),
// the file isn't a page, one whose name ends in .html or .htm (not-a-page), or it's bigger
// than the app shows (too-big).
export type PreviewPage =
  | { html: string; unavailable?: undefined }
  | { unavailable: 'not-found' | 'not-a-page' | 'too-big'; html?: undefined };

export class Protocol {
  // The protocol's version, which changes whenever a message changes in a way the other
  // side would misread. The app says which it speaks in hello, and the server takes
  // requests only from an app that speaks its own.
  static readonly VERSION = 1;

  // What can name a process: letters, digits, dots, dashes and underscores, starting with
  // a letter or a digit, as the name is also that of the process's files on the host.
  static readonly PROCESS_NAME = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/;

  // What a host server can run on (see HostKind).
  static readonly HOST_KINDS = ['container', 'ssh-host', 'local-machine'] as const;

  // The signals kill sends.
  static readonly SIGNALS = ['SIGINT', 'SIGTERM', 'SIGKILL'] as const;
}
