import type { MeasuredCrop } from './MeasuredCrop.ts';

// A screenshot of the app's page, as a test takes it (see App.screenshot) and
// Screenshots.check checks it: the image, a PNG (png), what was wrong with the page's
// layout then, each thing in a sentence (problems; see PageLayout), the same of the
// page in the narrowest window (narrowest), unless it was drawn as narrow already, and
// where each crop the test asked for is on it, for the components' screenshots/ folders
// (crops; see ComponentCrops).
export interface Screenshot {
  png: Buffer;
  problems: string[];
  narrowest?: Screenshot;
  crops?: MeasuredCrop[];
}
