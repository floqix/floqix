// The model and effort level picked for a chat's messages (see ModelPicker and
// EffortPicker, under the text box), by the names claude's --model and --effort take, such
// as 'sonnet' and 'high', each left out to leave it to Claude Code's own settings, as before
// anything is picked. One saved before they were left out has null for them instead, which
// SavedModelPick.of, in src/components/claude-input/lib/, reads back as missing.
export interface ModelPick {
  model?: string;
  effort?: string;
}
