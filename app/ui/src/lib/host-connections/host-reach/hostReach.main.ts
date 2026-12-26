// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the base class of how the app joins the host server on a host (see
// app/host/CLAUDE.md, at the repository's root), for HostConnections: with docker or ssh
// (RealHostReach), or, in an app started with --mock-hosts, a mock of them (MockHostReach).
import type { ConnectCommand } from '../../hostServerConnection.main.ts';

export abstract class HostReach {
  // Starts the command that joins the app to the host server of the host that line, the one
  // the app keeps for it (see HostLine), says how to reach, with the app's files in its data
  // folder (folder), and resolves with it once it has started, or rejects with what kept it
  // from starting.
  abstract command(line: string, folder: string): Promise<ConnectCommand>;
}
