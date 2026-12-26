import type { AppRelease } from './AppRelease.ts';

// A version of the app on its way to being installed in place of the one running, which
// Update or Go back started (see updateInstaller.main.ts): its release; whether its
// installer is downloading, ready to install as the app restarts or quits, or failed to
// download; and how much of it has come, in percent.
export interface UpdateInstall {
  release: AppRelease;
  state: 'downloading' | 'ready' | 'failed';
  percent: number;
}
