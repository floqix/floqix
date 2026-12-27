import { Readable } from 'node:stream';
import { Answer } from '../../../../web-server/answer.ts';
import type { SiteRequest } from '../../../../web-server/siteRequest.ts';
import type { ModelReplies } from '../../model-replies/modelReplies.ts';
import { ClaudeRequestHandler } from '../claudeRequestHandler.ts';
import type { MessagesRequest } from './MessagesRequest.ts';

// Has the model reply to a conversation, as the Messages API streams a reply: an event for
// each part of it, as it comes.
export class MessagesRequestHandler extends ClaudeRequestHandler {
  private readonly replies: ModelReplies;

  constructor(replies: ModelReplies) {
    super();
    this.replies = replies;
  }

  isMatch(request: SiteRequest) {
    return request.isFor('POST', 'api.anthropic.com', '/v1/messages');
  }

  async handle({ body }: SiteRequest) {
    // As claude sends it.
    const { model, messages } = JSON.parse(body) as MessagesRequest;
    const parts = this.replies.parts(MessagesRequestHandler.lastSaid(messages));
    return new Answer(200, { 'content-type': 'text/event-stream', 'request-id': 'req_test' }, Readable.from(MessagesRequestHandler.events(model, parts)));
  }

  // What the user said last, without what Claude Code tells Claude beside it, in blocks of
  // their own that start with a tag, such as <system-reminder>.
  private static lastSaid(messages: MessagesRequest['messages']) {
    const content = messages.findLast(({ role }) => role === 'user')?.content ?? '';
    if (typeof content === 'string') return content;
    return content.findLast(({ text }) => text !== undefined && !text.startsWith('<'))?.text ?? '';
  }

  // The events of a reply by model whose text comes in parts.
  private static async *events(model: string, parts: AsyncIterable<string> | Iterable<string>) {
    const usage = { input_tokens: 10, output_tokens: 1, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 };
    yield MessagesRequestHandler.event('message_start', { message: { id: 'msg_test', type: 'message', role: 'assistant', model, content: [], stop_reason: null, stop_sequence: null, usage } });
    yield MessagesRequestHandler.event('content_block_start', { index: 0, content_block: { type: 'text', text: '' } });
    for await (const text of parts) yield MessagesRequestHandler.event('content_block_delta', { index: 0, delta: { type: 'text_delta', text } });
    yield MessagesRequestHandler.event('content_block_stop', { index: 0 });
    yield MessagesRequestHandler.event('message_delta', { delta: { stop_reason: 'end_turn', stop_sequence: null }, usage: { output_tokens: 10 } });
    yield MessagesRequestHandler.event('message_stop', {});
  }

  private static event(type: string, data: object) {
    return Buffer.from(`event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`);
  }
}
