import type { SettingsReply } from './SettingsReply.main.ts';

// claude's answer to a control request of the app's, by the request's ID (request_id):
// whether it did as asked (subtype 'success') or not ('error', saying why in error), and
// what it says back (response), such as the settings it applies (see
// ModelSettings.REQUEST).
export interface ControlResponse {
  subtype?: string;
  request_id?: string;
  error?: string;
  response?: SettingsReply;
}
