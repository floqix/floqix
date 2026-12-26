import type { MockAccount } from '../mockAccount.main.ts';
import type { MockSyncedSkills } from '../mock-host-server/mockSyncedSkills.main.ts';

// A mock of a host, as its host server knows it (see MockHostServer): whether Claude is
// signed in there (account); how Claude Code's installer goes there, while Claude Code isn't
// installed, as in a new container: it resolves once it has been installed, or rejects with
// why it couldn't be (install); the port that claude there waits at for the browser to come
// back from its page, when a test picks it, rather than claude as it opens the page (port);
// the page it opens in a browser, unless it's claude's own (page); how long it takes to
// answer a request, in ms (paceMs); whether its host server is from before it could hand on
// the pages claude opens, read those Claude makes, give a fork its worktree, install Claude
// Code, have synced skills, or say what's at a new project's folder (old); the skills synced
// to it, from one connection to the next (skills); and the version of its host server
// (version), none, as one built by hand has, unless it says.
export interface MockHost {
  account: MockAccount;
  install?: () => Promise<void>;
  port?: number;
  page?: string;
  paceMs?: number;
  old?: boolean;
  skills?: MockSyncedSkills;
  version?: string;
}
