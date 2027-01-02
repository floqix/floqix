// Loaded into the app's main process, ahead of main.ts, by every test (see AppEnvironment,
// which gives it to the app with --require in NODE_OPTIONS): mocks of what differs from one
// machine and one run to the next, which the tests' screenshots would otherwise catch. The
// test says what each of them gives in the app's environment:
//
// - The clock (AppClock), which starts at E2E_NOW, a Date.now() time.
// - The time zone and the language that dates and numbers are written in (AppLocale).
// - The internet (AppInternet), which has the releases in E2E_LATEST_RELEASE and E2E_RELEASES,
//   and the version of the host server in E2E_HOST_SERVER.
// - The system clipboard (MemoryClipboard).
// - How fast the page draws: at most E2E_FRAMES_PER_SECOND frames a second, or when that's
//   unset, as many as it does otherwise.
import { AppClock } from './lib/app-clock/appClock.ts';
import { AppInternet } from './lib/appInternet.ts';
import { AppLocale } from './lib/appLocale.ts';
import { MainProcess } from './lib/mainProcess.ts';
import { MemoryClipboard } from './lib/memoryClipboard.ts';
import { WindowPage } from './lib/windowPage.ts';

if (MainProcess.isThisProcess()) {
  const { E2E_NOW, E2E_LATEST_RELEASE, E2E_RELEASES, E2E_HOST_SERVER, E2E_FRAMES_PER_SECOND } = process.env;
  const clock = new AppClock(E2E_NOW ? Number(E2E_NOW) : Date.now());
  clock.pin();
  AppLocale.pin();
  MainProcess.withElectron((electron) => {
    new MemoryClipboard().replace(electron.clipboard);
    new AppInternet({ latestRelease: E2E_LATEST_RELEASE, releases: E2E_RELEASES, hostServer: E2E_HOST_SERVER }).replace(electron);
    WindowPage.onMade(electron.app, (page) => {
      clock.pinIn(page);
      AppLocale.pinIn(page);
      if (E2E_FRAMES_PER_SECOND) page.drawAtMost(Number(E2E_FRAMES_PER_SECOND));
    });
  });
}
