// How ReplyMarkdown draws its text: as a reply Claude wrote (ReplyTone), or as a summary
// of its thinking (ThinkingTone), in the chat's grey. Each carries the classes it gives
// the text (see ReplyMarkdown.css).
export abstract class MarkdownTone {
  abstract readonly className: string;
}
