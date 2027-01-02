import type { InstallStage } from '../../install-stage/installStage.ts';
import type { MockClaudeAccount } from '../../mockClaudeAccount.main.ts';
import type { MockFloqixFolders } from '../mockFloqixFolders.main.ts';

// A mock of a host, as its host server knows it (see MockHostServer): Claude's sign-in there
// (account); how each stage of Claude Code's installer goes there, while Claude Code isn't
// installed, as in a new container: it resolves once the stage is done, or rejects with why it
// failed (install, see InstallStage); whether claude there crashes each time it starts, as it
// does on a CPU that lacks an instruction it uses (crashing); the port that claude there waits
// at for the browser to come back from its page, when a test picks it, rather than claude as it
// opens the page (port); the page it opens in a browser, unless it's claude's own (page); how
// long it takes to answer a request, in ms (paceMs); whether claude there can't reach
// Anthropic, as the host has no internet access (noInternet); what's wrong with the machine
// itself, as its health checks name it (problem: 'low-space', 'low-memory' or 'not-exiting');
// how much its host server says of those checks, unless it's all of it: nothing, as one from
// before them ('none'), or only which fail, as one from before it said what each found
// ('only-failed') (healthReport); whether it's the local machine, where memory isn't checked
// (local); whether its host server is from before it could hand on the pages claude opens, read
// those Claude makes, give a fork its worktree, install Claude Code, make a project's .floqix
// folder, say what's at a new project's folder, check its host's health, read a file that Claude
// asks to write, or list the events its event bus received (old), or is only from before it kept
// copies of your skills and plugins, as version 1.12.0's is, and before claude there loaded those in
// that folder, as version 1.11.0's is (withoutCopies); the version of its host server (version), none,
// as one built by hand has,
// unless it says; how that server's update to the latest version goes, when it can update
// itself: it resolves with the version once it's installed, after which the server restarts, or
// rejects with why it couldn't be (update); and the .floqix folders of the projects there, which
// its host server adds as the app first connects to it, so they're there for every connection
// after (floqixFolders).
export interface MockHost {
  account: MockClaudeAccount;
  install?: (stage: InstallStage) => Promise<void>;
  crashing?: boolean;
  port?: number;
  page?: string;
  paceMs?: number;
  noInternet?: boolean;
  problem?: string;
  healthReport?: string;
  local?: boolean;
  old?: boolean;
  withoutCopies?: boolean;
  version?: string;
  update?: () => Promise<string>;
  floqixFolders?: MockFloqixFolders;
}
