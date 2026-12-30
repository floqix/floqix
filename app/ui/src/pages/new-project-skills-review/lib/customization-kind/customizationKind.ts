// A kind of thing on the Skills page that a project can have, with the words for it: a skill
// (SkillKind), an MCP server (McpServerKind) or a plugin (PluginKind). CustomizationKinds has one
// of each.
export abstract class CustomizationKind {
  // What a list of them is headed, as their tab on the Skills page is.
  abstract readonly title: string;

  // One of them in a sentence, such as "MCP server".
  abstract readonly one: string;

  // What their list says while there are none, and how to have some.
  abstract readonly none: string;

  // How many, such as "1 MCP server" or "12 skills".
  count(count: number) {
    return count === 1 ? `1 ${this.one}` : `${count} ${this.one}s`;
  }
}
