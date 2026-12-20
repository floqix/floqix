// What the tests share: the stand-in for claude that their processes run, folders and
// socket paths of their own, ways to wait for a process's events and read them, and a way
// to check many calls that are to fail in one assertion. EventRecorder and RecordingListener, beside
// this file, record a process's events as they come.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { ProcessEvent } from './protocol.ts';

export class Testing {
  // The stand-in for claude, which the tests' processes run with Node (see fakeClaude.ts).
  static readonly FAKE_CLAUDE = fileURLToPath(new URL('./fakeClaude.ts', import.meta.url));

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

  // Waits until check passes, trying it again every 20 ms, and fails after ms.
  static async waitFor(check: () => boolean | Promise<boolean>, ms = 10000) {
    const until = Date.now() + ms;
    while (!(await check())) {
      if (Date.now() > until) throw new Error('Timed out.');
      await new Promise((resolve) => setTimeout(resolve, 20));
    }
  }

  // What a process printed, a line of JSON at a time, as the stand-in for claude prints.
  static printed(events: ProcessEvent[]): unknown[] {
    const text = events.map((event) => (event.type === 'stdout' ? event.data : '')).join('');
    return text
      .split('\n')
      .filter(Boolean)
      .map((line) => JSON.parse(line));
  }

  static ended(events: ProcessEvent[]) {
    return events.some((event) => event.type === 'exit');
  }

  static exitOf(events: ProcessEvent[]) {
    return events.find((event) => event.type === 'exit');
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
