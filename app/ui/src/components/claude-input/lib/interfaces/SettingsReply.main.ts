// claude's answer to ModelSettings.REQUEST (see modelSettings.main.ts), with the fields it
// reads: the settings claude applies (applied), and what its settings files give
// (effective): the environment variables they set (env) and the model they name (model).
export interface SettingsReply {
  applied?: { model?: unknown; effort?: string | null };
  effective?: { env?: Record<string, unknown>; model?: unknown };
}
