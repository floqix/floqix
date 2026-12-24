// What a process answered when the server went to one of its pages for the browser (see
// visit in Requests): the answer's HTTP status, where it sends the browser next, if it
// does (location), and what its page says otherwise, with what kind of text that is.
export interface PageAnswer {
  status: number;
  location?: string;
  type?: string;
  text: string;
}
