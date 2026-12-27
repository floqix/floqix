import type { Numbered } from './Numbered.ts';

// What names a project: its ID (see Numbered) and its name. Code that reads only these, such
// as the app's MCP server listing a project's sessions, takes this rather than a whole
// Project.
export interface ProjectLabel extends Numbered {
  name: string;
}
