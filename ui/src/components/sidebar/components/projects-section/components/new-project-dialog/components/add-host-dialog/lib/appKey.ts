import { useEffect, useState } from 'react';
import type { AppKeyResult } from '@/lib/bridge';

// The app's own public SSH key, for the snippets that let it in to a new host (see
// SetupSnippet), as the main process gives it (see AppKey, in src/lib/appKey.main.ts).
export class AppKey {
  // The app's public key, or what kept it from being made, or undefined until the main
  // process says, asked for each time open is set, as the Add a host popup opens. The
  // main process makes the key the first time. An answer that comes once the popup has
  // closed is passed over.
  static useAppKey(open: boolean) {
    const [appKey, setAppKey] = useState<AppKeyResult | undefined>(undefined);

    useEffect(() => {
      if (!open) return undefined;
      let current = true;
      void window.hosts.appKey().then((result) => {
        if (current) setAppKey(result);
      });
      return () => {
        current = false;
      };
    }, [open]);

    return appKey;
  }
}
