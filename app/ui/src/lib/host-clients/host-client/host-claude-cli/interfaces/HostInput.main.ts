// An input of what the app writes to a claude on a host (see HostInputs), with its sequence
// number (input), as the host server's write and end take it (see Requests in
// app/host/src/protocol/interfaces/). Each kind extends it with what's its own: text written
// to claude (WriteHostInput), or the end of what's written (EndHostInput), which
// HostInputs.isWrite tells apart.
export interface HostInput {
  input: number;
}
