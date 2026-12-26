// claude's answer to the initialize request, with the fields the app reads: the models
// claude offers (models), each as claude describes it (see ModelSettings.choicesOf in
// modelSettings.main.ts), and the slash commands it has (commands; see
// SlashCommandReplies.commandsOf in slashCommandReplies.main.ts), both read with care, as
// nothing promises their shape.
export interface InitializeReply {
  models?: unknown;
  commands?: unknown;
}
