// The details of an event that an event bus has received, by the names of their fields (see
// BusEventListing), with only the start of each long string, and without the bytes of images.
export interface BusEventMetadata {
  [field: string]: unknown;
}
