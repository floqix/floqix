import { MarkdownTone } from './markdownTone';

// A reply Claude wrote, in the chat's own colours.
export class ReplyTone extends MarkdownTone {
  readonly className = 'reply-markdown';
}
