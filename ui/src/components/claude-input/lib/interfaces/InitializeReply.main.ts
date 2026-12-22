// claude's answer to the initialize request (see ModelSettings in modelSettings.main.ts),
// with the field it reads: the models claude offers (models), each as claude describes it
// (see ModelSettings.choicesOf), which is read with care, as nothing promises its shape.
export interface InitializeReply {
  models?: unknown;
}
