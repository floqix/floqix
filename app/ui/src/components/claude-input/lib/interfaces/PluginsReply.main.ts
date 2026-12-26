// claude's answer to reload_plugins, which has it load its plugins again (see
// CustomizationsLookup), with the field the app reads: the plugins that loaded (plugins),
// each with its name and its ID (source), such as code-review@claude-plugins-official,
// read with care, as nothing promises their shape.
export interface PluginsReply {
  plugins?: unknown;
}
