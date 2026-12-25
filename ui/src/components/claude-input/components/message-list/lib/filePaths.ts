// How the chat names a file: by its name alone, or by its path from the folder Claude works
// in. Its test loads it in Node.
export class FilePaths {
  // The last part of a path, for a row too narrow for the whole of it. Paths split on both
  // / and \, as either may come.
  static fileBasename(path: string) {
    const trimmed = path.replace(/[\\/]+$/, '');
    return FilePaths.splitPath(trimmed).name || trimmed;
  }

  // A path in two: its folders, up to and with the last / or \, as either may come, and
  // the name after them.
  static splitPath(path: string) {
    const nameStart = Math.max(path.lastIndexOf('/'), path.lastIndexOf('\\')) + 1;
    return { folders: path.slice(0, nameStart), name: path.slice(nameStart) };
  }

  // A file's path from the folder Claude works in (folder), such as src\a.ts, when the
  // file is in it, or else the absolute path. Either path may be written with / or \, so
  // the two match either way, but only in the same case, which every system can count on.
  static pathInFolder(path: string, folder: string | undefined) {
    const base = folder?.replace(/[\\/]+$/, '');
    if (!path || !base) return path;
    const slashes = (text: string) => text.replaceAll('\\', '/');
    const prefix = `${slashes(base)}/`;
    return path.length > prefix.length && slashes(path).startsWith(prefix) ? path.slice(prefix.length) : path;
  }
}
