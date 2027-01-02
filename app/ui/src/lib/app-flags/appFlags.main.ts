// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: each flag of the app's own that it can be started with. They're for working on the
// app: a copy that someone has installed is started with none of them. How to use them is in
// "Checking the app" in the run-floqix skill (.claude/skills/run-floqix/SKILL.md).
//
// Nothing else reads them from the command line, so what tells each provider to give a mock is
// all here (see "Mocks" in the coding-style skill). Electron's and Chromium's own switches,
// such as --user-data-dir, aren't: those are read from app.commandLine, which Electron's
// documentation says isn't for an app's own.
import { AppFlag } from './appFlag.main.ts';

export class AppFlags {
  // --hidden runs the app without ever showing its window, or anything else of it on the
  // screen (see main.ts), and --pick-folder=<folder> is the folder that its folder picker then
  // answers with (see MockDesktop).
  static readonly HIDDEN = new AppFlag('hidden');
  static readonly PICK_FOLDER = new AppFlag('pick-folder');

  // --mock-claude has a mock of claude work in the chats, which calls no model (see
  // MockClaudeCli), and --mock-claude=<file> has it answer with the turns in that file (see
  // MockClaudeCliFeeder).
  static readonly MOCK_CLAUDE = new AppFlag('mock-claude');

  // --mock-hosts has mocks of containers and SSH hosts, so the app runs no docker and no ssh
  // (see MockHosts), and --mock-hosts=<folder> holds each thing that happens there until its
  // file is in that folder (see MockHostsFeeder). --mock-host-version=<version> is the version
  // of the host server that each starts with.
  static readonly MOCK_HOSTS = new AppFlag('mock-hosts');
  static readonly MOCK_HOST_VERSION = new AppFlag('mock-host-version');

  // --mock-updater installs versions of the app through a mock, which downloads nothing (see
  // MockUpdater), and --mock-updater=offline has each download stop halfway.
  static readonly MOCK_UPDATER = new AppFlag('mock-updater');

  // --mock-speech=<words> has dictation hear those words, without the speech model (see
  // MockSpeechRecognizer).
  static readonly MOCK_SPEECH = new AppFlag('mock-speech');

  // --check-updates has a copy run from source look for new versions by itself, as an
  // installed one does, and --app-version=<version> has it take itself to run that version as
  // it does (see AppUpdates).
  static readonly CHECK_UPDATES = new AppFlag('check-updates');
  static readonly APP_VERSION = new AppFlag('app-version');

  // --early-development-banner has a copy run from source show the banner that says Floqix is
  // in early development (see EarlyDevelopment).
  static readonly EARLY_DEVELOPMENT_BANNER = new AppFlag('early-development-banner');

  // --no-hang-log logs no hangs (see HangLog), for a check of the events that the event bus gets, as
  // a slow machine adds hangs of its own to them.
  static readonly NO_HANG_LOG = new AppFlag('no-hang-log');

  // --instance=<name> runs a separate copy of the app, with data of its own (see AppInstance).
  static readonly INSTANCE = new AppFlag('instance');

  // --dev-server=<url> loads the page from Vite's dev server (see DevServerPage), and
  // --review=<Name> opens the design review of that name in place of the sessions (see main.ts).
  static readonly DEV_SERVER = new AppFlag('dev-server');
  static readonly REVIEW = new AppFlag('review');
}
