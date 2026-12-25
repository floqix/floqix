// A word of a command, as a POSIX shell reads it.
export class ShellWord {
  // text as one word, in single quotes when it has anything a shell would read as more than
  // itself, such as the space in a folder's name.
  static of(text: string) {
    return /^[\w@%+=:,./-]+$/.test(text) ? text : `'${text.replaceAll("'", "'\\''")}'`;
  }
}
