// What claude asks the app at once before Claude uses tools, as when several subagents each
// want to use one (see Turn.askTogether): each request, by its ID.
export interface PermissionRequests {
  [id: string]: object;
}
