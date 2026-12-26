import type { BusItem, DemoBus } from '../../../lib/demoBus';
import { EventSubject } from '../../../lib/eventSubject';
import { EventWords } from '../../../lib/eventWords';
import type { DemoHost } from '../../../lib/interfaces/DemoHost';

// Which events option B's table shows: all but those of the types and the hosts you've cleared
// under Show, and of them, those that have the search's words (query).
export class EventFilter {
  static readonly ALL = new EventFilter([], [], '');

  readonly query: string;
  private readonly hiddenTypes: string[];
  private readonly hiddenHosts: number[];

  constructor(hiddenTypes: string[], hiddenHosts: number[], query: string) {
    this.hiddenTypes = hiddenTypes;
    this.hiddenHosts = hiddenHosts;
    this.query = query;
  }

  showsType(type: string) {
    return !this.hiddenTypes.includes(type);
  }

  showsHost(id: number) {
    return !this.hiddenHosts.includes(id);
  }

  // The same, with a type shown or not.
  withType(type: string, shown: boolean) {
    const others = this.hiddenTypes.filter((each) => each !== type);
    return new EventFilter(shown ? others : [...others, type], this.hiddenHosts, this.query);
  }

  // The same, with a host's events shown or not.
  withHost(id: number, shown: boolean) {
    const others = this.hiddenHosts.filter((each) => each !== id);
    return new EventFilter(this.hiddenTypes, shown ? others : [...others, id], this.query);
  }

  withQuery(query: string) {
    return new EventFilter(this.hiddenTypes, this.hiddenHosts, query);
  }

  // The same search over every type and host.
  withAllShown() {
    return new EventFilter([], [], this.query);
  }

  // Those of items it shows. A while in which a host was offline shows with the host, but isn't
  // something you'd search for.
  shown<Item extends BusItem>(items: Item[], bus: DemoBus) {
    const words = this.query.trim().toLowerCase();
    return items.filter((item) => {
      if (!this.showsHost(item.hostId)) return false;
      if (item.is === 'outage') return words === '';
      return this.showsType(item.type) && EventFilter.textOf(item, bus).includes(words);
    });
  }

  // What Show's button says of it, from the types there are and the hosts: "All", "2 types",
  // "build-box", or "2 types · build-box".
  label(types: string[], hosts: DemoHost[]) {
    const shownTypes = types.filter((type) => this.showsType(type));
    const shownHosts = hosts.filter((host) => this.showsHost(host.id));
    if (shownHosts.length === 0 || (types.length > 0 && shownTypes.length === 0)) return 'None';
    const typesPart = shownTypes.length === 1 ? EventWords.briefType(shownTypes[0]) : `${shownTypes.length} types`;
    const hostsPart = shownHosts.length === 1 ? shownHosts[0].name : `${shownHosts.length} hosts`;
    return [shownTypes.length < types.length ? typesPart : '', shownHosts.length < hosts.length ? hostsPart : ''].filter(Boolean).join(' · ') || 'All';
  }

  // All that a search looks through: what the row and the panel say of an event, in lower case.
  private static textOf(event: Extract<BusItem, { is: 'event' }>, bus: DemoBus) {
    return [EventWords.title(event), EventWords.type(event.type), event.type, EventSubject.nameOf(event), bus.hostOf(event.hostId)?.name, EventWords.details(event)]
      .join('\n')
      .toLowerCase();
  }
}
