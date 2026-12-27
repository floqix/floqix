// What a process wrote to stdout or to stderr (type), as text (data): one kind of what a
// process did (see ProcessEventBody in protocol.ts).
export interface OutputEventBody {
  type: 'stdout' | 'stderr';
  data: string;
}
