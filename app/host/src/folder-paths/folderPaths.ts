// Which paths in a folder the app may name, so that nothing is written outside the folder,
// whatever comes in on a connection: those of the files of the app's own plugin (see
// RequestParams), and of the copies of your skills and plugins (see CopiesFolder and FloqixFolder).
export class FolderPaths {
  // Whether file is the path of a file in the folder, with a slash between its parts whatever
  // the system, and doesn't lead out of it.
  static isFile(file: string) {
    return !/[\\\0]/.test(file) && file.split('/').every((part) => part !== '' && part !== '.' && part !== '..');
  }

  // Whether name can be that of a folder at the top of it, and not a hidden one, whose name
  // starts with a dot.
  static isFolderName(name: string) {
    return FolderPaths.isFile(name) && !name.includes('/') && !name.startsWith('.');
  }
}
