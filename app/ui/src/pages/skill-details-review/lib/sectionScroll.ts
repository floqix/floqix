// Scrolls a skill's view to a section of its instructions (see SkillInstructions, which
// marks each with data-section): within the view that from is in, marked
// data-skill-view, as every demo draws the same skill, and within the pane that scrolls
// the instructions alone, marked data-section-scroll, so the review's page around the
// demo stays where it is, as scrollIntoView would move it.
export class SectionScroll {
  static toSection(from: Element, sectionId: string, smooth: boolean) {
    const pane = from.closest('[data-skill-view]')?.querySelector<HTMLElement>('[data-section-scroll]');
    const section = pane?.querySelector(`[data-section="${sectionId}"]`);
    if (!pane || !section) return;
    const top = section.getBoundingClientRect().top - pane.getBoundingClientRect().top + pane.scrollTop - 16;
    pane.scrollTo({ top, behavior: smooth ? 'smooth' : 'instant' });
  }
}
