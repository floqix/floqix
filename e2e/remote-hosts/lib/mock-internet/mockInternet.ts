import { Protocol } from '../../../../app/host/src/protocol/protocol.ts';
import { Wait } from '../../../lib/app/wait.ts';
import { AddressAnswer } from './dns-server/dns-answers/addressAnswer.ts';
import { RealDnsAnswer } from './dns-server/dns-answers/realDnsAnswer.ts';
import { UnknownNameAnswer } from './dns-server/dns-answers/unknownNameAnswer.ts';
import { DnsServer } from './dns-server/dnsServer.ts';
import type { Fault } from './faults/fault.ts';
import { ClaudeCodeSite } from './sites/claudeCodeSite.ts';
import { DownloadMirror } from './sites/downloadMirror.ts';
import { FloqixSite } from './sites/floqixSite.ts';
import { ImageRegistry } from './sites/imageRegistry.ts';
import { MockClaudeServer } from './sites/mock-claude-server/mockClaudeServer.ts';
import { RealSite } from './sites/realSite.ts';
import type { Site } from './sites/site.ts';
import type { SiteRequest } from './web-server/siteRequest.ts';
import { WebServer } from './web-server/webServer.ts';

// The internet as a test's hosts see it, whose DNS server and web server are the runner's,
// at address: the real one, but for the sites that are mocks here, floqix.com, ghcr.io and
// Anthropic's, those that it mirrors, which Claude Code and Node.js are downloaded from, and
// those that something is wrong with for now (breakDown). A host is set up as any other, but
// for asking this DNS server and trusting this web server's certificate, so its own programs,
// such as curl, Docker and claude, reach it as they do the real one, and fail as they do there.
export class MockInternet {
  // Of the mock Claude server's names, the one that hosts reach the real site by, as Claude
  // Code's installer is there. The browser reaches the mock by it (see Browser).
  private static readonly REAL = 'claude.ai';

  readonly address: string;
  readonly claude = new MockClaudeServer();
  private readonly floqix = new FloqixSite();
  private readonly images = new ImageRegistry();
  private readonly sites: Site[] = [this.claude, this.floqix, this.images, new ClaudeCodeSite(), new DownloadMirror('nodejs.org')];
  private readonly real = new RealSite();
  // What's wrong, by the site's name.
  private readonly faults = new Map<string, Fault>();
  // What it was asked, for what a failed test says.
  private readonly asked: string[] = [];
  private dns?: DnsServer;
  private web?: WebServer;

  private constructor(address: string) {
    this.address = address;
  }

  // Starts one at address.
  static async start(address: string) {
    const internet = new MockInternet(address);
    internet.dns = await DnsServer.start(address, (name) => internet.lookUp(name));
    internet.web = await WebServer.start(address, (request) => internet.answer(request));
    return internet;
  }

  // Has version of the host server come out (see HostServerVersions), for both kinds of host,
  // as merging it would.
  publish(version: string) {
    this.floqix.latest = version;
    this.images.latest = version;
  }

  // Which version of the host server is the latest, as floqix.com tells the app, whose own
  // requests don't come here (see mocks.cts, in the lib folder of all the end-to-end tests).
  latestHostServer() {
    return { version: this.floqix.latest, protocol: Protocol.VERSION };
  }

  // Has fault be wrong with the site called name, until it's repaired.
  breakDown(name: string, fault: Fault) {
    this.faults.set(name, fault);
  }

  // Has the site called name work again.
  repair(name: string) {
    this.faults.delete(name);
  }

  // How many times it was asked for url, which a host asks it for when the site is a mock or
  // mirrored, or while something is wrong with it.
  timesAsked(url: string) {
    return this.asked.filter((line) => line.includes(` GET ${url} `)).length;
  }

  // Resolves once hosts have looked the site called name up count times from now on, as they do
  // while they try again to reach one that's broken down.
  async untilLookedUp(name: string, count: number) {
    const before = this.lookups(name);
    await Wait.until(`${name} to be looked up ${count} times`, async () => this.lookups(name) >= before + count, { interval: 100 });
  }

  // What it was asked, a line for each.
  log() {
    return this.asked.join('\n');
  }

  async stop() {
    this.dns?.stop();
    await this.web?.stop();
  }

  // Where name is, for a host that asks: here, when it's a mock, mirrored, or something is
  // wrong with it, or nowhere, when that's what is wrong.
  private lookUp(name: string) {
    const fault = this.faults.get(name);
    this.note(`DNS ${name}${fault ? ` (${fault.constructor.name})` : ''}`);
    if (fault?.resolves === false) return new UnknownNameAnswer();
    if (fault || (name !== MockInternet.REAL && this.siteOf(name))) return new AddressAnswer(this.address);
    return new RealDnsAnswer();
  }

  // What request gets, from the site it's for, or from what's wrong with that.
  private async answer(request: SiteRequest) {
    const name = request.url.hostname;
    const fault = this.faults.get(name);
    // The installer's site is the real one, though its name is one of the mock's.
    const site = (fault && name === MockInternet.REAL ? undefined : this.siteOf(name)) ?? this.real;
    const ask = () => site.answer(request);
    const asked = `${request.method} ${request.url.href}`;
    try {
      const answer = await (fault ? fault.answer(ask) : ask());
      this.note(`${asked} ${answer.status}${fault ? ` (${fault.constructor.name})` : ''}`);
      return answer;
    } catch (error) {
      // What fetch throws says why only in its cause.
      const cause = error instanceof Error && error.cause !== undefined ? ` (${error.cause})` : '';
      this.note(`${asked} got no answer: ${error}${cause}`);
      throw error;
    }
  }

  private lookups(name: string) {
    return this.asked.filter((line) => line.includes(` DNS ${name}`)).length;
  }

  private siteOf(name: string) {
    return this.sites.find((site) => site.names.includes(name));
  }

  private note(line: string) {
    this.asked.push(`${new Date().toISOString().slice(11, 23)} ${line}`);
  }
}
