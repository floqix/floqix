import type { SettingsEnv } from './SettingsEnv.main.ts';

// claude's answer to get_settings, with the fields the app reads: the settings claude applies
// (applied), with an effort level that's null when there's none, which is read as missing;
// what its settings files give (effective): the environment variables they set (env) and the
// model they name (model); and what each of those files gives (sources), by whose settings it
// is, such as projectSettings, read with care, as nothing promises its shape.
export interface SettingsReply {
  applied?: { model?: unknown; effort?: string };
  effective?: { env?: SettingsEnv; model?: unknown };
  sources?: unknown;
}
