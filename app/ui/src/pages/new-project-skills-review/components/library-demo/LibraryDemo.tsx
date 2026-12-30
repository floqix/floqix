import { DemoFrame } from '../demo-frame/DemoFrame';
import { DemoStage } from '../demo-stage/DemoStage';
import { LibraryPage } from './components/LibraryPage';

// Option E: the page lists only what the project has, and what you can pick from opens beside it, in
// the app's side panel.
export function LibraryDemo() {
  return (
    <DemoFrame
      hint="Add from the side panel, and take off with the ✕ in the list. Pick skills opens and closes the panel, and its edge drags."
      whenNarrow="There's no room here for the page and the side panel, so the panel covers the page once you open it, as in a narrow window. Widen the window, or open this page in the browser, to see both."
    >
      {(demo) => <DemoStage demo={demo} form={(draft) => <LibraryPage demo={demo} draft={draft} />} />}
    </DemoFrame>
  );
}
