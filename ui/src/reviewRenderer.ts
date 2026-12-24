// The page of a design review built into a file (see scripts/build-review.ts), which opens
// in a preview's frame in the side panel, or in a browser, rather than in the app's window.
// It's the app's own page, renderer.tsx, which draws the review the file names, with mocks
// of what it has only in that window. They come first, as renderer.tsx uses them as it
// loads.
import './lib/mockBridges';
import './lib/memoryStorage';
import './renderer';
