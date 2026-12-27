import type { ControlResponseContent } from './ControlResponseContent.main.ts';

// claude's answer to a control request of the app's, by the request's ID (request_id), with
// what it answers (see ControlResponseContent).
export interface ControlResponse extends ControlResponseContent {
  request_id?: string;
}
