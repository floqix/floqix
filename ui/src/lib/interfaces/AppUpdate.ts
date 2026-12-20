import type { AppRelease } from './AppRelease.ts';

// The latest version of the app, when it isn't the one running, newer or older (see
// appUpdates.main.ts): its release, with the version running, such as 1.1.0.
export interface AppUpdate extends AppRelease {
  runningVersion: string;
}
