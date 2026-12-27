import type { ControlReply } from './ControlReply.main.ts';

// claude's answer to a control request of the app's (see ControlReply), with the request's
// ID (request_id).
export interface ControlResponse extends ControlReply {
  request_id?: string;
}
