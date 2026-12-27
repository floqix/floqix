// Everything that's checked of a host, for its page to show, one by one and always in the same
// order (HostCheck), from what the app knows of the host: whether it can reach it, what the
// health checks there found (see HostHealth), and where Claude's sign-in there stands (see
// HostSignIns). Its tests run it in Node, which finds our files by their paths, with .ts.
//
// The host servers that are out there say more or less of their checks, and this goes by what
// each does say. One from before the health checks says nothing of them, and one from before it
// said what each found says only which of them fail. Of both, Claude Code and Claude's sign-in
// are as the app found them itself.
import { Availabilities } from '../../../lib/availability/availabilities.ts';
import type { ApiCheckResult, DiskCheckResult, HealthCheckResult, HostHealth, MemoryCheckResult } from '../../../lib/bridge.ts';
import { FigureFormat } from '../../../lib/figureFormat.ts';
import { HostLine } from '../../../lib/hostLine.ts';
import { SetupStepStates } from '../../../lib/setup-step-state/setupStepStates.ts';
import { ClaudeGroup } from './check-group/claudeGroup.ts';
import { FloqixGroup } from './check-group/floqixGroup.ts';
import { MachineGroup } from './check-group/machineGroup.ts';
import type { HostCheck } from './interfaces/HostCheck.ts';
import type { HostFinding } from './interfaces/HostFinding.ts';
import type { HostListing } from './interfaces/HostListing.ts';
import { ContainerKind } from './listing-kind/containerKind.ts';
import { LocalMachineKind } from './listing-kind/localMachineKind.ts';
import { SshHostKind } from './listing-kind/sshHostKind.ts';
import { ChecksUnsaid } from './unsaid-by-host-server/checksUnsaid.ts';
import { ResultsUnsaid } from './unsaid-by-host-server/resultsUnsaid.ts';

// Where Claude's sign-in on a host stands, as the app last heard: the step it's at, and the
// account Claude is signed in to, each undefined until the app has heard.
type SignIn = { step?: string; account?: string };

export class HostChecks {
  // What's said of a check that wasn't run, and of one that runs for the first time.
  private static readonly NOT_CHECKED: HostFinding = { state: SetupStepStates.PENDING, result: 'Not checked' };
  private static readonly CHECKING: HostFinding = { state: SetupStepStates.RUNNING, result: 'Checking' };

  // The checks whose results this app has a line for.
  private static readonly KNOWN: string[] = ['claude-code', 'sign-in', 'api', 'disk', 'memory', 'process'];

  private readonly listing: HostListing;
  private readonly health?: HostHealth;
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
  // of its health checks, or what each of them found (see UnsaidByHostServer), or nothing when
  // it says all.
  static unsaidBy(health?: HostHealth) {
    if (health?.status !== 'healthy' && health?.status !== 'unhealthy' && health?.status !== 'unknown') return undefined;
    if (health.checkedAt === undefined) return health.checking ? undefined : new ChecksUnsaid();
    return health.results ? undefined : new ResultsUnsaid();
  }

  // The local machine needs no connection, and its memory isn't checked, as only Linux says how
  // much is left.
  private all(): HostCheck[] {
    const local = this.isLocal();
    return [
      ...(local ? [] : [{ name: 'Connection', group: FloqixGroup.GROUP, ...this.connection() }]),
      { name: 'Host server', group: FloqixGroup.GROUP, ...this.hostServer() },
      { name: 'Claude Code', group: ClaudeGroup.GROUP, ...this.claudeCode() },
      { name: 'Sign-in', group: ClaudeGroup.GROUP, ...this.signIn() },
      { name: 'Claude API', group: ClaudeGroup.GROUP, ...this.claudeApi() },
      { name: 'Disk', group: MachineGroup.GROUP, ...this.disk() },
      ...(local ? [] : [{ name: 'Memory', group: MachineGroup.GROUP, ...this.memory() }]),
      { name: 'Processes', group: MachineGroup.GROUP, ...this.processes() },
      ...this.unknown(),
    ];
  }

