// A line that a mock claude printed, parsed: each field of its JSON, by its name (see
// RecordingMockClaudeCli), which the tests read as they need.
export interface PrintedLine {
  [field: string]: unknown;
}
