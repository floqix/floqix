// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: a file of JSON that the app keeps in its data folder, such as the page's
// sessions (see SessionStore) and the Skills page's list of skills (see
// SkillsPage.main.ts), read whole and written whole.
import fs from 'node:fs';
import path from 'node:path';

export class JsonFile {
  // What the file holds, or undefined when it's missing or can't be read, each value passed
  // through reviver first when there's one, as JSON.parse does, which leaves out a value it
  // turns into undefined.
  static read(file: string, reviver?: (key: string, value: unknown) => unknown): unknown {
    try {
      return JSON.parse(fs.readFileSync(file, 'utf8'), reviver);
    } catch {
      return undefined;
    }
  }

  // Writes value to the file as JSON, whole: into a file beside it first, then over it, so
  // the app closing mid-write never leaves half a file. The file's folder is made first
  // when it isn't there.
  static write(file: string, value: unknown) {
    const text = JSON.stringify(value);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(`${file}.tmp`, text);
    fs.renameSync(`${file}.tmp`, file);
  }
}
