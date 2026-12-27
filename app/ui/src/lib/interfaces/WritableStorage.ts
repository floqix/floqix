// What JsonStorage writes to a storage, such as localStorage or sessionStorage: text to keep
// under a key, in place of what it kept there. A test gives it one of its own.
export interface WritableStorage {
  setItem(key: string, value: string): void;
}
