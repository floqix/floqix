import type { PretendAccount } from '../pretendAccount.main.ts';

// A stand-in for a host, as its host server knows it (see PretendHostServer): whether Claude
// is signed in there (account); the port that claude there waits at for the browser to come
// back from its page (port), free on this computer unless a test takes it; the page it opens
// in a browser, unless it's claude's own (page); how long it takes to answer a request, in
// ms (paceMs); and whether its container is from before the host server could hand on the
// pages claude opens (old).
export interface PretendHost {
  account: PretendAccount;
  port: number;
  page?: string;
  paceMs?: number;
  old?: boolean;
}
