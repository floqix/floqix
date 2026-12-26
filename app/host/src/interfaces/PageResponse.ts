// A process's HTTP response, when the server went to its OAuth callback for the browser
// (see visit in Requests): its status; where it redirects the browser, if it does
// (location); and otherwise the page it shows (text), with its content type (type).
export interface PageResponse {
  status: number;
  location?: string;
  type?: string;
  text: string;
}
