import { randomUUID } from 'node:crypto';
import { Readable } from 'node:stream';
import { SiteAnswer } from '../../../../siteAnswer.ts';
import type { SiteRequest } from '../../../../siteRequest.ts';
import type { ToolCall } from '../../interfaces/ToolCall.ts';
import type { ModelReplies } from '../../model-replies/modelReplies.ts';
import type { ModelRequests } from '../../modelRequests.ts';
import { ClaudeRequestHandler } from '../claudeRequestHandler.ts';
import type { ContentBlock } from './interfaces/ContentBlock.ts';
import type { MessagesRequest } from './interfaces/MessagesRequest.ts';
import type { RequestMessage } from './interfaces/RequestMessage.ts';

// Has the model reply to a conversation, as the Messages API streams a reply: an event for
// each part of it, as it comes. When it's to use a tool first, the reply is the call, and
// claude asks for another once it has used the tool. It keeps what claude asked with, for each
// message (requests). A reply that isn't to stream, which claude asks for only to try a model
// out, such as one that /model names by its ID, comes whole.
export class MessagesRequestHandler extends ClaudeRequestHandler {
  private readonly replies: ModelReplies;
  private readonly requests: ModelRequests;

  constructor(replies: ModelReplies, requests: ModelRequests) {
    super();
    this.replies = replies;
    this.requests = requests;
  }

  isMatch(request: SiteRequest) {
    return request.isFor('POST', 'api.anthropic.com', '/v1/messages');
  }

  async handle({ body }: SiteRequest) {
    // As claude sends it.
    const { model, messages, output_config: output, stream } = JSON.parse(body) as MessagesRequest;
    const at = messages.findLastIndex((each) => MessagesRequestHandler.said(each) !== undefined);
    const message = (at !== -1 && MessagesRequestHandler.said(messages[at])) || '';
    this.requests.add(message, { model, effort: output?.effort });
    if (!stream) return MessagesRequestHandler.whole(model, this.replies.parts(message));
    const call = this.replies.nextToolCall(message, MessagesRequestHandler.toolResults(messages.slice(at + 1)));
    const content = call ? MessagesRequestHandler.callEvents(call) : MessagesRequestHandler.textEvents(this.replies.parts(message));
    const events = MessagesRequestHandler.events(model, content, call ? 'tool_use' : 'end_turn');
    return SiteAnswer.streaming(200, { 'content-type': 'text/event-stream', 'request-id': 'req_test' }, Readable.from(events));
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

  // A reply by model that has only started, so it has no content yet, nor a reason why it ended.
  // It has an ID of its own, as claude takes replies of the same ID as parts of one.
  private static message(model: string) {
    const usage = { input_tokens: 10, output_tokens: 1, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 };
    return { id: `msg_${randomUUID()}`, type: 'message', role: 'assistant', model, content: [], stop_reason: null, stop_sequence: null, usage };
  }

  // A reply by model of text that comes in parts, once all of it has.
  private static async whole(model: string, parts: AsyncIterable<string>) {
    const text = (await Readable.from(parts).toArray()).join('');
    return SiteAnswer.json({ ...MessagesRequestHandler.message(model), content: [{ type: 'text', text }], stop_reason: 'end_turn' });
  }

  // The events of a reply by model, around those of its content, and why it ends (stopReason).
  private static async *events(model: string, content: AsyncIterable<Buffer>, stopReason: string) {
    yield MessagesRequestHandler.event('message_start', { message: MessagesRequestHandler.message(model) });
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
