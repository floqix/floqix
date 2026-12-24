import { useEffect, useState } from 'react';

// Whether New project can set an SSH host up in this app, as the main process says. The
// real setup over SSH isn't built yet, so it can only where the hosts are stand-ins, in an
// app started with --mock-hosts (see PretendHosts, in src/lib/pretendHosts.main.ts), where Add a
// host plays a stand-in setup (see AddLinuxHostStep); anywhere else, SSH host stays
// greyed out, as setting one up would only pretend to.
export class SshHostSetup {
  // Whether it can, asked as New project opens, or false until the main process has said.
  // An answer that comes once the popup has gone is passed over.
  static useAvailable() {
    const [available, setAvailable] = useState(false);

    useEffect(() => {
      let current = true;
      void window.hosts.pretending().then((pretending) => {
        if (current) setAvailable(pretending);
      });
      return () => {
        current = false;
      };
    }, []);

    return available;
  }
}
