import { HostChecks } from '@/components/hosts-page/lib/hostChecks';
import { HostListings } from '@/components/hosts-page/lib/hostListings';
import { Availabilities } from '@/lib/availability/availabilities';
import type { BusEventsRequest, BusEventsUpdate, HostHealth } from '@/lib/bridge';
import { ChangeNotifier } from '@/lib/changeNotifier';
import type { DemoHostOptions } from '../interfaces/DemoHostOptions';
import { DemoEventBus } from './demoEventBus';
import { SampleHealth } from './sampleHealth';

// The host whose page a demo shows, all of it made up: how it is, what its event bus has received,
// and what the page's buttons do with it. Nothing outside the demo changes: what a button would do
// in the app itself, and doesn't here, is said over the demo (see note).
export class DemoHost {
  // The latest version of the host server.
  static readonly LATEST = '1.12.0';

  // How long things take, in ms: a round of its checks, connecting to it, and reading its events, the
  // first time and after that.
  private static readonly CHECK_MS = 900;
  private static readonly CONNECT_MS = 1_500;
  private static readonly FIRST_READ_MS = 500;
  private static readonly READ_MS = 30;

  private now: DemoHostOptions;
  private wasRead = false;
  private said = '';
  private readonly changes = new ChangeNotifier();

  constructor(options: DemoHostOptions) {
    this.now = options;
  }

  // Draws the component that calls it again each time host changes.
  static useChanges(host: DemoHost) {
    ChangeNotifier.useChanges(host.changes);
  }

  // The host as the Hosts page lists it, in the words that it has there.
  listing() {
    const { host, status, version, update } = this.now;
    const versions = new Map(host && version !== undefined ? [[host.id, { version, updatesItself: true }]] : []);
    const listings = HostListings.of({ hosts: host ? [host] : [], projects: [], tabs: [] }, () => status, { said: versions, updateOf: () => update });
    return host ? listings[1] : listings[0];
  }

  // Its name in a sentence, where the local machine is "your local machine".
  nameInSentence() {
    return this.now.host?.name ?? 'your local machine';
  }

  // Everything that's checked of it, as its page shows it.
  checks() {
    return HostChecks.of(this.listing(), this.now.health, { step: 'signed-in', account: 'you@example.com' });
  }

  // What its host server is too old to say of its checks, if anything.
  unsaid() {
    return HostChecks.unsaidBy(this.now.health);
  }

  checkedAt() {
    return this.now.health.checkedAt;
  }

  isChecking() {
    return this.now.health.checking || this.isConnecting();
  }

  // Whether the app can't reach it, as far as it knows, and whether it's trying to again.
  isOffline() {
    return this.now.status === Availabilities.OFFLINE || this.isConnecting();
  }

  isConnecting() {
    return this.now.status === Availabilities.CONNECTING;
  }

  // Whether its host server keeps the events that its bus receives, for the page to list.
  keepsEvents() {
    return this.now.bus !== undefined;
  }

  // When the app last read its events before the demo started, if it's offline and the app had.
  lastReadAt() {
    return this.now.eventsReadAt;
  }

  // What a button you pressed would do in the app itself, until you press another.
  note() {
    return this.said;
  }

  // Check again: has its checks run, or while it's offline, has the app try to reach it first, which
  // fails here.
  async checkAgain() {
    const { status, health } = this.now;
    const offline = status === Availabilities.OFFLINE;
    this.change(offline ? { status: Availabilities.CONNECTING } : { health: { ...health, checking: true } });
    await DemoHost.after(offline ? DemoHost.CONNECT_MS : DemoHost.CHECK_MS);
    this.change(offline ? { status } : { health: { ...health, checkedAt: Date.now() } });
  }

  // Reconnect, which has it back here.
  async reconnect() {
    await this.connect(`In Floqix, Reconnect goes through the steps that added ${this.nameInSentence()}. Here, it's back by itself.`);
  }

  // Update to, which has it run the latest version here. Until then it kept no events, so there are
  // none yet.
  async update() {
    await this.connect(`In Floqix, this opens the dialog that updates ${this.nameInSentence()}. Here, it updates by itself.`);
  }

  // The choices of its ⋮, and Hosts, over the page.
  startProject() {
    this.say(`In Floqix, this opens New project, with a folder on ${this.nameInSentence()}.`);
  }

  remove() {
    this.say(`In Floqix, this removes ${this.nameInSentence()}. Here, it stays.`);
  }

  goBack() {
    this.say('In Floqix, this goes back to the Hosts page, which stays as it is.');
  }

  // The newest of its events, as the app reads them as the page shows them, or as you press Refresh
  // (see BusEventReadings). While it's offline, those are the ones that the app last read, if it
  // did, and Refresh can't reach it.
  readonly readEvents = async ({ limit, seen, reconnects = false }: BusEventsRequest): Promise<BusEventsUpdate> => {
    await DemoHost.after(this.wasRead ? DemoHost.READ_MS : DemoHost.FIRST_READ_MS);
    this.wasRead = true;
    const reading = this.isOffline() ? await this.lastReading(limit, reconnects) : this.newReading(limit, reconnects);
    return reading?.revision === seen ? {} : { reading };
  };

  private newReading(limit: number, pressed: boolean) {
    const { bus } = this.now;
    if (pressed) bus?.refresh(Date.now());
    return bus?.reading(Date.now(), limit);
  }

  private async lastReading(limit: number, pressed: boolean) {
    const { bus, eventsReadAt } = this.now;
    const why = `${this.nameInSentence()} is offline`;
    if (pressed) await DemoHost.after(DemoHost.CONNECT_MS);
    if (pressed || eventsReadAt === undefined) throw new Error(why);
    return bus?.reading(eventsReadAt, limit, why);
  }

  // The app connects to it, which takes a moment, and then all is well there.
  private async connect(note: string) {
    const { bus = new DemoEventBus() } = this.now;
    this.say(note);
    this.change({ status: Availabilities.CONNECTING });
    await DemoHost.after(DemoHost.CONNECT_MS);
    const health: HostHealth = SampleHealth.passing(Date.now());
    this.change({ status: Availabilities.HEALTHY, version: DemoHost.LATEST, update: undefined, health, bus });
  }

  private say(note: string) {
    this.said = note;
    this.changes.notify();
  }

  private change(what: Partial<DemoHostOptions>) {
    this.now = { ...this.now, ...what };
    this.changes.notify();
  }

  private static after(ms: number) {
    return new Promise<void>((resolve) => void setTimeout(resolve, ms));
  }
}
