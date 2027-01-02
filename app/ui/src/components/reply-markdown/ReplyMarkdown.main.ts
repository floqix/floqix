// Runs in the main process (see the top of main.ts): opening the file or folder that a
// link in one of Claude's replies points to, for the reply beside this file
// (ReplyMarkdown.tsx), which asks through window.files (see preload.ts). main.ts opens
// web and mail links.
import { Bridge } from '../../lib/bridge/bridge.main.ts';
import { DesktopProvider } from '../../lib/desktop/desktopProvider.main.ts';
import { FileLinks } from '../../lib/fileLinks.main.ts';

// Opens what link points to (see FileLinks.linkedFile), from folder, the folder Claude
// works in, or for a chat in no project, where it's left out, the folder the app started
// in, where claude works then: a folder in the system's file manager, and a file in the app
// the system opens it with. A file that opening could run, such as a program or a script
// (see FileLinks.showsInFolder), or one the system has no app for, is shown in its folder
// instead.
Bridge.handle('files:open', async (_event, link, folder) => {
  // The page sends these as Requests says (see bridge.main.ts), but a path from it is
  // checked before it's used.
  if (typeof link !== 'string' || (folder !== undefined && typeof folder !== 'string')) return;
  const target = await FileLinks.linkedFile(link, folder ?? process.cwd());
  if (!target) {
    console.log(`Nothing to open at ${link}`);
    return;
  }
  const desktop = DesktopProvider.get();
  if (FileLinks.showsInFolder(target) || !(await desktop.openFile(target.path))) desktop.showInFolder(target.path);
});
