// The model and effort level picked for a chat's messages (see ModelPicker and
// EffortPicker, under the text box), by the names claude's --model and --effort take, such
// as 'sonnet' and 'high', each null to leave it to Claude Code's own settings, as before
// anything is picked.
export interface ModelPick {
  model: string | null;
  effort: string | null;
}
