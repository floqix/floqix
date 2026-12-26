// What a container's setup told (LocalSetup, RemoteSetup), in order, for its tests to read,
// or to wait for.
export class ToldStates<State extends { step: string }> {
  readonly all: State[] = [];
  private readonly waiting: { step: string; found: () => void }[] = [];

  // Takes in the next state, handed to the setup as what it tells.
  readonly add = (state: State) => {
    this.all.push(state);
    for (const { step, found } of this.waiting) if (step === state.step) found();
  };

  // The state told last.
  last() {
    return this.all.at(-1);
  }

  // The steps told, in order, each once however long it went on.
  steps() {
    return this.all.map((state) => state.step).filter((step, index, steps) => step !== steps[index - 1]);
  }

  // Resolves once a state at step has been told.
  until(step: State['step']) {
    if (this.all.some((state) => state.step === step)) return Promise.resolve();
    const found = Promise.withResolvers<void>();
    this.waiting.push({ step, found: found.resolve });
    return found.promise;
  }
}
