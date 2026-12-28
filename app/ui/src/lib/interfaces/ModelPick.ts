// The model and effort level picked for a chat's messages (see ModelPicker and
// EffortPicker, under the text box), by the names claude's --model and --effort take, such
// as 'sonnet' and 'high', each left out to leave it to Claude Code's own settings, as before
// anything is picked. One saved in a file has null for them instead (see SavedModelPick, in
// src/lib/). Once one of claude's own commands has switched them in the chat, such as
// /effort max, afterSwitch is the ID of the last switch that the pick takes in (see
// PickSwitch), so that a message queued before then goes with what the command switched to
// too (see SwitchedPick, in src/components/claude-input/lib/).
export interface ModelPick {
  model?: string;
  effort?: string;
  afterSwitch?: string;
}
