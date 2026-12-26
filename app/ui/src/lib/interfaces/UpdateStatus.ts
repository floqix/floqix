import type { AppRelease } from './AppRelease.ts';
import type { AppUpdate } from './AppUpdate.ts';
import type { UpdateInstall } from './UpdateInstall.ts';

// What the app knows about its updates (see appUpdates.main.ts): the version it runs;
// the latest version found on GitHub when it's another one, newer or older, or null for
// none; the recent releases Settings lists, to go back to an earlier version or forward
// to a newer one, newest first, or none before GitHub has first given them (see
// RecentReleases); when it last looked there and heard back, in ms since 1970, or null
// before the first look; whether its last look failed, such as while offline; whether it
// looks by itself, as an installed copy does, or only when asked to, as a copy run from
// source does; whether it installs a version itself, in place of the one running, as a
// copy installed on Windows or Linux does (see UpdateInstaller), rather than open its
// release on GitHub; and the version on its way to being installed, or null for none.
export interface UpdateStatus {
  runningVersion: string;
  found: AppUpdate | null;
  releases: AppRelease[];
  checkedAt: number | null;
  failed: boolean;
  automatic: boolean;
  installsItself: boolean;
  install: UpdateInstall | null;
}
