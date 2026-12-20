// What the tests share: the stand-in for claude that their processes run, folders and
// socket paths of their own, and ways to wait for a process's events and read them.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { EventMessage } from './interfaces/EventMessage.ts';
import type { ProcessEvent } from './protocol.ts';

// The stand-in for claude, which the tests' processes run with Node (see fakeClaude.ts).
export const FAKE_CLAUDE = fileURLToPath(new URL('./fakeClaude.ts', import.meta.url));

export function tempFolder() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'host-server-'));
}

let sockets = 0;

// A path for a server's socket of its own. Node listens on a named pipe on Windows, where
// the tests run too, for what is a Unix socket on Linux, where the server runs, and a
// pipe's path has a form of its own.
export function socketPath() {
  const name = `host-server-test-${process.pid}-${++sockets}`;
  return process.platform === 'win32' ? `\\\\.\\pipe\\${name}` : path.join(os.tmpdir(), `${name}.sock`);
}

// Waits until check passes, trying it again every 20 ms, and fails after ms.
export async function waitFor(check: () => boolean | Promise<boolean>, ms = 10000) {
  const until = Date.now() + ms;
  while (!(await check())) {
    if (Date.now() > until) throw new Error('Timed out.');
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
}

// Events as they come (add), kept in order (events), with a way to wait for those
// expected (until), which fails after ms.
export function eventStore() {
  const events: ProcessEvent[] = [];
  const waiting = new Set<() => void>();
  return {
    events,
    add(more: ProcessEvent[]) {
      events.push(...more);
      for (const check of waiting) check();
    },
    until(done: (events: ProcessEvent[]) => boolean, ms = 10000) {
      return new Promise<void>((resolve, reject) => {
        const timer = setTimeout(() => {
          waiting.delete(check);
          reject(new Error(`Timed out, with these events: ${JSON.stringify(events)}`));
        }, ms);
        const check = () => {
          if (!done(events)) return;
          clearTimeout(timer);
          waiting.delete(check);
          resolve();
        };
        waiting.add(check);
        check();
      });
    },
  };
}

// A listener, as a connection is to the processes it follows, which keeps their events.
export function follower() {
  const store = eventStore();
  return {
    ...store,
    send(text: string) {
      // The lines are the server's own event messages.
      store.add(text.split('\n').filter(Boolean).map((line) => (JSON.parse(line) as EventMessage).params));
    },
  };
}

// What a process printed, a line of JSON at a time, as the stand-in for claude prints.
export function printed(events: ProcessEvent[]): unknown[] {
  const text = events.map((event) => (event.type === 'stdout' ? event.data : '')).join('');
  return text
    .split('\n')
    .filter(Boolean)
    .map((line) => JSON.parse(line));
}

export const ended = (events: ProcessEvent[]) => events.some((event) => event.type === 'exit');

export const exitOf = (events: ProcessEvent[]) => events.find((event) => event.type === 'exit');
