// What a project's skills can start the same as, in the option that offers it: the project as it is
// now (AsItIsNow), another of your projects (LikeProject), nothing (NothingYet), or everything on the
// Skills page (EverythingThere). StartingPoints has those there are for a project.
export abstract class StartingPoint {
  // Its name, which tells it from the others too.
  abstract readonly name: string;

  // What it says under its name.
  abstract readonly note: string;

  // The IDs of what a project that starts the same has.
  abstract readonly picks: string[];

  // What the line under the field says while what's picked is still the same, and once it isn't.
  abstract readonly same: string;
  abstract readonly changed: string;
}
