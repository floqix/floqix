// claude's answer to ModelSettings.REQUEST (see modelSettings.main.ts), with the fields it
// reads: the settings claude applies.
export interface SettingsReply {
  applied?: { model?: unknown; effort?: string | null };
}
