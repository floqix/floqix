// The environment variables that claude's settings files set, by their names, as its answer
// to get_settings has them (see SettingsReply), read with care, as nothing promises their
// values' types.
export interface SettingsEnv {
  [name: string]: unknown;
}
