// A folder of a host's that the app's container has mounted, for Claude to work on what's in it, as
// Advanced in Add a container takes it: where it is in the container, and its path on the host, a
// Linux, macOS or Windows one. The app's page checks what you type with this, as does setup what
// the app's command gives it, so what's here is for both.
export class MountedFolder {
  // Where it is in the container, always the same, as the user asked.
  static readonly TARGET = '/home/claude/mount';

  // How an absolute path starts: at the root on Linux and macOS, and at a drive or a server on
  // Windows.
  private static readonly ABSOLUTE = /^(\/|[A-Za-z]:[\\/]|\\\\[^\\/])/;

  // text as the path of a folder on a host, without any separator at its end, or undefined when
  // it isn't an absolute path. Only the root of a disk ends in one, a slash, which Windows takes
  // too, as a backslash before the quote that the app's command puts there would escape it.
  static pathOf(text: string) {
    const typed = text.trim();
    if (!MountedFolder.ABSOLUTE.test(typed)) return undefined;
    const path = typed.replace(/[\\/]+$/, '');
    return path === '' || /^[A-Za-z]:$/.test(path) ? `${path}/` : path;
  }

  // Whether one and other are the same folder's path, either of them '' for no folder. Windows
  // takes a slash for a backslash, and on a drive, a capital for a small letter.
  static isSame(one: string, other: string) {
    return MountedFolder.inOneSpelling(one) === MountedFolder.inOneSpelling(other);
  }

  private static inOneSpelling(path: string) {
    const slashed = path.replaceAll('\\', '/');
    return /^[A-Za-z]:/.test(slashed) ? slashed.toLowerCase() : slashed;
  }
}
