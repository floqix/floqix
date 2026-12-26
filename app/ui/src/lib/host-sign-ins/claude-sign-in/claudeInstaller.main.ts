// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: one run of Claude Code's installer on a host, which ClaudeSignIn installs Claude
// Code there with, before it signs Claude in. The installer is Anthropic's own, which the
// host server downloads and runs there (see RealClaudeInstaller in app/host/src/), so neither
// the app nor the container's image has Claude Code in it. The host server runs it
// as it runs a claude, so it goes on while the app's connection to the host is down.
//
// Where it has got to (stage) comes from what it prints: Anthropic's installer prints
// nothing as it downloads Claude Code and verifies its checksum, so the host server prints a
// line once it has downloaded the installer itself (see RealClaudeInstaller in app/host/src/),
// and the installer says when it sets the claude command up. A host server from before it
// printed that line goes on from downloading the installer straight to setting Claude Code up.
import type { InstallStage } from '../../bridge.ts';
import { HostClaudeCli } from '../../host-claude-cli/hostClaudeCli.main.ts';
import type { HostConnection } from '../../host-connection/hostConnection.main.ts';
import { HostServerConnection } from '../../hostServerConnection.main.ts';
import { HostUpdateWords } from '../../hostUpdateWords.ts';

// How an install came out: undefined when Claude Code is installed, or else what went wrong,
// in words for you.
type InstallProblem = string | undefined;

export class ClaudeInstaller extends HostClaudeCli {
  // What the installer prints when Claude Code can't be installed: a line that says so, and
  // why under it.
  private static readonly FAILED = /✘.*\s+(.+)/;
  // What it prints when the host's disk is full: curl's error when it couldn't write what it
  // downloaded, or the system's.
  private static readonly DISK_FULL = /curl: \(23\)|no space left/i;
  // What the host server prints once it has downloaded Anthropic's installer
  // (RealClaudeInstaller.DOWNLOADED in app/host/src/), and what the installer prints as it
  // starts setting the claude command up.
  private static readonly DOWNLOADED = "Downloaded Anthropic's installer.";
  private static readonly SETTING_UP = 'Setting up Claude Code';

  private readonly result = Promise.withResolvers<InstallProblem>();
  // What the installer has printed, on stdout and on stderr.
  private printed = '';
  private errors = '';
  private now: InstallStage = 'installer';

  // Starts the installer on the host connection reaches, as soon as the app can reach it.
  // onStage is told each stage it goes on to.
  constructor(connection: HostConnection, onStage: (stage: InstallStage) => void = () => {}) {
    super(connection, connection.newProcessName('install'), [], undefined);
    this.on('stdout', (text) => {
      this.printed += text;
      const stage = ClaudeInstaller.stageOf(this.printed);
      if (stage === this.now) return;
      this.now = stage;
      onStage(stage);
    });
    this.on('stderr', (text) => (this.errors += text));
    this.on('error', (error) => {
      this.result.resolve(HostServerConnection.lacksMethod(error) ? HostUpdateWords.tooOld(connection.host, 'install Claude Code') : ClaudeInstaller.problemOf(error.message));
    });
    this.on('close', (code) => this.result.resolve(code === 0 ? undefined : ClaudeInstaller.problemOf(this.why())));
  }

  // Where it has got to: downloading the installer until it has, then Claude Code.
  stage() {
    return this.now;
  }

  // What went wrong, or undefined when Claude Code is installed, once the installer has ended.
  outcome() {
    return this.result.promise;
  }

  // The constructor above may call this before this class's own fields are set, so it uses
  // none of them.
  protected override requestStart(server: HostServerConnection) {
    return server.request('install', { process: this.name });
  }

  // Why the installer failed, as it says: a download that failed on stderr, in its last two
  // lines, as the one before "Download failed" says why, and anything else on stdout.
  private why() {
    if (ClaudeInstaller.DISK_FULL.test(this.errors + this.printed)) return "the host's disk is full. Make some room on it, then try again.";
    const lines = this.errors.trim().split('\n').slice(-2);
    const said = lines.join('. ').replace('.. ', '. ') || ClaudeInstaller.FAILED.exec(this.printed)?.[1];
    return said?.trim() || 'its installer ended before it had finished.';
  }

  // Where an installer that has printed printed has got to.
  static stageOf(printed: string): InstallStage {
    if (printed.includes(ClaudeInstaller.SETTING_UP)) return 'set-up';
    if (printed.includes(ClaudeInstaller.DOWNLOADED)) return 'claude-code';
    return 'installer';
  }

  private static problemOf(why: string) {
    return `Couldn't install Claude Code there: ${why}`;
  }
}
