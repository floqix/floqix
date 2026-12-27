// That a process opened a page in a browser (url), which the app asked to do for it (see
// start in Requests). One kind of what a process did (see ProcessEventBody in protocol.ts).
export interface LinkEventBody {
  type: 'link';
  url: string;
}
