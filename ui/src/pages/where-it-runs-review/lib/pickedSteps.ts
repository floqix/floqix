import type { PickedStep } from './interfaces/PickedStep';
import type { SamplePlace } from './interfaces/SamplePlace';
import { RunWords } from './runWords';

// Where each pick takes a demo's New project, the same in every demo (see PickedStep):
// This computer and a container go on to the name, as they do now, a host to the name and
// a folder there, and Add a container and Add a host to the steps that add one.
export class PickedSteps {
  static readonly THIS_COMPUTER: PickedStep = {
    title: 'New project',
    description: 'Its sessions work in its folder, as if Claude Code were started there.',
    what: RunWords.NEXT_ON_THIS_COMPUTER,
  };

  static readonly ADD_CONTAINER: PickedStep = {
    title: 'Add a container',
    description: "The app's container, on this computer or another, for your projects' sessions.",
    what: RunWords.NEXT_ADD_CONTAINER,
  };

  static readonly ADD_HOST: PickedStep = {
    title: 'Add a host',
    description: 'Another computer you reach over SSH, where the app runs its host server.',
    what: RunWords.NEXT_ADD_HOST,
  };

  // The step a container or a host the app knows (place) goes on to.
  static on(place: SamplePlace): PickedStep {
    return {
      title: `New project on ${place.name}`,
      description:
        place.kind === 'host'
          ? `Its sessions run on ${place.name}, as you, and keep running when you close Floqix.`
          : `Its sessions run in the container on ${place.name}, in /workspace.`,
      what: RunWords.nextOn(place.kind),
    };
  }

  // The step adding a place of a kind goes on to.
  static add(kind: SamplePlace['kind']) {
    return kind === 'host' ? PickedSteps.ADD_HOST : PickedSteps.ADD_CONTAINER;
  }
}
