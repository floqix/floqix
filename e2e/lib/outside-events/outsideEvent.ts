// Something that happens outside the app as it sets a host up or updates it, or as Claude is
// signed in there (see HeldEvents), by its name, which names the file the app looks for (see
// OutsideEvent in app/ui/src/lib/mock-hosts/outside-event/outsideEvent.main.ts).
export abstract class OutsideEvent {
  abstract readonly name: string;
}
