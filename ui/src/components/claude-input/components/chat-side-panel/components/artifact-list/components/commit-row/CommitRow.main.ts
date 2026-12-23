// Runs in the main process (see the top of main.ts): where a commit Claude made is on the
// web, for its menu in the chat's side panel (CommitRow.tsx beside this file), which asks
// through window.artifacts (see preload.ts), as git says (see CommitPages).
import path from 'node:path';
import { Bridge } from '../../../../../../../../lib/bridge/bridge.main.ts';
import { CommitPages } from './lib/commit-pages/commitPages.main.ts';

// Where the commit is on the web (see CommitPageRequest). The request comes from the page,
// so it's checked first: a hash that isn't one, which git could take for something else,
// such as an option, or a folder that isn't a whole path, finds nothing. With no folder,
// git looks where the app started, where a chat in no project works.
Bridge.handle('artifacts:commit-page', (_event, request) => {
  const sha = typeof request?.sha === 'string' ? request.sha : '';
  const folders = Array.isArray(request?.folders) ? request.folders : [];
  if (!/^[0-9a-f]{4,64}$/.test(sha) || !folders.every((folder) => typeof folder === 'string' && path.isAbsolute(folder))) {
    return { unavailable: 'not-found' };
  }
  return CommitPages.find(sha, folders.length > 0 ? folders : [process.cwd()]);
});
