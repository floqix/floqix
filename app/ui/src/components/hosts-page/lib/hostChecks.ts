// Everything that's checked of a host, for its page to show, one by one and always in the same
// order (HostCheck), from what the app knows of the host: whether it can reach it, what the
// health checks there found (see HostHealth), and where Claude's sign-in there stands (see
// HostSignIns). Its tests run it in Node, which finds our files by their paths, with .ts.
//
// The host servers that are out there say more or less of their checks, and this goes by what
// each does say. One from before the health checks says nothing of them, and one from before it
// said what each found says only which of them fail. Of both, Claude Code and Claude's sign-in
// are as the app found them itself.
import type { ApiCheckResult, DiskCheckResult, HealthCheckResult, HostHealth, MemoryCheckResult } from '../../../lib/bridge.ts';
import { FigureFormat } from '../../../lib/figureFormat.ts';
import { HostLine } from '../../../lib/hostLine.ts';
import type { HostCheck } from './interfaces/HostCheck.ts';
import type { HostListing } from './interfaces/HostListing.ts';

// What came of one thing that's checked, for its line on the page.
type Finding = Omit<HostCheck, 'name' | 'group'>;

// Where Claude's sign-in on a host stands, as the app last heard: the step it's at, and the
// account Claude is signed in to, each undefined until the app has heard.
type SignIn = { step?: string; account?: string };

export class HostChecks {
  // What's said of a check that wasn't run, and of one that runs for the first time.
  private static readonly NOT_CHECKED: Finding = { state: 'pending', result: 'Not checked' };
  private static readonly CHECKING: Finding = { state: 'running', result: 'Checking' };

  // The checks whose results this app has a line for.
  private static readonly KNOWN: string[] = ['claude-code', 'sign-in', 'api', 'disk', 'memory', 'process'];

  private readonly listing: HostListing;
  private readonly health: HostHealth | undefined;
  private readonly signInNow: SignIn;

  private constructor(listing: HostListing, signInNow: SignIn, health?: HostHealth) {
    this.listing = listing;
    this.health = health;
    this.signInNow = signInNow;
  }

  // What's checked of the host that listing is of, from how it is (health), once the app has
  // heard, and where Claude's sign-in there stands (signIn).
  static of(listing: HostListing, health?: HostHealth, signIn: SignIn = {}): HostCheck[] {
    return new HostChecks(listing, signIn, health).all();
  }

  // What the host server of a host with health is too old to say, once it has answered: anything
  // of its health checks, or what each of them found.
  static unsaidBy(health?: HostHealth): 'checks' | 'results' | undefined {
    if (health?.status !== 'healthy' && health?.status !== 'unhealthy' && health?.status !== 'unknown') return undefined;
    if (health.checkedAt === undefined) return health.checking ? undefined : 'checks';
    return health.results ? undefined : 'results';
  }

  // The local machine needs no connection, and its memory isn't checked, as only Linux says how
  // much is left.
  private all(): HostCheck[] {
    const local = this.listing.kind === 'local';
    return [
      ...(local ? [] : [{ name: 'Connection', group: 'Floqix' as const, ...this.connection() }]),
      { name: 'Host server', group: 'Floqix', ...this.hostServer() },
      { name: 'Claude Code', group: 'Claude', ...this.claudeCode() },
      { name: 'Sign-in', group: 'Claude', ...this.signIn() },
      { name: 'Claude API', group: 'Claude', ...this.claudeApi() },
      { name: 'Disk', group: 'Machine', ...this.disk() },
      ...(local ? [] : [{ name: 'Memory', group: 'Machine' as const, ...this.memory() }]),
      { name: 'Processes', group: 'Machine', ...this.processes() },
      ...this.unknown(),
    ];
  }

  private connection(): Finding {
    const { host, kind, status } = this.listing;
    const throughDocker = host?.reach !== undefined && HostLine.isLocalMachine(host.reach);
    if (status === 'connecting') return { state: 'running', result: 'Connecting' };
    if (status !== 'offline') return { state: 'found', result: throughDocker ? 'Connected through Docker' : 'Connected over SSH' };
    if (kind === 'ssh' && host?.reach === undefined) {
      return { state: 'failed', result: 'Never set up', help: 'It was added before Floqix could set up an SSH host, which Reconnect does.', reconnects: true };
    }
    const failed = { state: 'failed', why: this.health?.whyOffline, reconnects: true } as const;
    if (throughDocker) {
      return { ...failed, result: "Can't connect through Docker", help: 'Check that Docker is running. Floqix keeps trying. If the container is stopped or gone, Reconnect starts it again.' };
    }
    const help =
      kind === 'ssh'
        ? "Check that it's on and connected to the network. Floqix keeps trying. If its host server is gone or its address has changed, Reconnect goes through the steps that added it again."
        : 'Check that the machine it runs on is on and connected to the network. Floqix keeps trying. If the container is gone or its address has changed, Reconnect goes through the steps that added it again.';
    return { ...failed, result: `Can't connect to ${host?.address}`, help };
  }

