import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import type { TestContext } from 'node:test';

// A temporary folder of a test's own, which is removed once the test is over.
export class TempFolder {
  readonly path = mkdtempSync(join(tmpdir(), 'floqix-docs-'));

  constructor(t: TestContext) {
    t.after(() => rmSync(this.path, { recursive: true, force: true, maxRetries: 5 }));
  }

  // Writes a text file into it, and the folders it's in.
  write(file: string, text: string) {
    return this.writeBytes(file, Buffer.from(text));
  }

  // The same for a file that isn't text, such as an image.
  writeBytes(file: string, bytes: Buffer) {
    const path = join(this.path, file);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, bytes);
    return this;
  }
}
