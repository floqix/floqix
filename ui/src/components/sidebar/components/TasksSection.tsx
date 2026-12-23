import { FeaturesInDevelopment } from '@/services/features-in-development/featuresInDevelopment';

// The sidebar's Tasks section, under Projects: for now only its heading, "Tasks", as the
// user asked, a place kept for tasks, tickets you write for Claude, which come later. It
// has no + and nothing under it, and no chevron, as nothing folds under it (see
// PerformanceRow), so pointing at it changes nothing, and a click does nothing. As the
// user asked, tasks are a feature in development (see FeaturesInDevelopment.TASKS): until
// Tasks is turned on in Settings' In development tab, the sidebar has no Tasks section at
// all, and it comes and goes at once as its switch is flipped.
//
// Its look is the Sessions and Projects headings' without their chevron and + (see
// SectionHeading): a 32px row of 14px medium text in the grey of an unselected tab's
// title, 10px in from the row's start, 8px under the section over it. As with theirs, the
// section's name is what screen readers hear, and the word isn't a heading element, which
// a page's own headings are, such as the Performance page's sections'.
export function TasksSection() {
  const features = FeaturesInDevelopment.useFeaturesInDevelopment();
  if (!features.isOn(FeaturesInDevelopment.TASKS.id)) return null;

  return (
    <section aria-label="Tasks" className="flex shrink-0 flex-col">
      <div className="mx-2 mt-2 flex h-8 items-center pr-1 pl-2.5 text-label font-medium text-muted-foreground select-none">Tasks</div>
    </section>
  );
}
