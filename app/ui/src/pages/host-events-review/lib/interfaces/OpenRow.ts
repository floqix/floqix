// The row of a table of events that's open in the panel beside it, as the table takes it (see
// EventsCard): the ID of its event, when there is one, and what a click on a row calls, with the
// event's ID and the row.
export interface OpenRow {
  openId?: string;
  onToggle: (id: string, row: Element) => void;
}
