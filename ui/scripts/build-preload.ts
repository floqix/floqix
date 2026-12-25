// Builds preload.ts into dist/preload.cjs, which main.ts gives the window as its preload
// (see lib/preload.ts). `npm run build` runs this after Vite builds the page into dist/.
import { Preload } from './lib/preload.ts';

await Preload.build();
