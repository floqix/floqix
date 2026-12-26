// A plugin that a project's settings enable, so Claude has it in the project's sessions (see
// ProjectCustomizations): its name, which the names of its skills and MCP servers start
// with, and the marketplace it comes from, after the @ in its ID.
export interface ProjectPlugin {
  name: string;
  marketplace: string;
}