  private hostServer(): Finding {
    const { kind, said } = this.listing;
    if (kind === 'local') {
      if (this.isReached()) return { state: 'found', result: 'Runs as part of Floqix' };
      return { state: 'failed', result: 'No answer', why: this.health?.whyOffline, help: 'It runs as part of Floqix. If this goes on, restart Floqix.' };
    }
    if (!this.isReached()) return HostChecks.NOT_CHECKED;
    return { state: 'found', result: said?.version ? `Version ${said.version}, answering` : 'Answering' };
  }

  private claudeCode(): Finding {
    if (!this.isReached()) return HostChecks.NOT_CHECKED;
    if (this.lacksClaudeCode()) return this.notInstalled();
    const result = this.resultOf('claude-code');
    if (result?.problem) return { ...HostChecks.failedAs(result), help: `To see more, run claude auth status in a terminal${this.there()}.` };
    if (result) return { state: 'found', result: 'Installed' };
    if (this.health?.results) return HostChecks.NOT_CHECKED;
    return this.isSignInKnown() ? { state: 'found', result: 'Installed' } : HostChecks.CHECKING;
  }

  private notInstalled(): Finding {
    const missing = { state: 'failed', result: 'Not installed' } as const;
    if (this.listing.kind === 'local') return { ...missing, help: 'Install Claude Code on your local machine, and Floqix finds it by itself.' };
    return { ...missing, help: 'Reconnect installs it, and then signs Claude in.', reconnects: true };
  }

  private signIn(): Finding {
    if (!this.isReached() || this.lacksClaudeCode()) return HostChecks.NOT_CHECKED;
    const result = this.resultOf('sign-in');
    if (result?.problem) return this.signedOut();
    if (this.health?.signInRefused) return this.signInRefused();
    if (result) return this.signedIn();
    if (this.health?.results) return HostChecks.NOT_CHECKED;
    if (!this.isSignInKnown()) return HostChecks.CHECKING;
    return this.signInNow.step === 'signed-in' ? this.signedIn() : this.signedOut();
  }

  private signedIn(): Finding {
    const { account } = this.signInNow;
    return { state: 'found', result: account ? `Signed in as ${account}` : 'Signed in' };
  }

  private signedOut(): Finding {
    const signedOut = { state: 'failed', result: 'Signed out' } as const;
    if (this.listing.kind === 'local') return { ...signedOut, help: 'Run claude in a terminal, and sign in with /login.' };
    return { ...signedOut, help: 'Reconnect signs Claude in, in your browser.', reconnects: true };
  }

  private signInRefused(): Finding {
    const refused = { state: 'failed', result: 'Refused by Anthropic' } as const;
    if (this.listing.kind === 'local') return { ...refused, help: "Claude can't answer here until it's signed in again. Run claude in a terminal, and sign in with /login." };
    return { ...refused, help: "Claude can't answer here until it's signed in again. Reconnect does that, in your browser.", reconnects: true };
  }

  // Whether the host can connect to the server that Claude there uses. It isn't checked until
  // Claude is signed in, nor where Claude goes through something that the check doesn't, such as
  // another provider.
  private claudeApi(): Finding {
    if (!this.isReached()) return HostChecks.NOT_CHECKED;
    const result = this.health?.results?.find(HostChecks.isApi);
    if (result?.problem) {
      const its = this.listing.kind === 'local' ? 'your' : 'its';
      return { ...HostChecks.failedAs(result), help: `Check ${its} internet connection, and any firewall or proxy between it and ${result.hostname}.` };
    }
    if (result) return { state: 'found', result: `${result.hostname} accepts connections` };
    const signIn = this.signIn();
    if (this.health?.results) return signIn.state === 'found' ? { state: 'pending', result: "Not checked, as Claude doesn't connect to Anthropic directly" } : HostChecks.NOT_CHECKED;
    // Where the host server says only that something of Claude's fails, it's this one while the
    // rest of it is well.
    return this.isFailing('claude') && signIn.state !== 'found' ? HostChecks.NOT_CHECKED : this.verdictOn('claude');
  }

