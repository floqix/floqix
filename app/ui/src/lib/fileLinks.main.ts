// Runs in the main process (see the top of main.ts): which file or folder a link in one
// of Claude's replies points to, and whether opening it could run it, for
// ReplyMarkdown.main.ts beside this file; and how claude is asked to write such links,
// for TabClaude (src/components/claude-input/lib/tab-claude-manager/tab-claude/tabClaude.main.ts). It needs no
// Electron, so its tests (fileLinks.main.test.ts) can load it.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { LinkedFile } from './interfaces/LinkedFile.main.ts';

export class FileLinks {
  // A line, a line and a column, or a range of lines after a file's path, as in
  // src/notes.ts:12, src/notes.ts:12:5 or src/notes.ts:12-20.
  private static readonly LINE = /:\d+(?:[:-]\d+)?$/u;

  // The extensions of the files and folders that opening would run, install or launch
  // something from, rather than show, on Windows, macOS or Linux: programs, scripts,
  // installers, and shortcuts to other places. One list for every system, as a file with
  // one of these is as likely to be harmful on one as on another.
  private static readonly RUNS = new Set(
    `
    .exe .com .scr .pif .cpl .msc .gadget .app .appimage .run .jar .jnlp .xll
    .bat .cmd .ps1 .psm1 .psd1 .vbs .vbe .vb .js .jse .ws .wsf .wsh .wsc .sct .hta
    .sh .bash .zsh .csh .ksh .command .tool .terminal .py .pyw .pyz .pyc .rb .pl
    .scpt .scptd .applescript .workflow .action
    .msi .msp .mst .msu .msix .msixbundle .appx .appxbundle .appinstaller .application
    .appref-ms .xbap .pkg .mpkg .deb .rpm .snap .flatpakref .reg .inf .prefpane .saver
    .theme .themepack .desktopthemepackfile
    .lnk .url .website .scf .shb .shs .desktop .webloc .inetloc .fileloc .chm .diagcab
    .settingcontent-ms .library-ms .search-ms .searchconnector-ms
    `
      .split(/\s+/u)
      .filter(Boolean),
  );

  // What claude is asked on top of its own system prompt (see TabClaude), as the
  // user asked, so that each file or folder Claude names in a reply is a link that opens
  // it: a path from the folder Claude works in, a line as #L12 and a folder ending in /, as
  // the Claude Code extension for VS Code asks for, and an absolute path for anything
  // else. A link's target has forward slashes, as Markdown drops a \ that comes before
  // punctuation, such as the one before .claude, and goes in <> when it has a space,
  // which a target can't have otherwise. Only Claude's replies are asked for this: what
  // it writes in files, code and commits keeps its own conventions.
  static readonly PROMPT = `# Links to files and folders

Your replies are shown in a chat that opens a Markdown link to a file or folder when the user clicks it: a folder in the system's file manager, and a file in the app the system opens it with. Text in backticks can't be clicked. So unless the user asks otherwise, whenever a reply names a file or folder, write it as a Markdown link, not in backticks or as \`file_path:line_number\`:

- A file in the folder you're working in, by its path from that folder: [app.ts](src/app.ts)
- A line or a range of lines in a file: [app.ts:42](src/app.ts#L42), [app.ts:42-51](src/app.ts#L42-L51)
- A folder: [src/utils/](src/utils/)
- A file or folder outside the folder you're working in, by its absolute path: [shot.png](<C:/Users/me/My Shots/shot.png>), or [shot.png](</home/me/My Shots/shot.png>)

In a link's target, use forward slashes, even on Windows, as Markdown drops a backslash that comes before punctuation, and put the target in angle brackets when it has a space. Keep backticks for code that isn't a path, such as a function's name or a command.

This is only for your replies to the user in this chat. In files, code, commit messages, and text the user asks you to write for somewhere else, write paths as you otherwise would.`;

  // The absolute paths a link may name, the likeliest first, as a link in a reply is
  // written: a path from folder, the folder Claude works in, such as src/notes.ts; an
  // absolute path, such as C:\notes.txt or /home/me/notes.txt; a path from the home
  // folder, such as ~/notes.txt; or a file: URL. A path's query or fragment, such as the
  // #L12 that names a line, isn't part of it, and nor is a line after it, such as
  // notes.ts:12, when there's no file with that name. Empty for a link that names
  // nothing, such as a fragment alone.
  static linkedPaths(link: string, folder: string): string[] {
    if (!link) return [];
    // A link that Words would have dropped comes behind ./ (see ReplyMarkdown.tsx).
    const target = link.startsWith('./') ? link.slice(2) : link;
    let named: string;
    if (/^file:/iu.test(target)) {
      try {
        named = fileURLToPath(target);
      } catch {
        return [];
      }
    } else {
      // Words writes a link's path percent-encoded, a space as %20 and \ as %5C.
      const [encoded] = target.split(/[?#]/u, 1);
      if (!encoded && target) return [];
      named = FileLinks.decoded(encoded);
      if (named === '~' || /^~[\\/]/u.test(named)) named = path.join(os.homedir(), named.slice(1));
    }
    const full = path.resolve(folder, named);
    // A path on a network share (a UNC path), such as \\server\share\notes.txt, is left
    // alone: even looking it up would have Windows authenticate to that server as you.
    if (/^[\\/]{2}/u.test(full)) return [];
    return FileLinks.LINE.test(full) ? [full, full.replace(FileLinks.LINE, '')] : [full];
  }

  // The file or folder link points to, from folder (see linkedPaths), or undefined when
  // there's none.
  static async linkedFile(link: string, folder: string): Promise<LinkedFile | undefined> {
    for (const candidate of FileLinks.linkedPaths(link, folder)) {
      try {
        const real = await fs.promises.realpath(candidate);
        const stats = await fs.promises.stat(real);
        if (stats.isFile() || stats.isDirectory()) return { path: real, isFolder: stats.isDirectory() };
      } catch {
        // Nothing there: try the next.
      }
    }
    return undefined;
  }

  // Whether the file or folder is shown in its folder rather than opened, as opening it
  // could run it: one with an extension in RUNS, and a file with no extension, which macOS
  // or Linux may run as a program. The extension is read as Windows reads it, which drops
  // the dots and spaces at the end of a name and reads notes.exe:stream as notes.exe.
  static showsInFolder({ path: file, isFolder }: LinkedFile): boolean {
    const [name] = path.basename(file).split(':', 1);
    const extension = path.extname(name.replace(/[. ]+$/u, '')).toLowerCase();
    return FileLinks.RUNS.has(extension) || (!isFolder && !extension);
  }

  // text with its %20s and the like decoded, or as it is when it isn't encoded right.
  private static decoded(text: string) {
    try {
      return decodeURIComponent(text);
    } catch {
      return text;
    }
  }
}
