// What a file on this host holds as text, for the app to compare with Claude's version of it as
// Claude asks to write it, before you answer. The host server reads it for a session on its host
// (see readTextFile in Requests), and the app runs this same code for one on the local machine, so
// it has to work on Windows and macOS as well.
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

// What a file holds (text), or why that can't be said (unavailable): there's no such file
// (not-found), it's bigger than the app compares (too-big), it isn't text (not-text), or it can't
// be read, as a folder can't, nor a file that you may not read (unreadable).
export type TextFile =
  | { text: string; unavailable?: undefined }
  | { unavailable: 'not-found' | 'too-big' | 'not-text' | 'unreadable'; text?: undefined };

export class TextFiles {
  // The biggest file that's read, in bytes.
  private static readonly MOST_BYTES = 5 * 1024 * 1024;

  // The byte order mark that a file in UTF-16 starts with, as some programs on Windows write one.
  // Any other file is read as UTF-8, as claude reads it.
  private static readonly UTF_16 = Buffer.from([0xff, 0xfe]);

  // What the file that a tool call names holds now (file): by its absolute path, or by its path
  // from the home folder (~) or from folder, where Claude works, which is the home folder when it
  // was given none.
  static async read(file: string, folder = os.homedir()): Promise<TextFile> {
    const found = TextFiles.absolutePath(file, folder);
    if (TextFiles.isOnAnotherMachine(found) && !TextFiles.isIn(folder, found)) return { unavailable: 'unreadable' };
    try {
      const stats = await fs.stat(found);
      if (!stats.isFile()) return { unavailable: 'unreadable' };
      if (stats.size > TextFiles.MOST_BYTES) return { unavailable: 'too-big' };
      return TextFiles.textOf(await fs.readFile(found));
    } catch (error) {
      return { unavailable: error instanceof Error && 'code' in error && error.code === 'ENOENT' ? 'not-found' : 'unreadable' };
    }
  }

  private static absolutePath(file: string, folder: string) {
    return /^~(?=[\\/]|$)/.test(file) ? path.join(os.homedir(), file.slice(1)) : path.resolve(folder, file);
  }

  // Whether file, an absolute path, is one on another machine, such as \\server\share\notes.txt.
  // Windows authenticates you to that machine as it reads one, so a file there that Claude names
  // isn't read before you've answered, unless the folder Claude works in is there too. Only on
  // Windows does an absolute path start so.
  private static isOnAnotherMachine(file: string) {
    return /^[\\/]{2}/.test(file);
  }

  // Whether file is in folder, both absolute paths.
  private static isIn(folder: string, file: string) {
    const fromFolder = path.relative(folder, file);
    return fromFolder.split(path.sep)[0] !== '..' && !path.isAbsolute(fromFolder);
  }

  // The text that bytes hold, without a byte order mark, unless there's a NUL in it, which no text
  // has.
  private static textOf(bytes: Buffer): TextFile {
    const encoding = bytes.subarray(0, TextFiles.UTF_16.length).equals(TextFiles.UTF_16) ? 'utf16le' : 'utf8';
    const text = bytes.toString(encoding).replace(/^\uFEFF/, '');
    return text.includes('\0') ? { unavailable: 'not-text' } : { text };
  }
}
