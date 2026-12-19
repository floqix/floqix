import { useEffect, useState } from 'react';
import type { UpdateStatus } from './bridge';

// What the app knows about its updates, which the main process finds out on GitHub (see
// appUpdates.main.ts), for the update banner (UpdateBanner) and Settings' Updates tab
// (UpdatesTab).
export class AppUpdates {
  // What the app knows about its updates (status), or null until the main process first
  // answers, kept up to date after each look; whether a look this component asked for is
  // under way (checking); and check, which asks for one now.
  static useAppUpdates() {
    const [status, setStatus] = useState<UpdateStatus | null>(null);
    const [checking, setChecking] = useState(false);

    // Asked once, as the main process may have looked before the page came, then told
    // after each look.
    useEffect(() => {
      let mounted = true;
      window.updates.status().then((now) => {
        if (mounted) setStatus(now);
      });
      const stop = window.updates.onStatus(setStatus);
      return () => {
        mounted = false;
        stop();
      };
    }, []);

    async function check() {
      setChecking(true);
      try {
        setStatus(await window.updates.check());
      } finally {
        setChecking(false);
      }
    }

    return { status, checking, check };
  }
}
