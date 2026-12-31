// git exiting with a code other than 0 (code), saying why on stderr (message), or not
// starting at all (missing, when it isn't installed).
export class GitError extends Error {
  code?: number;
  missing: boolean;
  constructor(message: string, code?: number, missing = false) {
    super(message);
    this.code = code;
    this.missing = missing;
  }
}
