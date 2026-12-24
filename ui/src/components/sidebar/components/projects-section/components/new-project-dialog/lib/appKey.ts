import { useEffect, useState } from 'react';
import type { AppKeyResult } from '@/lib/bridge';

// The app's own public SSH key, for what New project has you run to authorize it: a new
// container's snippet (see SetupSnippet) and a Linux host's command (see
// AddLinuxHostStep), as the main process gives it (see AppKey, in
// src/lib/appKey.main.ts).
export class AppKey {
  // The app's public key, or what kept it from being made, or undefined until the main
  // process says, asked for as the step that shows it opens, each time it does. The main
  // process makes the key the first time. An answer that comes once the step has gone is
  // passed over.
  static useAppKey() {
    const [appKey, setAppKey] = useState<AppKeyResult | undefined>(undefined);

    useEffect(() => {
      let current = true;
      void window.hosts.appKey().then((result) => {
        if (current) setAppKey(result);
      });
      return () => {
        current = false;
      };
    }, []);

    return appKey;
  }
}
