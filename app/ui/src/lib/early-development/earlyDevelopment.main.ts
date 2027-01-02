// Runs in the main process (see the top of main.ts): what the page needs to say that
// Floqix is in early development, which it asks through window.earlyDevelopment (see
// preload.ts): whether this copy shows the banner that says so (EarlyDevelopmentBanner),
// and the link that opens a new issue on GitHub with this copy's version and system
// filled in, for Report a problem, in that banner and in Settings' Updates tab (see
// NewIssueLink).
//
// Only an installed copy shows the banner (app.isPackaged), as it's for the people who
// download the app: a copy run from source is a developer's, and the e2e tests'
// screenshots must not show it. Started with --early-development-banner, a copy run from
// source shows it too, to try it.
import { app } from 'electron';
import { AppFlags } from '../app-flags/appFlags.main.ts';
import { Bridge } from '../bridge/bridge.main.ts';
import { NewIssueLink } from './newIssueLink.main.ts';

export class EarlyDevelopment {
  // Whether this copy shows the banner (see above).
  private static readonly SHOWS_BANNER = app.isPackaged || AppFlags.EARLY_DEVELOPMENT_BANNER.isGiven();

  // Answers the page from the moment main.ts imports this file.
  static {
    Bridge.handle('early-development:shows-banner', () => EarlyDevelopment.SHOWS_BANNER);
    Bridge.handle('early-development:new-issue-link', () => NewIssueLink.forProblem(app.getVersion(), EarlyDevelopment.system()));
  }

  // The system this copy runs on, as a report of a problem names it: Node's name for it,
  // its version and the CPU's architecture, such as win32 10.0.26300 x64.
  private static system() {
    return `${process.platform} ${process.getSystemVersion()} ${process.arch}`;
  }
}
