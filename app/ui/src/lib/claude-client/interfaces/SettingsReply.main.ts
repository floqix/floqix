// claude's answer to ModelSettings.REQUEST (see modelSettings.main.ts), with the fields the
// app reads: the settings claude applies (applied); what its settings files give
// (effective): the environment variables they set (env) and the model they name (model);
// and what each of those files gives (sources), by whose settings it is, such as
// projectSettings (see CustomizationReplies), read with care, as nothing promises its shape.
export interface SettingsReply {
  applied?: { model?: unknown; effort?: string | null };
  effective?: { env?: Record<string, unknown>; model?: unknown };
  sources?: unknown;
}
