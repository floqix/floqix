import type { MockAccount } from '../mockAccount.main.ts';
import type { MockSyncedSkills } from '../mockSyncedSkills.main.ts';

// A mock of a host, as its host server knows it (see MockHostServer): whether Claude is
// signed in there (account); the port that claude there waits at for the browser to come
// back from its page, when a test picks it, rather than claude as it opens the page (port);
// the page it opens in a browser, unless it's claude's own (page); how long it takes to
// answer a request, in ms (paceMs); and whether its container is from before the host
// server could hand on the pages claude opens, read those Claude makes, give a fork its
// worktree, or have synced skills (old); and the skills synced to it, from one connection
// to the next (skills).
export interface MockHost {
  account: MockAccount;
  port?: number;
  page?: string;
  paceMs?: number;
  old?: boolean;
  skills?: MockSyncedSkills;
}
