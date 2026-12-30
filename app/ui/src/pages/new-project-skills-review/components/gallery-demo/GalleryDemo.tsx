import { DemoFrame } from '../demo-frame/DemoFrame';
import { DemoStage } from '../demo-stage/DemoStage';
import { GalleryPage } from './components/GalleryPage';

// Option D: a page in two halves, the project's form at the left, with a list of what you've picked,
// and everything you can pick at the right, as cards.
export function GalleryDemo() {
  return (
    <DemoFrame
      hint="Click a card to pick it, and it joins the list under the form."
      whenNarrow="There's no room here for the form beside the cards, so it goes over them, as in a narrow window. Widen the window, or open this page in the browser, to see them side by side."
    >
      {(demo) => <DemoStage demo={demo} form={(draft) => <GalleryPage demo={demo} draft={draft} />} />}
    </DemoFrame>
  );
}