  private connection(): HostFinding {
    const { host, kind, status } = this.listing;
    const throughDocker = host?.reach !== undefined && HostLine.isLocalMachine(host.reach);
    if (status === Availabilities.CONNECTING) return { state: SetupStepStates.RUNNING, result: 'Connecting' };
    if (status !== Availabilities.OFFLINE) return { state: SetupStepStates.FOUND, result: throughDocker ? 'Connected through Docker' : 'Connected over SSH' };
    if (kind instanceof SshHostKind && host?.reach === undefined) {
      return { state: SetupStepStates.FAILED, result: 'Never set up', help: 'It was added before Floqix could set up an SSH host, which Reconnect does.', reconnects: true };
    }
    const failed = { state: SetupStepStates.FAILED, why: this.health?.whyOffline, reconnects: true };
    if (throughDocker) {
      return { ...failed, result: "Can't connect through Docker", help: 'Check that Docker is running. Floqix keeps trying. If the container is stopped or gone, Reconnect starts it again.' };
    }
    const help =
      kind instanceof SshHostKind
        ? "Check that it's on and connected to the network. Floqix keeps trying. If its host server is gone or its address has changed, Reconnect goes through the steps that added it again."
        : 'Check that the machine it runs on is on and connected to the network. Floqix keeps trying. If the container is gone or its address has changed, Reconnect goes through the steps that added it again.';
    return { ...failed, result: `Can't connect to ${host?.address}`, help };
  }

  private hostServer(): HostFinding {
    const { said } = this.listing;
    if (this.isLocal()) {
      if (this.isReached()) return { state: SetupStepStates.FOUND, result: 'Runs as part of Floqix' };
      return { state: SetupStepStates.FAILED, result: 'No answer', why: this.health?.whyOffline, help: 'It runs as part of Floqix. If this goes on, restart Floqix.' };
    }
    if (!this.isReached()) return HostChecks.NOT_CHECKED;
    return { state: SetupStepStates.FOUND, result: said?.version ? `Version ${said.version}, answering` : 'Answering' };
  }

  private claudeCode(): HostFinding {
    if (!this.isReached()) return HostChecks.NOT_CHECKED;
    if (this.lacksClaudeCode()) return this.notInstalled();
    const result = this.resultOf('claude-code');
    if (result?.problem) return { ...HostChecks.failedAs(result), help: `To see more, run claude auth status in a terminal${this.there()}.` };
    if (result) return { state: SetupStepStates.FOUND, result: 'Installed' };
    if (this.health?.results) return HostChecks.NOT_CHECKED;
    return this.isSignInKnown() ? { state: SetupStepStates.FOUND, result: 'Installed' } : HostChecks.CHECKING;
  }

  private notInstalled(): HostFinding {
    const missing = { state: SetupStepStates.FAILED, result: 'Not installed' };
    if (this.isLocal()) return { ...missing, help: 'Install Claude Code on your local machine, and Floqix finds it by itself.' };
    return { ...missing, help: 'Reconnect installs it, and then signs Claude in.', reconnects: true };
  }

  private signIn(): HostFinding {
    if (!this.isReached() || this.lacksClaudeCode()) return HostChecks.NOT_CHECKED;
    const result = this.resultOf('sign-in');
    if (result?.problem) return this.signedOut();
    if (this.health?.signInRefused) return this.signInRefused();
    if (result) return this.signedIn();
    if (this.health?.results) return HostChecks.NOT_CHECKED;
    if (!this.isSignInKnown()) return HostChecks.CHECKING;
    return this.signInNow.step === 'signed-in' ? this.signedIn() : this.signedOut();
  }

  private signedIn(): HostFinding {
    const { account } = this.signInNow;
    return { state: SetupStepStates.FOUND, result: account ? `Signed in as ${account}` : 'Signed in' };
  }

  private signedOut(): HostFinding {
    const signedOut = { state: SetupStepStates.FAILED, result: 'Signed out' };
    if (this.isLocal()) return { ...signedOut, help: 'Run claude in a terminal, and sign in with /login.' };
    return { ...signedOut, help: 'Reconnect signs Claude in, in your browser.', reconnects: true };
  }

  private signInRefused(): HostFinding {
    const refused = { state: SetupStepStates.FAILED, result: 'Refused by Anthropic' };
    if (this.isLocal()) return { ...refused, help: "Claude can't answer here until it's signed in again. Run claude in a terminal, and sign in with /login." };
    return { ...refused, help: "Claude can't answer here until it's signed in again. Reconnect does that, in your browser.", reconnects: true };
  }

  // Whether the host can connect to the server that Claude there uses. It isn't checked until
  // Claude is signed in, nor where Claude goes through something that the check doesn't, such as
  // another provider.
  private claudeApi(): HostFinding {
    if (!this.isReached()) return HostChecks.NOT_CHECKED;
    const result = this.health?.results?.find(HostChecks.isApi);
    if (result?.problem) {
      const its = this.isLocal() ? 'your' : 'its';
      return { ...HostChecks.failedAs(result), help: `Check ${its} internet connection, and any firewall or proxy between it and ${result.hostname}.` };
    }
    if (result) return { state: SetupStepStates.FOUND, result: `${result.hostname} accepts connections` };
    const signIn = this.signIn();
    if (this.health?.results) return signIn.state === SetupStepStates.FOUND ? { state: SetupStepStates.PENDING, result: "Not checked, as Claude doesn't connect to Anthropic directly" } : HostChecks.NOT_CHECKED;
    // Where the host server says only that something of Claude's fails, it's this one while the
    // rest of it is well.
    return this.isFailing('claude') && signIn.state !== SetupStepStates.FOUND ? HostChecks.NOT_CHECKED : this.verdictOn('claude');
  }

