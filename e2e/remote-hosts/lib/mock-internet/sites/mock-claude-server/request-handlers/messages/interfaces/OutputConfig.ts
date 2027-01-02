// How the model is to reply, in what claude sends it (see MessagesRequest): the effort level it
// works at, which claude leaves out for a model that has none.
export interface OutputConfig {
  effort?: string;
}
