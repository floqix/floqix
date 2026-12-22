import type { Skill } from '@/lib/bridge';
import type { DemoMcpServer } from './DemoMcpServer';

// What a demo's details show: a skill or an MCP server, picked in its list.
export type Picked = { kind: 'skill'; skill: Skill } | { kind: 'server'; server: DemoMcpServer };

// Which row of a demo's list is picked, and what a click on a row picks: the demos'
// skills and servers are the catalog's own objects (see DemoCatalog), so each is told
// apart by being the same object.
export class PickedItem {
  static isSkill(picked: Picked | null, skill: Skill) {
    return picked?.kind === 'skill' && picked.skill === skill;
  }

  static isServer(picked: Picked | null, server: DemoMcpServer) {
    return picked?.kind === 'server' && picked.server === server;
  }

  // What's picked once the row of next is clicked: next, or nothing when it was picked
  // already, as a second click on a row closes its details.
  static after(picked: Picked | null, next: Picked): Picked | null {
    const same = next.kind === 'skill' ? PickedItem.isSkill(picked, next.skill) : PickedItem.isServer(picked, next.server);
    return same ? null : next;
  }

  // What's picked, while it's one of those shown (skills and servers), as the Skills
  // page keeps a skill's details open only while its row shows; otherwise nothing.
  static shown(picked: Picked | null, skills: Skill[], servers: DemoMcpServer[]): Picked | null {
    if (picked?.kind === 'skill') return skills.includes(picked.skill) ? picked : null;
    if (picked?.kind === 'server') return servers.includes(picked.server) ? picked : null;
    return null;
  }

  // Skills and servers in one list, by name, for a list of both kinds.
  static byName(skills: Skill[], servers: DemoMcpServer[]): Picked[] {
    const items: Picked[] = [...skills.map((skill) => ({ kind: 'skill' as const, skill })), ...servers.map((server) => ({ kind: 'server' as const, server }))];
    return items.sort((a, b) => PickedItem.nameOf(a).localeCompare(PickedItem.nameOf(b)));
  }

  // The name of a skill or a server.
  private static nameOf(item: Picked) {
    return item.kind === 'skill' ? item.skill.name : item.server.name;
  }
}
