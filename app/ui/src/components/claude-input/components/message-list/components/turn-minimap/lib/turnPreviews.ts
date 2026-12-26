import type { ChatMessage } from '@/lib/bridge';

// What the card beside each of the minimap's ticks says of its turn (see TurnPreview).
export class TurnPreviews {
  // The most a card holds of your message and of Claude's reply, in characters.
  private static readonly TITLE_LIMIT = 120;
  private static readonly DETAIL_LIMIT = 240;

  // Each turn of a conversation (messages): the message you sent, or for files sent alone
  // their names (title), and the last of Claude's replies in the turn, unless it says the
  // same (detail). A turn still waiting for its reply, or one that ended in an error, has
  // only the message.
  static of(messages: ChatMessage[]) {
    const turns: { title: string; reply: string }[] = [];
    for (const message of messages) {
      if (message.role === 'user') {
        const sent = message.text || (message.files ?? []).map((file) => file.name).join(', ');
        turns.push({ title: TurnPreviews.plainText(sent, TurnPreviews.TITLE_LIMIT), reply: '' });
      } else if (message.role === 'claude' && message.text?.trim()) {
        const turn = turns.at(-1);
        if (turn) turn.reply = message.text;
      }
    }
    return turns.map(({ title, reply }) => {
      const detail = reply ? TurnPreviews.plainText(reply, TurnPreviews.DETAIL_LIMIT) : '';
      return { title, detail: detail && detail !== title ? detail : '' };
    });
  }

  // Plain text from Markdown for a card, cut to limit characters with an ellipsis: a code
  // block becomes "code block", a link its text, Markdown's own characters become spaces,
  // and runs of white space one space.
  private static plainText(markdown: string, limit: number) {
    const plain = markdown
      .replace(/```[\s\S]*?```/g, ' code block ')
      .replace(/\[([^\]]+)]\([^)]*\)/g, '$1')
      .replace(/[*_`#>~]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return plain.length > limit ? `${plain.slice(0, limit - 1).trimEnd()}…` : plain;
  }
}
