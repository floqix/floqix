// What claude asks the app before Claude uses a tool, each by its request's ID, as claude
// asks for several at once (see Turn.askTogether).
export interface PermissionRequestsById {
  [id: string]: object;
}
