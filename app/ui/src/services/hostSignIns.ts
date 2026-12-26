// Signing Claude in on each host the app has (see Host in bridge.ts), for what shows it:
// Add a container, Add a host and Reconnect, once they've reached one, a chat that finds
// Claude signed out there, and the Hosts page, where a host's own page names the account
// (accountOf). A host whose host server can't say how it is counts as unhealthy while Claude
// can't work there (canWorkOn, see HostAvailability). Installing Claude Code, which a new
// container comes without, comes first. The main process does both itself (see HostSignIns
// in hostSignIns.main.ts), and says how each stands, then each time one moves on, which this
// keeps for the page. So every part of the page that shows a host's sign-in shows the same
// one, and you can start it in one and finish it in another.
//
// One HostSignIns keeps it for the whole page, a service that components are handed rather
// than import: renderer.tsx makes it as the page loads and provides it
// (HostSignIns.Context), and a component that signs Claude in gets it with
// HostSignIns.useHostSignIns.
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import type { SignInState, SignInWay } from '@/lib/bridge';

export class HostSignIns {
  // Hands the one HostSignIns down from renderer.tsx to every part of the page. It holds
  // null outside it, where there's none.
  static readonly Context = createContext<HostSignIns | null>(null);

  // Where each host's sign-in has got to, as the main process last said, by the host's ID.
  private readonly states = new Map<number, SignInState>();
  // The hosts on which Claude can't work, as claude there last said: Claude Code isn't
  // installed there, or Claude isn't signed in.
  private readonly notWorking = new Set<number>();
  // The account Claude is signed in to on each host, by the host's ID, as claude there last
  // said, where it named one.
  private readonly accounts = new Map<number, string>();
  private readonly listeners = new Set<() => void>();
  private readonly signedInListeners = new Set<(id: number, account: string | undefined) => void>();
  // Goes up with each change, for React to tell one state from the next.
  private version = 0;

  // Follows what the main process says of each sign-in, from the moment the page loads.
  constructor() {
    window.hosts.onSignIn(this.take);
    void window.hosts.signIns().then((states) => {
      for (const [id, state] of states) if (!this.states.has(id)) this.keep(id, state);
      this.changed();
    });
  }

  // The HostSignIns that renderer.tsx made, for a component that signs Claude in on a host,
  // which draws again each time a sign-in moves on.
  static useHostSignIns(): HostSignIns {
    const signIns = HostSignIns.useProvided();
    useSyncExternalStore(signIns.subscribe, signIns.getVersion);
    return signIns;
  }

  // Calls onSignedIn, the one of the component's latest render, each time Claude has just
  // been signed in on the host whose ID is id, for a component that goes on then, such as a
  // chat on it, with the account's email address when claude names one. A check that finds
  // it signed in already doesn't count.
  static useOnSignedIn(id: number | undefined, onSignedIn: (account: string | undefined) => void) {
    const signIns = HostSignIns.useProvided();
    const latest = useRef(onSignedIn);
    useLayoutEffect(() => {
      latest.current = onSignedIn;
    });
    useEffect(() => {
      const listener = (signedIn: number, account: string | undefined) => {
        if (signedIn === id) latest.current(account);
      };
      signIns.signedInListeners.add(listener);
      return () => {
        signIns.signedInListeners.delete(listener);
      };
    }, [signIns, id]);
  }

  private static useProvided(): HostSignIns {
    const signIns = useContext(HostSignIns.Context);
    if (!signIns) throw new Error('Found no HostSignIns.Context above the component (see renderer.tsx).');
    return signIns;
  }

  // Where signing Claude in on the host whose ID is id has got to, or undefined when
  // nothing has asked yet (see check).
  stateOf(id: number): SignInState | undefined {
    return this.states.get(id);
  }

  // Whether Claude can work on the host whose ID is id: Claude Code is installed there, and
  // Claude is signed in. While claude there is asked again, that's as it last said, and until
  // it has said for the first time, it counts as able to.
  canWorkOn(id: number) {
    return !this.notWorking.has(id);
  }

  // The email address of the account that Claude is signed in to on the host whose ID is id, or
  // undefined while it's signed in to none, or claude there named none. While claude there is
  // asked again, that's as it last said.
  accountOf(id: number) {
    return this.accounts.get(id);
  }

  // Asks claude on the host whose ID is id whether it's signed in, unless it's being
  // installed or signed in now. What it said last time counts no more until it has answered.
  check(id: number) {
    this.checkingAgain(id);
    void window.hosts.checkSignIn(id);
  }

  // Installs Claude Code on the host whose ID is id, unless it's there already, and then asks
  // claude whether it's signed in, as check does.
  install(id: number) {
    // Where it's known to be missing, it's installed at once, with nothing to ask first.
    if (this.states.get(id)?.step !== 'not-installed') this.checkingAgain(id);
    void window.hosts.installClaude(id);
  }

  // Opens claude's page in your browser, to sign it in on the host whose ID is id: the one
  // that sends the browser back by itself, or the one that shows a code (way). Asked again,
  // it opens the page again.
  signIn(id: number, way: SignInWay) {
    void window.hosts.signIn(id, way);
  }

  // Gives claude on the host whose ID is id the code its page showed you.
  giveCode(id: number, code: string) {
    void window.hosts.giveSignInCode(id, code);
  }

  // What claude on the host whose ID is id said last time of its sign-in counts no more, as
  // it's about to be asked again, or for the first time.
  private checkingAgain(id: number) {
    const last = this.states.get(id)?.step;
    if (last !== undefined && last !== 'signed-in' && last !== 'signed-out' && last !== 'not-installed') return;
    this.keep(id, { step: 'checking' });
    this.changed();
  }

  // Keeps where the sign-in on the host whose ID is id has got to (state).
  private keep(id: number, state: SignInState) {
    this.states.set(id, state);
    if (state.step === 'checking') return;
    if (state.step === 'signed-in') this.notWorking.delete(id);
    else this.notWorking.add(id);
    if (state.step === 'signed-in' && state.account !== undefined) this.accounts.set(id, state.account);
    else this.accounts.delete(id);
  }

  // What the main process says of the sign-in on the host whose ID is id: where it is now.
  // Claude has just been signed in once a sign-in has finished, and also once Claude Code has
  // been installed where its sign-in was kept.
  private readonly take = (id: number, state: SignInState) => {
    const last = this.states.get(id)?.step;
    this.keep(id, state);
    this.changed();
    if (state.step !== 'signed-in' || (last !== 'finishing' && last !== 'installing')) return;
    for (const listener of this.signedInListeners) listener(id, state.account);
  };

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private readonly getVersion = () => this.version;

  private changed() {
    this.version++;
    for (const listener of this.listeners) listener();
  }
}
