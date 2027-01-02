// A storage like the page's localStorage, kept in memory: what it keeps lasts only as long as it
// does itself. It has the methods the app's code calls.
import type { ItemStorage } from './interfaces/ItemStorage.ts';

export class MemoryStorage implements ItemStorage {
  private readonly items = new Map<string, string>();

  getItem(key: string) {
    return this.items.get(key) ?? null;
  }

  setItem(key: string, value: string) {
    this.items.set(key, value);
  }

  removeItem(key: string) {
    this.items.delete(key);
  }
}
