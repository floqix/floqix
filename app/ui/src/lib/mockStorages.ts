// Mocks of the page's localStorage and sessionStorage, which last for as long as the page is open,
// for a design review built into a file (see src/reviewRenderer.ts). A preview's frame is sandboxed
// (see PreviewFrame), and a page there that so much as reads its own throws an error.
import { MemoryStorage } from './memoryStorage';

export class MockStorages {
  // Puts one in place of each of the page's own as this file loads, before the page's code
  // that reads them.
  static {
    for (const name of ['localStorage', 'sessionStorage']) Object.defineProperty(window, name, { value: new MemoryStorage() });
  }
}
