import type { ClaudeCli } from '../../claude-cli/claudeCli.ts';
import type { ClaudeInstaller } from '../../claude-installer/claudeInstaller.ts';
import type { HealthChecks } from '../../health-checks/healthChecks.ts';
import type { HostServerUpdater } from '../../host-server-updater/hostServerUpdater.ts';
import type { PairingCodes } from '../../pairing-codes/pairingCodes.ts';

// What a host server runs on, and what it runs and keeps its records with (see HostServer).
export interface HostServerOptions {
  // The folder that its records are kept in, made if it isn't there: each process's files, and
  // the events that its event bus has received.
  dataDir: string;
  // The folder for those events, when they're to outlast the rest of its records.
  eventsDir?: string;
  // What it runs on, one of Protocol.HOST_KINDS: the container, unless another is given.
  kind?: string;
  // Its version, unless it has none of its own, such as the app's own.
  version?: string;
  // The claude that it runs, what installs Claude Code, and the program that claude is given as
  // its browser: those that are there, unless others are given (see ProcessesOptions).
  claude?: ClaudeCli;
  claudeInstaller?: ClaudeInstaller;
  browser?: string;
  // The pairing codes that the app's commands left, when there are any to prove.
  pairingCodes?: PairingCodes;
  // The checks of its host's health: what HealthChecksProvider gives, unless a test gives a mock.
  healthChecks?: HealthChecks;
  // Ends the program it runs in, which Docker or systemd then starts again. With this, it updates
  // itself when an app asks, and restarts as the latest version. Without it, something else updates
  // it, as the app does the one on the local machine.
  restart?: () => void;
  // What it updates itself with: what HostServerUpdaterProvider gives, unless a test gives a mock.
  updater?: HostServerUpdater;
  // Told what happens, for its log.
  log?: (message: string) => void;
}
