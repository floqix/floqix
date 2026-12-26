import { useEffect, useState } from 'react';

// What the page needs to say that Floqix is in early development, which the main process
// gives (see earlyDevelopment.main.ts), for the banner that says so in an installed copy
// until you close it (EarlyDevelopmentBanner) and for Settings' Updates tab (UpdatesTab). Neither changes while the app runs, so each hook asks once, as the
// component that calls it first draws.
export class EarlyDevelopment {
  // Whether this copy shows the banner: false until the main process has answered.
  static useShowsBanner(): boolean {
    return EarlyDevelopment.useAnswer(() => window.earlyDevelopment.showsBanner(), false);
  }

  // The link that opens a new issue on GitHub to report a problem, with this copy's
  // version and operating system filled in, or null until the main process has answered.
  static useNewIssueLink(): string | null {
    return EarlyDevelopment.useAnswer(() => window.earlyDevelopment.newIssueLink(), null);
  }

  // What ask resolves with, asked once, as the component first draws, or before until
  // it has answered.
  private static useAnswer<T>(ask: () => Promise<T>, before: T): T {
    const [answer, setAnswer] = useState<T>(before);
    useEffect(() => {
      let watching = true;
      void ask().then((now) => {
        if (watching) setAnswer(now);
      });
      return () => {
        watching = false;
      };
      // Asked once: what it answers never changes while the app runs.
    }, []);
    return answer;
  }
}
