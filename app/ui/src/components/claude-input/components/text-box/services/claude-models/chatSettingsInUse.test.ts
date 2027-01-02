// Tests for what the claude of one chat says it works with, and what it has claude asked
// (chatSettingsInUse.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test, type Mock, type TestContext } from 'node:test';
import type { ClaudeBridge, ModelOptions, PickSwitch, SettingsInUse } from '../../../../../../lib/bridge.ts';
import { ChangeNotifier } from '../../../../../../lib/changeNotifier.ts';
import { ChatSettingsInUse } from './chatSettingsInUse.ts';
import { KnownModelOptions } from './knownModelOptions.ts';

// Where the chat's claude works in the tests.
const PLACE = { folder: '/code/app', hostId: 3 };

// What claude answers there with no model picked, and with Sonnet.
const OPUS: ModelOptions = { settings: { model: 'Opus 5.5', effort: 'high' }, effortLocked: false, choices: [] };
const SONNET: ModelOptions = { settings: { model: 'Sonnet 5.6', effort: 'medium' }, effortLocked: false, choices: [] };

// The chat, with how claude is asked for it, which answers OPUS, or SONNET for a model picked.
function chatOf(t: TestContext) {
  const askClaude = t.mock.fn<ClaudeBridge['settings']>(async (_folder, _hostId, model) => ({ options: model === undefined ? OPUS : SONNET }));
  const known = new KnownModelOptions(askClaude, new ChangeNotifier());
  const chat = new ChatSettingsInUse(known);
  chat.worksAt(PLACE);
  return { chat, known, askClaude };
}

// The chat once claude has answered where it works.
async function answeredChatOf(t: TestContext) {
  const given = chatOf(t);
  given.known.ask(PLACE);
  await answered();
  given.askClaude.mock.resetCalls();
  return given;
}

// Resolves once what claude was asked has been answered and taken in.
function answered() {
  return new Promise(setImmediate);
}

// Which model claude was asked about, each time it was asked.
function askedAbout(askClaude: Mock<ClaudeBridge['settings']>) {
  return askClaude.mock.calls.map((call) => call.arguments[2] ?? 'none');
}

// What the chat's claude says it works with, with nothing picked.
function inUse(model: string): SettingsInUse {
  return { settings: { model, effort: 'high' }, pick: {} };
}

test('asks claude where the chat works while the chat has no claude', async (t) => {
  // Given
  const { chat, askClaude } = await answeredChatOf(t);

  // When
  chat.ask(PLACE, {});

  // Then
  assert.deepEqual(askedAbout(askClaude), ['none']);
});

test("asks nothing while the chat's claude works with what claude answered there", async (t) => {
  // Given
  const { chat, askClaude } = await answeredChatOf(t);
  chat.take(inUse('Opus 5.5'));

  // When
  chat.ask(PLACE, {});

  // Then
  assert.deepEqual(askedAbout(askClaude), []);
});

test("asks again once Claude Code's settings give another model than claude answered", async (t) => {
  // Given
  const { chat, askClaude } = await answeredChatOf(t);
  chat.take(inUse('Haiku 5.5'));

  // When
  chat.ask(PLACE, {});

  // Then
  assert.deepEqual(askedAbout(askClaude), ['none']);
});

test("asks about a model picked with no effort level until the chat's claude works with it", async (t) => {
  // Given
  const { chat, askClaude } = await answeredChatOf(t);
  const pick = { model: 'sonnet' };
  chat.take(inUse('Opus 5.5'));
  chat.ask(PLACE, pick);
  await answered();
  chat.take({ settings: SONNET.settings, pick });

  // When
  chat.ask(PLACE, pick);

  // Then
  assert.deepEqual(askedAbout(askClaude), ['sonnet']);
});

test('asks only once about a model picked with an effort level', async (t) => {
  // Given
  const { chat, askClaude } = await answeredChatOf(t);
  const pick = { model: 'sonnet', effort: 'low' };
  chat.take(inUse('Opus 5.5'));
  chat.ask(PLACE, pick);
  await answered();

  // When
  chat.ask(PLACE, pick);

  // Then
  assert.deepEqual(askedAbout(askClaude), ['sonnet']);
});

test("gives what claude said of a model picked since the chat's claude last spoke", async (t) => {
  // Given
  const { chat } = await answeredChatOf(t);
  const pick = { model: 'sonnet' };
  chat.take(inUse('Opus 5.5'));
  chat.ask(PLACE, pick);
  await answered();

  // When
  const shown = chat.inUseFor(PLACE, pick);

  // Then
  assert.deepEqual(shown, { settings: SONNET.settings, pick });
});

test("gives what the chat's claude said until claude has said of the model picked since", async (t) => {
  // Given
  const { chat } = await answeredChatOf(t);
  chat.take(inUse('Opus 5.5'));

  // When
  const shown = chat.inUseFor(PLACE, { model: 'sonnet' });

  // Then
  assert.deepEqual(shown, inUse('Opus 5.5'));
});

test("has what the chat's claude works with stand in for claude's answer where it works", (t) => {
  // Given
  const { chat, known } = chatOf(t);

  // When
  chat.take(inUse('Haiku 5.5'));

  // Then
  assert.deepEqual(known.at(PLACE)?.settings, { model: 'Haiku 5.5', effort: 'high' });
});

test("doesn't have it stand in with a model picked", (t) => {
  // Given
  const { chat, known } = chatOf(t);

  // When
  chat.take({ settings: SONNET.settings, pick: { model: 'sonnet' } });

  // Then
  assert.equal(known.at(PLACE), undefined);
});

test('hands on each switch once, in the order they were made', (t) => {
  // Given
  const { chat } = chatOf(t);
  const toMax: PickSwitch = { id: 'first', from: {}, to: { effort: 'max' } };
  const toSonnet: PickSwitch = { id: 'second', from: { effort: 'max' }, to: { model: 'sonnet', effort: 'max' } };
  const onSwitch = t.mock.fn<(switched: PickSwitch) => void>();
  chat.take({ settings: { model: 'Opus 5.5', effort: 'max' }, pick: toMax.to, switched: toMax });
  chat.take({ settings: { model: 'Sonnet 5.6', effort: 'max' }, pick: toSonnet.to, switched: toSonnet });

  // When
  chat.takeSwitches(onSwitch);
  chat.takeSwitches(onSwitch);

  // Then
  const handed = onSwitch.mock.calls.map((call) => call.arguments[0]);
  assert.deepEqual(handed, [toMax, toSonnet]);
});

test('has a claude until it hears that it has ended', (t) => {
  // Given
  const { chat } = chatOf(t);
  const before = chat.hasClaude();
  chat.take(inUse('Opus 5.5'));
  const meanwhile = chat.hasClaude();

  // When
  chat.take();

  // Then
  assert.deepEqual([before, meanwhile, chat.hasClaude()], [false, true, false]);
});