  private disk(): Finding {
    const result = this.health?.results?.find(HostChecks.isDisk);
    if (!result) return this.verdictOn('disk');
    const { folder, free, total, problem } = result;
    const room = free !== undefined && total !== undefined ? { free, total } : undefined;
    const howFull = room ? `${FigureFormat.bytes(room.free)} free of ${FigureFormat.bytes(room.total)}` : 'Has room';
    if (!problem) return { state: 'found', result: howFull, room };
    if (problem === 'low-space' && room) {
      return { state: 'failed', result: howFull, room, help: `Claude needs at least 1 GB free in ${folder}. Free some space on that disk: it's checked again every minute.` };
    }
    if (problem === 'low-inodes') {
      return { ...HostChecks.failedAs(result), help: "That disk has room, but can't hold many more files. Delete some that you don't need: it's checked again every minute." };
    }
    return { ...HostChecks.failedAs(result), help: "Claude and the host server keep their files on it. It's checked again every minute." };
  }

  private memory(): Finding {
    const result = this.health?.results?.find(HostChecks.isMemory);
    if (!result) return this.verdictOn('memory');
    const { available, total, problem } = result;
    const howFull = { result: `${FigureFormat.bytes(available)} available of ${FigureFormat.bytes(total)}`, room: { free: available, total } };
    if (!problem) return { state: 'found', ...howFull };
    const more = this.listing.kind === 'container' ? ', or give the container more memory' : '';
    return { state: 'failed', ...howFull, help: `Claude needs at least 256 MB. Stop something that runs there${more}.` };
  }

  private processes(): Finding {
    const result = this.resultOf('process');
    if (!result) return this.verdictOn('process');
    if (!result.problem) return { state: 'found', result: 'New ones start and exit' };
    const machine = { local: 'Your local machine', container: 'The machine it runs on', ssh: 'It' }[this.listing.kind];
    return { ...HostChecks.failedAs(result), help: `${machine} may be overloaded, or one of its disks may not respond. If this goes on, restart it, which stops the sessions there.` };
  }

  // What a newer host server checks that this app has no line for, while it fails, so that the
  // page always says what's wrong.
  private unknown(): HostCheck[] {
    const failed = (this.health?.results ?? []).filter(({ check, problem }) => problem !== undefined && !HostChecks.KNOWN.includes(check));
    return failed.map((result) => ({ name: HostChecks.sentence(result.check), group: 'Machine', ...HostChecks.failedAs(result) }));
  }

  // What the check found on the host that its host server calls check, once it has said.
  private resultOf(check: string) {
    return this.health?.results?.find((result) => result.check === check);
  }

  // Whether result is what the api check found, which names the server it connects to.
  private static isApi(result: HealthCheckResult): result is ApiCheckResult {
    return result.check === 'api';
  }

  // Whether result is what the disk check found, with how much room there is.
  private static isDisk(result: HealthCheckResult): result is DiskCheckResult {
    return result.check === 'disk';
  }

  // Whether result is what the memory check found, with how much of it is available.
  private static isMemory(result: HealthCheckResult): result is MemoryCheckResult {
    return result.check === 'memory';
  }

  // Whether the check of a host server fails that it calls name, where that's all it says of it,
  // or why the page doesn't know.
  private verdictOn(name: string): Finding {
    if (!this.isReached() || this.health?.results) return HostChecks.NOT_CHECKED;
    if (this.isFirstRound()) return HostChecks.CHECKING;
    if (this.health?.checkedAt === undefined) return HostChecks.NOT_CHECKED;
    return this.isFailing(name) ? { state: 'failed', result: 'Failed' } : { state: 'found', result: 'Passed' };
  }

  private isFailing(name: string) {
    return this.health?.failed.includes(name) ?? false;
  }

  // Whether there's no Claude Code there, as the host's own checks found, or where its host
  // server doesn't say what they found, as the app did.
  private lacksClaudeCode() {
    if (this.health?.results) return this.resultOf('claude-code')?.problem === 'not-installed';
    return this.signInNow.step === 'not-installed' || this.signInNow.step === 'installing';
  }

  // Whether the app has heard itself how Claude's sign-in there stands. What it heard before may
  // no longer hold while the host's first checks run, so it waits for them.
  private isSignInKnown() {
    const { step } = this.signInNow;
    return !this.isFirstRound() && step !== undefined && step !== 'checking';
  }

  // Whether the app can reach the host now, so that something there can be checked.
  private isReached() {
    return this.listing.status !== 'offline' && this.listing.status !== 'connecting';
  }

  // Whether the first health checks since the app connected to the host haven't ended yet.
  private isFirstRound() {
    return this.listing.status === 'checking' || (this.health?.checkedAt === undefined && this.health?.checking === true);
  }

  // Where a terminal has to be to run something on the host, which on the local machine goes
  // without saying.
  private there() {
    return this.listing.kind === 'local' ? '' : ' there';
  }

  // What a check that failed comes to, with why in the host server's words.
  private static failedAs({ why }: HealthCheckResult): Finding {
    return { state: 'failed', result: HostChecks.sentence(why ?? 'failed') };
  }

  // text with its first letter capitalized.
  private static sentence(text: string) {
    return text.charAt(0).toUpperCase() + text.slice(1);
  }
}
