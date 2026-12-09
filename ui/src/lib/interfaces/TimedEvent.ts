// An event the browser timed, of any kind (see readEvent): when its listeners started
// and ended (start and end), and when the frame after it was drawn (paint), all
// performance.now() times.
export interface TimedEvent {
  start: number;
  end: number;
  paint: number;
}
