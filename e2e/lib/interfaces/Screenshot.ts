// A screenshot of the app's page, as a test takes it (see App.screenshot) and
// Screenshots.check checks it: the image, a PNG (png), what was wrong with the page's
// layout then, each thing in a sentence (problems; see PageLayout), and the same of the
// page in the narrowest window (narrowest), unless it was drawn as narrow already.
export interface Screenshot {
  png: Buffer;
  problems: string[];
  narrowest?: Screenshot;
}
