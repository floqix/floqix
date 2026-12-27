// What the page keeps as JSON in its storage: localStorage, which lasts from one run of the
// app to the next, or sessionStorage, which lasts until the app closes. Each is read whole
// and written whole under a key of its own, as JsonFile does with a file.
import type { ReadableStorage } from './interfaces/ReadableStorage.ts';
import type { WritableStorage } from './interfaces/WritableStorage.ts';

export class JsonStorage {
  // What storage keeps under key, or undefined when it keeps nothing there, or something that
  // isn't JSON. It may still be anything, so whoever reads it checks what it takes from it.
  static read(storage: ReadableStorage, key: string): unknown {
    try {
      return JSON.parse(storage.getItem(key) ?? 'null') ?? undefined;
    } catch {
      return undefined;
    }
  }

  // Keeps value under key in storage, but for its fields named leftOut, wherever in it they
  // are. It throws when storage has no room for it.
  static write(storage: WritableStorage, key: string, value: unknown, leftOut?: string) {
    storage.setItem(key, JSON.stringify(value, (field, each: unknown) => (field === leftOut ? undefined : each)));
  }
}
