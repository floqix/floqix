// The ID of a copy in a project's .floqix folder (see FoundCopy): its kind and its name.
export class CopyIds {
  static ofSkill(name: string) {
    return `skills/${name}`;
  }

  static ofPlugin(name: string) {
    return `plugins/${name}`;
  }

  static ofMcpServer(name: string) {
    return `mcpServers/${name}`;
  }
}
