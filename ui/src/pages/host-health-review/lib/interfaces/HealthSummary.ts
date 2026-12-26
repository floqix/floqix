// How a host is doing, in the Status column (see HealthWords): the word for it and its dot's
// colour, why it isn't healthy or since when (reason), and the words on the button that puts
// it right (fix), when the app can.
export interface HealthSummary {
  words: string;
  dot: string;
  reason?: string;
  fix?: string;
}
