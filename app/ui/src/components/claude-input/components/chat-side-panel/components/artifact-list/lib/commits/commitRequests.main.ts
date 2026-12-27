// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: what the page asks git about a commit Claude made (see CommitRequest), checked,
// as it comes from the page, for Commits beside this file.
import path from 'node:path';
import type { CommitRequest } from '../../../../../../../../lib/bridge.ts';
import type { JsonObject } from '../../../../../../../../lib/interfaces/JsonObject.ts';

export class CommitRequests {
  // A commit's hash, in full or abbreviated, as Claude reports it: never something git
  // could take for anything else, such as an option.
  private static readonly SHA = /^[0-9a-f]{4,64}$/;

  // request, as the page sent it, once it's checked: its hash, which must be one, and its
  // folders, which must be absolute paths, or where the app started when it has none, as
  // a chat in no project works there; or undefined when it isn't such a request.
  static checked(request: unknown): CommitRequest | undefined {
    if (typeof request !== 'object' || request === null) return undefined;
    // What the page sent: each field is checked below before use.
    const { sha, folders } = request as JsonObject;
    if (typeof sha !== 'string' || !CommitRequests.SHA.test(sha)) return undefined;
    if (!Array.isArray(folders) || !folders.every(CommitRequests.isAbsolutePath)) return undefined;
    return { sha, folders: folders.length > 0 ? folders : [process.cwd()] };
  }

  // Whether folder is an absolute path to a folder, as git is to look in it.
  private static isAbsolutePath(folder: unknown): folder is string {
    return typeof folder === 'string' && path.isAbsolute(folder);
  }
}
