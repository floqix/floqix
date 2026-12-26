import { useState, useSyncExternalStore } from 'react';
import type { SignInState, SignInWay } from '@/lib/bridge';
import { HostSignIns } from '@/services/hostSignIns';
import { DemoHosts } from './demoHosts';

// Claude's sign-in on each of the demo's hosts, for the app's own ClaudeSignInPanel, with nothing
// signed in for real: Claude Code is installed on each, Claude is signed in on each but the one
// whose sign-in was rejected, and signing in there goes on by itself after a moment, as no
// browser opens.
export class DemoSignIns extends HostSignIns {
  private static readonly ACCOUNT = 'you@example.com';

  // How long each step takes that goes on by itself, in ms.
  private static readonly TAKES: Partial<Record<SignInState['step'], number>> = { checking: 700, opening: 600, browser: 2500, finishing: 900 };

  private readonly rejected = new Set(DemoHosts.ALL.filter((host) => host.fault === 'sign-in-rejected').map((host) => host.id));
  private readonly now = new Map<number, SignInState>();
  // What each host is going through, as something else asked of it ends that.
  private readonly underWay = new Map<number, SignInState[]>();
  private readonly followers = new Set<() => void>();
  private changes = 0;

  // The sign-ins of the demo that calls it, made once for it, which draws it again each time one
  // of them moves on.
  static useDemoSignIns() {
    const [signIns] = useState(() => new DemoSignIns());
    useSyncExternalStore(signIns.follow, signIns.changesSoFar);
    return signIns;
  }

  override stateOf(id: number) {
    return this.now.get(id);
  }

  override check(id: number) {
    void this.goThrough(id, [{ step: 'checking' }, this.rejected.has(id) ? { step: 'signed-out' } : DemoSignIns.signedIn()]);
  }

  // Claude Code is there already, so it only asks whether Claude is signed in.
  override install(id: number) {
    this.check(id);
  }

  override signIn(id: number, way: SignInWay) {
    if (way === 'code') void this.goThrough(id, [{ step: 'opening' }, { step: 'code' }]);
    else void this.goThrough(id, [{ step: 'opening' }, { step: 'browser' }, { step: 'finishing' }, DemoSignIns.signedIn()]);
  }

  override giveCode(id: number) {
    void this.goThrough(id, [{ step: 'finishing' }, DemoSignIns.signedIn()]);
  }

  private static signedIn(): SignInState {
    return { step: 'signed-in', account: DemoSignIns.ACCOUNT };
  }

  // Takes the host whose ID is id through states, one after another, unless something else is
  // asked of it meanwhile.
  private async goThrough(id: number, states: SignInState[]) {
    this.underWay.set(id, states);
    for (const state of states) {
      if (this.underWay.get(id) !== states) return;
      if (state.step === 'signed-in') this.rejected.delete(id);
      this.now.set(id, state);
      this.changes++;
      for (const follower of this.followers) follower();
      await new Promise((resolve) => setTimeout(resolve, DemoSignIns.TAKES[state.step] ?? 0));
    }
  }

  private readonly follow = (follower: () => void) => {
    this.followers.add(follower);
    return () => {
      this.followers.delete(follower);
    };
  };

  private readonly changesSoFar = () => this.changes;
}
