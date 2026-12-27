// What JsonStorage reads from a storage, such as localStorage or sessionStorage: the text it
// keeps under a key, or null when it keeps nothing there. A test gives it one of its own.
export interface ReadableStorage {
  getItem(key: string): string | null;
}
