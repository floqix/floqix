import type { DemoCommand } from './DemoCommand';

// A row of a demo's menu: a section's heading, or a command, with how well it matches
// what's typed (tier: 0 from the start of its name, 1 from the start of a word in it or
// an alias, 2 anywhere in its name or description), and the alias it matched on, if any.
export type MenuEntry = { type: 'heading'; key: string; label: string } | { type: 'command'; key: string; command: DemoCommand; tier: number; alias?: string };
