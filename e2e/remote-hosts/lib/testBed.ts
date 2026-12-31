import type { TestContext } from 'node:test';
import type { App } from '../../lib/app/app.ts';
import { AppFolders } from '../../lib/app-folders/appFolders.ts';
import type { FilesByPath } from '../../lib/interfaces/FilesByPath.ts';
import { Browser } from './browser.ts';
import { Chat } from './chat.ts';
import { HostServerVersions } from './hostServerVersions.ts';
import { HostSetupDialog } from './host-dialog/hostSetupDialog.ts';
import { LocalPrograms } from './localPrograms.ts';
import { MockInternet } from './mock-internet/mockInternet.ts';
import { LocalDockerTestHost } from './test-hosts/localDockerTestHost.ts';
import type { TestHost } from './test-hosts/test-host/testHost.ts';
import { TestNetwork } from './testNetwork.ts';

// The class of a kind of host, or of one that something is wrong with.
type HostClass<Host extends TestHost = TestHost> = new (network: TestNetwork) => Host;

// What a test of remote hosts has to itself: folders for the app, a network, with the mock
// internet on it, the hosts that the test starts there, and what the app finds on the local
// machine, its programs and a browser for the app to open links in. All of it goes once the
// test ends, after the app, and what the hosts and the mock internet logged is printed first
// when the test failed, as it goes with them.
export class TestBed {
  // The folder of a project on an SSH host, and the project's name there, and in a container.
  private static readonly PROJECT_FOLDER = '/home/dev/code/site';
  private static readonly PROJECT = 'Site';

  readonly internet: MockInternet;
  readonly programs: LocalPrograms;
  readonly browser: Browser;
  private readonly folders: AppFolders;
  private readonly network: TestNetwork;
  private readonly hosts: TestHost[] = [];

  private constructor(folders: AppFolders, network: TestNetwork, internet: MockInternet) {
    this.folders = folders;
    this.network = network;
    this.internet = internet;
    this.programs = new LocalPrograms(folders);
    this.browser = new Browser(folders, this.programs, internet.address);
  }

  // Gets one ready for the test t.
  static async make(t: TestContext) {
    // Its folders first, so the app in them has closed before the rest goes.
    const folders = AppFolders.make(t);
    const network = await TestNetwork.create();
    const internet = await MockInternet.start(network.gateway());
    const bed = new TestBed(folders, network, internet);
    t.after(() => bed.dispose(t));
    return bed;
  }

  // Starts a host of the class given, and resolves once it has booted.
  async startHost<Host extends TestHost>(kind: HostClass<Host>) {
    const host = new kind(this.network);
    this.hosts.push(host);
    await host.start();
    return host;
  }

  // Puts a skill named name in your list on the Skills page, before the app starts, as Add skills
  // does: a folder on the local machine that holds files, each by its path there.
  addSkill(name: string, files: FilesByPath) {
    this.changeSkill(name, files);
    this.folders.write(['data', 'skills.json'], JSON.stringify({ skills: [this.folders.folder('skills', name)] }));
  }

  // Writes files into the folder of your skill named name, on the local machine, as you do in an
  // editor.
  changeSkill(name: string, files: FilesByPath) {
    for (const [file, text] of Object.entries(files)) this.folders.write(['skills', name, ...file.split('/')], text);
  }

  // Adds an MCP server named name to Claude Code on the local machine, before the app starts, for
  // all your projects, as claude mcp add --scope user does.
  addMcpServer(name: string, config: object) {
    this.folders.write(['home', '.claude.json'], JSON.stringify({ mcpServers: { [name]: config } }));
  }

  // Starts the app, as a user does the first time.
  startApp() {
    return this.openApp();
  }

  // Opens the app again, once it has quit, as it was then. The first time, startApp starts it.
  openApp() {
    return this.folders.startApp({ shown: true, path: this.programs.folder, hostServer: this.internet.latestHostServer() });
  }

  // Has a newer version of the host server come out, and opens app again, which looks for one
  // soon after it opens.
  async publishNewer(app: App) {
    await app.close();
    this.internet.publish(HostServerVersions.NEWER);
    return this.openApp();
  }

  // Starts a host of the class given, and the app, with the dialog open that adds it there.
  async addHost(kind: HostClass) {
    const [host, app] = await Promise.all([this.startHost(kind), this.startApp()]);
    const dialog = await HostSetupDialog.add(app, host.kind);
    return { host, app, dialog };
  }

  // The same, with the host set up, as you do, but for signing Claude in there.
  async connectHost(kind: HostClass) {
    const { host, app, dialog } = await this.addHost(kind);
    await dialog.enterAddress(host.address);
    await host.run(await dialog.copyCommand());
    await dialog.done(HostSetupDialog.INSTALL);
    return { host, app, dialog };
  }

  // The same, with Claude signed in there too, and a session open in a project on it. With
  // settings, Claude Code's settings there are those from before the session opens.
  async openSession(kind: HostClass, settings?: object) {
    const { host, app, dialog } = await this.connectHost(kind);
    if (settings) await host.server.configureClaude(settings);
    await dialog.signIn(this.browser);
    await this.createProject(host, dialog);
    return { host, app };
  }

  // The same, with the project in the app's container on the local machine, whose Docker it
  // gives. The app calls the host localhost.
  async openLocalSession() {
    const docker = await this.startHost(LocalDockerTestHost);
    await docker.allowYou();
    docker.installCommand(this.programs);
    const app = await this.startApp();
    const dialog = await HostSetupDialog.add(app, docker.kind);
    await dialog.enterAddress('localhost');
    await dialog.done(HostSetupDialog.INSTALL);
    await dialog.signIn(this.browser);
    await this.createProject(docker, dialog);
    return { docker, app };
  }

  // Has Claude get to work on a message in the session that's open in app, once the app has
  // connected to its host, which takes a moment as it opens. Gives its chat, and the reply that
  // Claude is at work on until the test finishes it.
  async putToWork(app: App) {
    const chat = new Chat(app);
    await chat.online();
    const reply = this.internet.claude.replies.hold('Hello');
    await chat.send('Hello');
    await reply.started();
    return { chat, reply };
  }

  // Goes on from dialog, which has set host up, to a session in a project there.
  async createProject(host: TestHost, dialog: HostSetupDialog) {
    if (host.kind === 'SSH host') await host.user(`mkdir -p ${TestBed.PROJECT_FOLDER}`);
    await dialog.createProject(TestBed.PROJECT, host.kind === 'SSH host' ? TestBed.PROJECT_FOLDER : undefined);
  }

  private async dispose(t: TestContext) {
    this.browser.close();
    if (!t.passed) await this.printLogs(t.name);
    await Promise.all(this.hosts.map((host) => host.remove()));
    await this.internet.stop();
    await this.network.remove();
  }

  private async printLogs(test: string) {
    console.log(`What the mock internet was asked in "${test}":\n${this.internet.log()}`);
    for (const host of this.hosts) console.log(`The end of ${host.address}'s logs:\n${await host.log()}`);
  }
}
