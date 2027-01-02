// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: something that happens outside an app started with --mock-hosts, which reaches
// nothing outside itself (see MockHostsFeeder), by its name, which names the file that has it
// happen in the folder given, and, with -failed after it, the file that has it fail, as an
// end-to-end test writes them (see HeldEvents in e2e/lib/held-events/heldEvents.ts): Docker
// starting on the local machine (docker-running), the container's download coming (downloaded)
// and the container starting (started); the app's command running on a remote host
// (command-ran); there or in the container, Anthropic's installer being downloaded
// (installer-downloaded), Claude Code with it (claude-code-downloaded), and the claude command
// being set up (claude-code-set-up); you signing in on Claude's page (signed-in); and a host
// server that updates itself installing its latest version (updated), and starting again as
// that (restarted). OutsideEvents has each.
export abstract class OutsideEvent {
  abstract readonly name: string;
}
