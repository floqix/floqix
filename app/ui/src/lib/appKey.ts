import { useEffect, useState } from 'react';
import type { AppKeyResult } from '@/lib/bridge';

// The app's own public SSH key, for what New project has you run to authorize it: a
// container's command and an SSH host's (see CommandBox), as the
// main process gives it (see RealSshClient.publicKey, in
// src/lib/ssh-client/real-ssh-client/realSshClient.main.ts).
export class AppKey {
  // The app's public key, or what kept it from being generated, or undefined until the
  // main process says, asked for as the step that shows it opens, each time it does. The
  // main process generates the key the first time. An answer that comes once the step has
  // gone is ignored.
  static useAppKey() {
    const [appKey, setAppKey] = useState<AppKeyResult>();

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
