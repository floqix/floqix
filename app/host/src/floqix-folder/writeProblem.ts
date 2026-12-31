// Says why the system wouldn't write a file in a project's .floqix folder (see FloqixFolder), in
// plain words, for the app to show.
import { Refusal } from '../protocol/refusal.ts';

export class WriteProblem {
  // The codes of the errors that a system gives where Floqix isn't allowed to write, where
  // another program has the file, and where there's no space left.
  private static readonly NOT_ALLOWED = ['EACCES', 'EPERM', 'EROFS'];
  private static readonly IN_USE = ['EBUSY'];
  private static readonly NO_SPACE = ['ENOSPC', 'EDQUOT'];

  // The error to give in place of error: one that says why in plain words, or error itself when
  // it's none of those.
  static of(error: unknown) {
    const code = error instanceof Error && 'code' in error ? String(error.code) : '';
    const moving = error instanceof Error && 'syscall' in error && error.syscall === 'rename';
    // By the time it moves a copy, Floqix has written the new one beside the old one (see
    // Replacement). So it can write there, and it's the old one that the system won't have moved,
    // as Windows won't while another program has a file of it open.
    if (moving && WriteProblem.NOT_ALLOWED.includes(code)) return new Refusal("Floqix can't replace the files there. Another program may be using them.");
    if (WriteProblem.NOT_ALLOWED.includes(code)) return new Refusal("Floqix can't write to the project's folder.");
    if (WriteProblem.IN_USE.includes(code)) return new Refusal('Another program is using the files there.');
    if (WriteProblem.NO_SPACE.includes(code)) return new Refusal('The disk is full.');
    return error;
  }
}
