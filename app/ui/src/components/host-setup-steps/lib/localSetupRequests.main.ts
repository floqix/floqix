// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: reading what the page asks of the container on the local machine, as Add a container
// and Reconnect do, which can't be trusted.
import path from 'node:path';
import { MountedFolder } from '../../../../../host/src/host/container/mountedFolder.ts';
import type { LocalSetupRequest } from '../../../lib/bridge.ts';

export class LocalSetupRequests {
  // value as a request: the folder to mount, if it has one, by its path as the local machine's
  // system writes it, or '' for none any more, and whether the container may be recreated; or
  // nothing when it isn't one.
  static read(value: unknown) {
    if (!value || typeof value !== 'object') return undefined;
    const request: LocalSetupRequest = 'recreate' in value && value.recreate === true ? { recreate: true } : {};
    if (!('mount' in value)) return request;
    const mount = typeof value.mount === 'string' ? LocalSetupRequests.folderAt(value.mount) : undefined;
    return mount === undefined ? undefined : { ...request, mount };
  }

  // The path of the folder that text names, or '' when it's empty, or nothing when it's no
  // folder's. One that another system writes so, such as C:\code on Linux, stays as it is.
  private static folderAt(text: string) {
    if (text === '') return '';
    const folder = MountedFolder.pathOf(text);
    return folder !== undefined && path.isAbsolute(folder) ? path.resolve(folder) : folder;
  }
}
