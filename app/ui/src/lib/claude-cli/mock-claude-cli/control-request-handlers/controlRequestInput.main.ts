// One of the app's control requests, as every handler of one gets it. Each request's own
// input extends it with what that request asks.

// What one of the app's control requests asks, by its subtype, such as get_settings,
// set_permission_mode (with mode), set_model (with model), apply_flag_settings (with
// settings), interrupt (with cancel_queued) or get_task_output (with task_id).
export type ControlRequest = { subtype?: string; mode?: string; model?: unknown; settings?: { effortLevel?: unknown; env?: { CLAUDE_CODE_EFFORT_LEVEL?: string } }; cancel_queued?: boolean; task_id?: string };

export class ControlRequestInput {
  // The request's ID, which its answer names.
  readonly id: string;
  readonly request: ControlRequest;

  constructor(id: string, request: ControlRequest) {
    this.id = id;
    this.request = request;
  }
}