  private disk(): HostFinding {
    const result = this.health?.results?.find(HostChecks.isDisk);
    if (!result) return this.verdictOn('disk');
    const { folder, free, total, problem } = result;
    const room = free !== undefined && total !== undefined ? { free, total } : undefined;
    const howFull = room ? `${FigureFormat.bytes(room.free)} free of ${FigureFormat.bytes(room.total)}` : 'Has room';
    if (!problem) return { state: SetupStepStates.FOUND, result: howFull, room };
    if (problem === 'low-space' && room) {
      return { state: SetupStepStates.FAILED, result: howFull, room, help: `Claude needs at least 1 GB free in ${folder}. Free some space on that disk: it's checked again every minute.` };
    }
    if (problem === 'low-inodes') {
      return { ...HostChecks.failedAs(result), help: "That disk has room, but can't hold many more files. Delete some that you don't need: it's checked again every minute." };
    }
    return { ...HostChecks.failedAs(result), help: "Claude and the host server keep their files on it. It's checked again every minute." };
  }

  private memory(): HostFinding {
    const result = this.health?.results?.find(HostChecks.isMemory);
    if (!result) return this.verdictOn('memory');
    const { available, total, problem } = result;
    const howFull = { result: `${FigureFormat.bytes(available)} available of ${FigureFormat.bytes(total)}`, room: { free: available, total } };
    if (!problem) return { state: SetupStepStates.FOUND, ...howFull };
    const more = this.listing.kind instanceof ContainerKind ? ', or give the container more memory' : '';
    return { state: SetupStepStates.FAILED, ...howFull, help: `Claude needs at least 256 MB. Stop something that runs there${more}.` };
  }

  private processes(): HostFinding {
    const result = this.resultOf('process');
    if (!result) return this.verdictOn('process');
    if (!result.problem) return { state: SetupStepStates.FOUND, result: 'New ones start and exit' };
    const machine = this.listing.kind.machineWords();
    return { ...HostChecks.failedAs(result), help: `${machine} may be overloaded, or one of its disks may not respond. If this goes on, restart it, which stops the sessions there.` };
  }

  // What a newer host server checks that this app has no line for, while it fails, so that the
  // page always says what's wrong.
  private unknown(): HostCheck[] {
    const failed = (this.health?.results ?? []).filter(({ check, problem }) => problem !== undefined && !HostChecks.KNOWN.includes(check));
    return failed.map((result) => ({ name: HostChecks.sentence(result.check), group: MachineGroup.GROUP, ...HostChecks.failedAs(result) }));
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
  private verdictOn(name: string): HostFinding {
    if (!this.isReached() || this.health?.results) return HostChecks.NOT_CHECKED;
    if (this.isFirstRound()) return HostChecks.CHECKING;
    if (this.health?.checkedAt === undefined) return HostChecks.NOT_CHECKED;
    return this.isFailing(name) ? { state: SetupStepStates.FAILED, result: 'Failed' } : { state: SetupStepStates.FOUND, result: 'Passed' };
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
    return this.listing.status !== Availabilities.OFFLINE && this.listing.status !== Availabilities.CONNECTING;
  }

  // Whether the first health checks since the app connected to the host haven't ended yet.
  private isFirstRound() {
    return this.listing.status === Availabilities.CHECKING || (this.health?.checkedAt === undefined && this.health?.checking === true);
  }

  // Where a terminal has to be to run something on the host, which on the local machine goes
  // without saying.
  private there() {
    return this.isLocal() ? '' : ' there';
  }

  // Whether the host is the local machine.
  private isLocal() {
    return this.listing.kind instanceof LocalMachineKind;
  }

  // What a check that failed comes to, with why in the host server's words.
  private static failedAs({ why }: HealthCheckResult): HostFinding {
    return { state: SetupStepStates.FAILED, result: HostChecks.sentence(why ?? 'failed') };
  }

  // text with its first letter capitalized.
  private static sentence(text: string) {
    return text.charAt(0).toUpperCase() + text.slice(1);
  }
}
