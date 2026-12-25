// Runs in the main process (see the top of main.ts): opening the file or folder that a
// link in one of Claude's replies points to, for the reply beside this file
// (ReplyMarkdown.tsx), which asks through window.files (see preload.ts). main.ts opens
// web and mail links.
import { app, shell } from 'electron';
import { Bridge } from '../../../../../../lib/bridge/bridge.main.ts';
import { FileLinks } from '../../../../lib/fileLinks.main.ts';

// An app started with --hidden (see main.ts) only logs what it would open, as the file
// manager or a file's app would come up on the screen.
const HIDDEN = app.commandLine.hasSwitch('hidden');

// Opens what link points to (see FileLinks.linkedFile), from folder, the folder Claude
// works in, or for a chat in no project (null), the folder the app started in, where
// claude works then: a folder in the system's file manager, and a file in the app the
// system opens it with. A file that opening could run, such as a program or a script
// (see FileLinks.showsInFolder), or one the system has no app for, is shown in its
// folder instead.
Bridge.handle('files:open', async (_event, link, folder) => {
  // The page sends these as Requests says (see bridge.main.ts), but a path from it is
  // checked before it's used.
  if (typeof link !== 'string' || (folder !== null && typeof folder !== 'string')) return;
  const target = await FileLinks.linkedFile(link, folder ?? process.cwd());
  if (!target) {
    console.log(`Nothing to open at ${link}`);
    return;
  }
  const inFolder = FileLinks.showsInFolder(target);
  if (HIDDEN) {
    console.log(`Hidden, so not ${inFolder ? 'showing' : 'opening'} ${target.path}`);
    return;
  }
  // openPath resolves with what went wrong, or '' once the file is open.
  if (inFolder || (await shell.openPath(target.path))) shell.showItemInFolder(target.path);
});
