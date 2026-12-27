import { randomUUID } from 'node:crypto';
import { Readable } from 'node:stream';
import { Answer } from '../../../../web-server/answer.ts';
import type { SiteRequest } from '../../../../web-server/siteRequest.ts';
import type { ToolCall } from '../../interfaces/ToolCall.ts';
import type { ModelReplies } from '../../model-replies/modelReplies.ts';
import { ClaudeRequestHandler } from '../claudeRequestHandler.ts';
import type { ContentBlock } from './ContentBlock.ts';
import type { MessagesRequest } from './MessagesRequest.ts';
import type { RequestMessage } from './RequestMessage.ts';

// Has the model reply to a conversation, as the Messages API streams a reply: an event for
// each part of it, as it comes. When it's to use a tool first, the reply is the call, and
// claude asks for another once it has used the tool.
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
    const at = messages.findLastIndex((each) => MessagesRequestHandler.said(each) !== undefined);
    const message = (at !== -1 && MessagesRequestHandler.said(messages[at])) || '';
    const call = this.replies.nextToolCall(message, MessagesRequestHandler.toolResults(messages.slice(at + 1)));
    const content = call ? MessagesRequestHandler.callEvents(call) : MessagesRequestHandler.textEvents(this.replies.parts(message));
    const events = MessagesRequestHandler.events(model, content, call ? 'tool_use' : 'end_turn');
    return Answer.streaming(200, { 'content-type': 'text/event-stream', 'request-id': 'req_test' }, Readable.from(events));
  }

  // What the user says in a message, without what Claude Code tells Claude beside it, in blocks
  // of their own that start with a tag, such as <system-reminder>. Undefined when there's nothing
  // else in it, or it's what a tool came to, which is a message of the user's too.
  private static said({ role, content }: RequestMessage) {
    if (role !== 'user') return undefined;
    if (typeof content === 'string') return content;
    // As the Messages API has it: blocks, when it isn't a string.
    return (content as ContentBlock[]).findLast(({ text }) => text !== undefined && !text.startsWith('<'))?.text;
  }

  // How many tools have given a result in messages, of which one message may have several.
  private static toolResults(messages: RequestMessage[]) {
    // As the Messages API has it: blocks, when it isn't a string.
    return messages.flatMap(({ content }) => (typeof content === 'string' ? [] : (content as ContentBlock[]))).filter(({ type }) => type === 'tool_result').length;
  }

  // The events of a reply by model, around those of its content, and why it ends (stopReason). It
  // has an ID of its own, as claude takes replies of the same ID as parts of one.
  private static async *events(model: string, content: AsyncIterable<Buffer>, stopReason: string) {
    const usage = { input_tokens: 10, output_tokens: 1, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 };
    yield MessagesRequestHandler.event('message_start', { message: { id: `msg_${randomUUID()}`, type: 'message', role: 'assistant', model, content: [], stop_reason: null, stop_sequence: null, usage } });
    yield* content;
    yield MessagesRequestHandler.event('message_delta', { delta: { stop_reason: stopReason, stop_sequence: null }, usage: { output_tokens: 10 } });
    yield MessagesRequestHandler.event('message_stop', {});
  }

  // The events of text that comes in parts.
  private static async *textEvents(parts: AsyncIterable<string>) {
    yield MessagesRequestHandler.event('content_block_start', { index: 0, content_block: { type: 'text', text: '' } });
    for await (const text of parts) yield MessagesRequestHandler.event('content_block_delta', { index: 0, delta: { type: 'text_delta', text } });
    yield MessagesRequestHandler.event('content_block_stop', { index: 0 });
  }

  // The events of a call of a tool.
  private static async *callEvents({ name, input }: ToolCall) {
    yield MessagesRequestHandler.event('content_block_start', { index: 0, content_block: { type: 'tool_use', id: `toolu_${randomUUID()}`, name, input: {} } });
    yield MessagesRequestHandler.event('content_block_delta', { index: 0, delta: { type: 'input_json_delta', partial_json: JSON.stringify(input) } });
    yield MessagesRequestHandler.event('content_block_stop', { index: 0 });
  }

  private static event(type: string, data: object) {
    return Buffer.from(`event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`);
  }
}
