import type { CustomizationKind } from '../customization-kind/customizationKind';
import { CustomizationKinds } from '../customization-kind/customizationKinds';
import type { CustomizationGroup } from '../interfaces/CustomizationGroup';
import type { DemoCustomization } from '../interfaces/DemoCustomization';

// What's on the demos' Skills page, to pick from for a project: the skills, the MCP servers and the
// plugins, each kind by name, A to Z.
export class Library {
  readonly items: DemoCustomization[];

  constructor(items: DemoCustomization[]) {
    this.items = CustomizationKinds.ALL.flatMap((kind) => items.filter((item) => item.kind === kind).toSorted((a, b) => a.name.localeCompare(b.name)));
  }

  // items, such as what a search found, by kind, without the kinds that there are none of.
  static groups(items: DemoCustomization[]): CustomizationGroup[] {
    return CustomizationKinds.ALL.map((kind) => ({ kind, items: items.filter((item) => item.kind === kind) })).filter((group) => group.items.length > 0);
  }

  isEmpty() {
    return this.items.length === 0;
  }

  ofKind(kind: CustomizationKind) {
    return this.items.filter((item) => item.kind === kind);
  }

  // Those whose name or description has every word of query in it.
  matching(query: string) {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return this.items.filter((item) => words.every((word) => `${item.name} ${item.description}`.toLowerCase().includes(word)));
  }

  // Those whose ID is in ids.
  withIds(ids: ReadonlySet<string>) {
    return this.items.filter((item) => ids.has(item.id));
  }

  // The same, in the order of ids, such as the order they were picked in.
  inOrderOf(ids: Iterable<string>) {
    return [...ids].flatMap((id) => this.items.filter((item) => item.id === id));
  }

  // Those that can be picked, as there's something to copy.
  pickable() {
    return this.items.filter((item) => !item.gone);
  }
}
