// The host server's messages (see CLAUDE.md, beside src/), for the server and for the app,
// which talks to it. Each is one line of JSON, both ways, over whatever joins the two:
// `host-server connect`, which the container's SSH server runs for the app's key, or
// `docker exec -i floqix host-server connect` on the local machine.
//
// The app sends requests, { id, method, params }, and the server answers each with
// { id, result } or { id, error: { message } } (see Response), in the order they came, but for those that
// wait for something else: visit, for a process's own answer; previewPage, checkFolder and
// readTextFile, for a file; makeWorktree and removeWorktree, for git; missingCopies and writeCopy,
// for the files of the copies on the host; floqixFolder, copyToFloqixFolder,
// removeFromFloqixFolder, floqixFolderCopies and clearFloqixFolder, for those of a project's
// .floqix folder; health, when it's to run the checks first, for those; and update, for the latest
// version to be installed. What a process does comes as events, { method: 'event', params }, each with a
// sequence number (seq), from 1 for each process.
// The server keeps every event on disk, so after a reconnect the app can ask for the ones
// it missed (see attach in Requests). What the app writes to a process has a sequence
// number too (input), so after a reconnect it can send again whatever it isn't sure
// arrived, and the server writes each just once.
import type { ErrorEventBody } from './interfaces/ErrorEventBody.ts';
import type { ExitEventBody } from './interfaces/ExitEventBody.ts';
import type { LinkEventBody } from './interfaces/LinkEventBody.ts';
import type { OutputEventBody } from './interfaces/OutputEventBody.ts';
import type { ProcessEventBody } from './interfaces/ProcessEventBody.ts';
import type { Requests } from './interfaces/Requests.ts';

export type Method = keyof Requests;

export class Protocol {
  // The protocol's version, which changes whenever a message changes in a way the other
  // side would misread. The app says which it speaks in hello, and the server takes
  // requests only from an app that speaks its own.
  static readonly VERSION = 1;

  // What can name a process: letters, digits, dots, dashes and underscores, starting with
  // a letter or a digit, as the name is also that of the process's files on the host.
  static readonly PROCESS_NAME = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/;

  // What a host server can run on, by the names that hello's kind and HOST_SERVER_KIND give
  // it: in the app's container (container), directly on an SSH host (ssh-host), or on the
  // local machine, as a child process of the app's (local-machine). The app adds and reaches
  // the first two in the same way, so hello checks that it reached the kind it meant to. Each
  // is sent and kept as text.
  static readonly HOST_KINDS: string[] = ['container', 'ssh-host', 'local-machine'];

  // What a host server in the app's container says to an app that expected another kind of host,
  // such as one adding an SSH host that reached the container. One on a kind it doesn't know says
  // it too, as it takes that for the container (see ServerSettings.KIND).
  private static readonly CONTAINER_INSTEAD = "This is Floqix's container, not an SSH host.";

  // What one says then, by the kind of host it runs on. The app finds these words in what the
  // server says (see WrongHostKind in app/ui/src/components/host-setup-steps/lib/remote-host/), so
  // change the two together.
  private static readonly WRONG_HOST_KINDS = new Map([
    ['container', Protocol.CONTAINER_INSTEAD],
    ['ssh-host', "This is an SSH host, not Floqix's container."],
    ['local-machine', 'This is the local machine, not a container or an SSH host.'],
  ]);

  // The signals kill sends, as Node names them.
  static readonly SIGNALS: NodeJS.Signals[] = ['SIGINT', 'SIGTERM', 'SIGKILL'];

  // What a host server that runs on kind says to an app that expected another.
  static wrongHostKind(kind: string) {
    return Protocol.WRONG_HOST_KINDS.get(kind) ?? Protocol.CONTAINER_INSTEAD;
  }

  // Whether event, of a process (see ProcessEventBody), is what it wrote to stdout or stderr.
  static isOutput<Event extends ProcessEventBody>(event: Event): event is Event & OutputEventBody {
    return event.type === 'stdout' || event.type === 'stderr';
  }

  // Whether event is that it couldn't start, or couldn't be sent a signal.
  static isError<Event extends ProcessEventBody>(event: Event): event is Event & ErrorEventBody {
    return event.type === 'error';
  }

  // Whether event is a page it opened in a browser.
  static isLink<Event extends ProcessEventBody>(event: Event): event is Event & LinkEventBody {
    return event.type === 'link';
  }

  // Whether event is its end.
  static isExit<Event extends ProcessEventBody>(event: Event): event is Event & ExitEventBody {
    return event.type === 'exit';
  }
}
