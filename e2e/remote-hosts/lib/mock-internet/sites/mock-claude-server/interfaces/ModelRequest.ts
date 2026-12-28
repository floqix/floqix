// What claude asked the model for a reply with (see ModelRequests): the model, by its ID, and
// the effort level, which claude leaves out for a model that has none.
export interface ModelRequest {
  model: string;
  effort?: string;
}
