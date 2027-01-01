// An event's details, as JSON can hold them, each by the name of its class's field (see
// BusEvent.metadata).
export interface BusEventMetadata {
  [field: string]: unknown;
}
