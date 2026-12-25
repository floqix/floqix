// What claude printed in runs of its own in December 2026, for the mock claude to answer
// with (see MockClaudeCli): a turn that reads a file and sums it up, and what it says while
// it isn't signed in.
import type { MockMessage } from '../interfaces/MockMessage.main.ts';

export class RecordedTurns {
  // The model claude said it worked with then, which the mock says it works with too.
  static readonly MODEL = 'claude-opus-5-5';

  // The file Claude reads in MESSAGES, notes.txt, and its reply.
  private static readonly NOTES = [
    'The community garden on Elm Street opened in April with twenty-four raised beds. Each',
    'bed is rented for a season by a household from the neighbourhood, and the waiting list',
    'already has thirty names on it. Volunteers built the beds from reclaimed timber donated',
    'by a local builder, and the city paid for a water line and two rain barrels.',
    '',
    'The garden committee meets on the first Saturday of each month. This year it wants to',
    'add a tool shed, a compost area shared by all the beds, and a small bed of herbs that',
    'anyone may pick from. It also plans a harvest supper in September, where each household',
    'brings a dish made from what it grew.',
    '',
    'Problems so far: slugs in the lettuce, one bed left untended since June, and arguments',
    'over who may use the long hose on weekends. The committee has proposed a hose rota.',
    '',
  ].join('\n');

  private static readonly REPLY = [
    'The Elm Street community garden opened in April with twenty-four raised beds, rented seasonally by neighbourhood households; ' +
      'thirty names are already on the waiting list. Volunteers built the beds from reclaimed timber donated by a local builder, ' +
      'and the city paid for a water line and two rain barrels.',
    '',
    'The garden committee meets on the first Saturday of each month. This year it wants a tool shed, a shared compost area and ' +
      'a small herb bed open to everyone, and plans a September harvest supper where households bring dishes made from their own produce.',
    '',
    'Problems so far are slugs in the lettuce, a bed untended since June, and weekend arguments over the long hose, ' +
      'for which the committee has proposed a rota.',
    '',
    '*(122 words)*',
  ].join('\n');

  // The messages it answers every message with, for now: what claude printed in a run in
  // December 2026, when asked to read notes.txt and sum it up, at the times it printed
  // each, but with the 89 seconds it thought before its reply cut to 3.5. Each is one line
  // of stream-json, without the session's ID or an ID of its own, which it gets as it's
  // printed (see ofSession).
  static readonly MESSAGES: MockMessage[] = [
    {
      at: 1695,
      line: JSON.stringify({
        type: 'assistant',
        message: {
          model: RecordedTurns.MODEL,
          id: 'msg_mock_1',
          type: 'message',
          role: 'assistant',
          content: [{ type: 'thinking', thinking: '', signature: 'mock' }],
          stop_reason: null,
        },
        parent_tool_use_id: null,
      }),
    },
    {
      at: 2133,
      line: JSON.stringify({
        type: 'assistant',
        message: {
          model: RecordedTurns.MODEL,
          id: 'msg_mock_1',
          type: 'message',
          role: 'assistant',
          content: [{ type: 'tool_use', id: 'toolu_mock_1', name: 'Read', input: { file_path: 'notes.txt' } }],
          stop_reason: null,
        },
        parent_tool_use_id: null,
      }),
    },
    {
      at: 2244,
      line: JSON.stringify({
        type: 'user',
        message: {
          role: 'user',
          content: [
            {
              tool_use_id: 'toolu_mock_1',
              type: 'tool_result',
              content: RecordedTurns.NOTES.split('\n')
                .map((line, index) => `${index + 1}\t${line}`)
                .join('\n'),
            },
          ],
        },
        parent_tool_use_id: null,
        tool_use_result: {
          type: 'text',
          file: { filePath: 'notes.txt', content: RecordedTurns.NOTES, numLines: 13, startLine: 1, totalLines: 13 },
        },
      }),
    },
    {
      at: 5738,
      line: JSON.stringify({
        type: 'assistant',
        message: {
          model: RecordedTurns.MODEL,
          id: 'msg_mock_2',
          type: 'message',
          role: 'assistant',
          content: [{ type: 'thinking', thinking: '', signature: 'mock' }],
          stop_reason: null,
        },
        parent_tool_use_id: null,
      }),
    },
    {
      at: 5745,
      line: JSON.stringify({
        type: 'assistant',
        message: {
          model: RecordedTurns.MODEL,
          id: 'msg_mock_2',
          type: 'message',
          role: 'assistant',
          content: [{ type: 'text', text: RecordedTurns.REPLY }],
          stop_reason: null,
        },
        parent_tool_use_id: null,
      }),
    },
    {
      at: 5763,
      line: JSON.stringify({
        type: 'result',
        subtype: 'success',
        is_error: false,
        duration_ms: 5180,
        duration_api_ms: 4793,
        num_turns: 2,
        result: RecordedTurns.REPLY,
        stop_reason: 'end_turn',
        usage: {
          input_tokens: 4,
          cache_creation_input_tokens: 32178,
          cache_read_input_tokens: 28253,
          output_tokens: 12081,
          iterations: [{ input_tokens: 2, output_tokens: 11956, cache_read_input_tokens: 28253, cache_creation_input_tokens: 3925, type: 'message' }],
        },
        modelUsage: {
          [RecordedTurns.MODEL]: {
            inputTokens: 4,
            outputTokens: 12081,
            cacheReadInputTokens: 28253,
            cacheCreationInputTokens: 32178,
            contextWindow: 1_000_000,
            maxOutputTokens: 128_000,
          },
        },
        permission_denials: [],
      }),
    },
  ];

  // What it answers a message with while it isn't signed in, as claude 2.1.352 did in a
  // container of the app's in December 2026: at once, without asking the model.
  private static readonly SIGNED_OUT_TEXT = 'Not logged in · Please run /login';

  static readonly SIGNED_OUT: MockMessage[] = [
    {
      at: 1684,
      line: JSON.stringify({
        type: 'assistant',
        message: {
          model: '<synthetic>',
          id: 'msg_mock_signed_out',
          type: 'message',
          role: 'assistant',
          content: [{ type: 'text', text: RecordedTurns.SIGNED_OUT_TEXT }],
          stop_reason: 'stop_sequence',
        },
        parent_tool_use_id: null,
        error: 'authentication_failed',
        api_error: 'no_credential',
      }),
    },
    {
      at: 1738,
      line: JSON.stringify({
        type: 'result',
        subtype: 'success',
        is_error: true,
        api_error: 'no_credential',
        duration_ms: 71,
        duration_api_ms: 0,
        num_turns: 1,
        result: RecordedTurns.SIGNED_OUT_TEXT,
        stop_reason: 'stop_sequence',
        permission_denials: [],
      }),
    },
  ];
}
