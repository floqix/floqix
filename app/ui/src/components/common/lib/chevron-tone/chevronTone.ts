// The colour of a CollapseChevron (its tone): the colour of the text around it
// (InheritedChevronTone), the muted grey (MutedChevronTone), or the chat's grey, 64% of
// near-black (ChatChevronTone). Each carries the class of its colour, written out in full,
// as Tailwind only finds those. ChevronTones has one of each.
export abstract class ChevronTone {
  // The class of its colour, none for the text's around it.
  abstract readonly colorClass: string;
}
