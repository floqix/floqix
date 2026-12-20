import type { AppRelease } from './AppRelease.ts';
import type { AppUpdate } from './AppUpdate.ts';

// What the app knows about its updates (see appUpdates.main.ts): the version it runs;
// the latest version found on GitHub when it's another one, newer or older, or null for
// none; the recent releases Settings lists, to go back to an earlier version or forward
// to a newer one, newest first, or none before GitHub has first given them (see
// RecentReleases); when it last looked there and heard back, in ms since 1970, or null
// before the first look; whether its last look failed, such as while offline; and
// whether it looks by itself, as an installed copy does, or only when asked to, as a copy
// run from source does.
export interface UpdateStatus {
  runningVersion: string;
  found: AppUpdate | null;
  releases: AppRelease[];
  checkedAt: number | null;
  failed: boolean;
  automatic: boolean;
}
