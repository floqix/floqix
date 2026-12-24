// The page's localStorage and sessionStorage, kept in memory for as long as the page is
// open, for a design review built into a file (see src/reviewRenderer.ts). A preview's
// frame is sandboxed (see PreviewFrame), and a page there that so much as reads its own
// throws an error. It has the methods the app's code calls.
export class MemoryStorage {
  private readonly items = new Map<string, string>();

  // Puts one in place of each of the page's own as this file loads, before the page's code
  // that reads them.
  static {
    for (const name of ['localStorage', 'sessionStorage']) Object.defineProperty(window, name, { value: new MemoryStorage() });
  }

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
