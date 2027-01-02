import type { AppInternetAnswers } from './interfaces/AppInternetAnswers.ts';
import type { Electron } from './interfaces/Electron.ts';

// The internet, as the app that a test starts finds it: whatever the app asks of it through Chromium's
// network stack (net.fetch), such as the latest release, is answered here, with what the test says (see
// AppInternetAnswers), and nothing else is there.
export class AppInternet {
  // GitHub's API for the repository's latest release, and for its releases, as the app asks it (see
  // app/ui/src/lib/app-updates/appUpdates.main.ts).
  private static readonly LATEST_RELEASE = 'https://api.github.com/repos/floqix/floqix/releases/latest';
  private static readonly RELEASES = 'https://api.github.com/repos/floqix/floqix/releases?per_page=30';

  // Where floqix.com says which version of the host server is the latest, as the app asks it (see
  // app/ui/src/lib/latest-host-version/latestHostVersion.main.ts).
  private static readonly HOST_SERVER = 'https://floqix.com/host-server.json';

  // What each URL that's there answers, in JSON.
  private readonly answers = new Map<string, string>();

  constructor({ latestRelease, releases, hostServer }: AppInternetAnswers) {
    if (latestRelease) this.answers.set(AppInternet.LATEST_RELEASE, latestRelease);
    if (releases) this.answers.set(AppInternet.RELEASES, releases);
    if (hostServer) this.answers.set(AppInternet.HOST_SERVER, hostServer);
  }

  // Has it answer the app in place of the real one, from when Electron is ready, as Electron needs to be
  // for that, which is before the app's first look for a release.
  replace({ app, protocol }: Electron) {
    void app.whenReady().then(() => protocol.handle('https', this.answer));
  }

  private readonly answer = ({ url }: Request) => {
    const answer = this.answers.get(url);
    if (answer) return new Response(answer, { headers: { 'Content-Type': 'application/json' } });
    return new Response('Not Found', { status: 404 });
  };
}
