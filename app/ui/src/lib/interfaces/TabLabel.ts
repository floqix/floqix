import type { Numbered } from './Numbered.ts';

// What names a tab, and its session, to you and to Claude: its ID (see Numbered) and its
// title. Code that writes only these, such as a notification or the line the app's MCP
// server gives a session by, takes this rather than a whole Tab.
export interface TabLabel extends Numbered {
  title: string;
}
