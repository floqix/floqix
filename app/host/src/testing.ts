// What the tests share: folders and socket paths of their own, ways to wait for a process's
// events and read them, and a way to check many calls that are to fail in one assertion.
// EventRecorder and RecordingListener, beside this file, record a process's events as they
// come.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { ProcessEvent } from './protocol/interfaces/ProcessEvent.ts';
import { Protocol } from './protocol/protocol.ts';

export class Testing {
  // How long a wait goes on before it fails, in ms, unless it's given a limit of its own. It
  // only ends a wait for what never comes, so it leaves time for a program to start on a busy
  // machine, which can take over ten seconds.
  static readonly WAIT_MS = 30_000;

  private static sockets = 0;

  static tempFolder() {
    return fs.mkdtempSync(path.join(os.tmpdir(), 'host-server-'));
  }

  // A path for a server's socket of its own. Node listens on a named pipe on Windows, where
  // the tests run too, for what is a Unix socket on Linux, where the server runs, and a
  // pipe's path has a form of its own.
  static socketPath() {
    const name = `host-server-test-${process.pid}-${++Testing.sockets}`;
    return process.platform === 'win32' ? `\\\\.\\pipe\\${name}` : path.join(os.tmpdir(), `${name}.sock`);
  }

  // Waits until check passes, giving true or a promise of true, trying it again every 20 ms,
  // and fails after ms.
  static async waitFor(check: () => unknown, ms = Testing.WAIT_MS) {
    const until = Date.now() + ms;
    while (!(await check())) {
      if (Date.now() > until) throw new Error('Timed out.');
      await new Promise((resolve) => setTimeout(resolve, 20));
    }
  }

  // What a process printed, a line of JSON at a time, as the mock claude prints.
  static printed(events: ProcessEvent[]): unknown[] {
    const text = events.map((event) => (Protocol.isOutput(event) && event.type === 'stdout' ? event.data : '')).join('');
    return text
      .split('\n')
      .filter(Boolean)
      .map((line) => JSON.parse(line));
  }

  static ended(events: ProcessEvent[]) {
    return events.some((event) => event.type === 'exit');
  }

  static exitOf(events: ProcessEvent[]) {
    return events.find(Protocol.isExit);
  }

  // Whether call throws an error of the class kind, as assert.throws(call, kind) checks of
  // one call, so a test can check many in one assertion, such as each name a process can't
  // take: names.filter((name) => Testing.failsWith(() => start(name), Refusal)).
  static failsWith(call: () => unknown, kind: new (...args: never[]) => Error) {
    try {
      call();
      return false;
    } catch (error) {
      return error instanceof kind;
    }
  }
}
