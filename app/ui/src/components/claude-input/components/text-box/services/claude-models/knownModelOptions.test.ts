// Tests for what claude has said where chats' claudes work (knownModelOptions.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import type { ClaudeBridge, ModelOptions } from '../../../../../../lib/bridge.ts';
import { ChangeNotifier } from '../../../../../../lib/changeNotifier.ts';
import { KnownModelOptions } from './knownModelOptions.ts';

// What claude answers where Claude Code's settings give model.
function optionsOf(model: string): ModelOptions {
  return { settings: { model }, effortLocked: false, choices: [] };
}

// How claude is asked in a test, where it answers what is in answers, one after another, and then
// nothing more.
function claudeThatAnswers(t: TestContext, ...answers: ModelOptions[]) {
  return t.mock.fn<ClaudeBridge['settings']>(async () => ({ options: answers.shift() }));
}

// Resolves once what claude was asked has been answered and taken in.
function answered() {
  return new Promise(setImmediate);
}

test('knows nothing of a place until claude has answered there', (t) => {
  // Given
  const known = new KnownModelOptions(claudeThatAnswers(t, optionsOf('Opus 5.5')), new ChangeNotifier());

  // When
  known.ask({ folder: '/code/app' });

  // Then
  assert.equal(known.at({ folder: '/code/app' }), undefined);
});

test('knows what claude answered at a place, by its host and its folder', async (t) => {
  // Given
  const known = new KnownModelOptions(claudeThatAnswers(t, optionsOf('Opus 5.5'), optionsOf('Sonnet 5.6')), new ChangeNotifier());

  // When
  known.ask({ folder: '/code/app' });
  known.ask({ folder: '/code/app', hostId: 3 });
  await answered();

  // Then
  const models = [known.at({ folder: '/code/app' }), known.at({ folder: '/code/app', hostId: 3 }), known.at({})].map((options) => options?.settings.model);
  assert.deepEqual(models, ['Opus 5.5', 'Sonnet 5.6', undefined]);
});

test('knows what claude answered about a model picked apart from what it answered with none', async (t) => {
  // Given
  const known = new KnownModelOptions(claudeThatAnswers(t, optionsOf('Opus 5.5'), optionsOf('Sonnet 5.6')), new ChangeNotifier());

  // When
  known.ask({ folder: '/code/app' });
  known.ask({ folder: '/code/app' }, 'sonnet');
  await answered();

  // Then
  const models = [known.at({ folder: '/code/app' }), known.at({ folder: '/code/app' }, 'sonnet')].map((options) => options?.settings.model);
  assert.deepEqual(models, ['Opus 5.5', 'Sonnet 5.6']);
});

test('tells whoever follows it that claude has answered', async (t) => {
  // Given
  const changes = new ChangeNotifier();
  const onChange = t.mock.fn();
  changes.subscribe(onChange);
  const known = new KnownModelOptions(claudeThatAnswers(t, optionsOf('Opus 5.5')), changes);

  // When
  known.ask({ folder: '/code/app' });
  await answered();

  // Then
  assert.equal(onChange.mock.callCount(), 1);
});

test('asks claude only once at a place until it has answered', async (t) => {
  // Given
  const askClaude = claudeThatAnswers(t, optionsOf('Opus 5.5'), optionsOf('Sonnet 5.6'));
  const known = new KnownModelOptions(askClaude, new ChangeNotifier());
  known.ask({ folder: '/code/app', hostId: 3 });

  // When
  known.ask({ folder: '/code/app', hostId: 3 });
  await answered();

  // Then
  const asked = askClaude.mock.calls.map((call) => call.arguments);
  assert.deepEqual(asked, [['/code/app', 3, undefined]]);
});

test('asks claude again at a place where it has answered', async (t) => {
  // Given
  const known = new KnownModelOptions(claudeThatAnswers(t, optionsOf('Opus 5.5'), optionsOf('Sonnet 5.6')), new ChangeNotifier());
  known.ask({ folder: '/code/app' });
  await answered();

  // When
  known.ask({ folder: '/code/app' });
  await answered();

  // Then
  assert.equal(known.at({ folder: '/code/app' })?.settings.model, 'Sonnet 5.6');
});

test("keeps what claude answered before when it doesn't say", async (t) => {
  // Given
  const known = new KnownModelOptions(claudeThatAnswers(t, optionsOf('Opus 5.5')), new ChangeNotifier());
  known.ask({ folder: '/code/app' });
  await answered();

  // When
  known.ask({ folder: '/code/app' });
  await answered();

  // Then
  assert.equal(known.at({ folder: '/code/app' })?.settings.model, 'Opus 5.5');
});

test("has what a chat's claude works with stand in for claude's answer, with no models to pick from", (t) => {
  // Given
  const known = new KnownModelOptions(claudeThatAnswers(t), new ChangeNotifier());

  // When
  known.standIn({ folder: '/code/app' }, { model: 'Sonnet 5.6', effort: 'low' });

  // Then
  assert.deepEqual(known.at({ folder: '/code/app' }), { settings: { model: 'Sonnet 5.6', effort: 'low' }, effortLocked: false, choices: [] });
});

test("doesn't take what stands in for claude's answer for one", (t) => {
  // Given
  const known = new KnownModelOptions(claudeThatAnswers(t), new ChangeNotifier());

  // When
  known.standIn({ folder: '/code/app' }, { model: 'Sonnet 5.6' });

  // Then
  assert.equal(known.answeredAt({ folder: '/code/app' }), undefined);
});

test("gives claude's answer rather than what stands in for it", async (t) => {
  // Given
  const known = new KnownModelOptions(claudeThatAnswers(t, optionsOf('Opus 5.5')), new ChangeNotifier());
  known.ask({ folder: '/code/app' });
  await answered();

  // When
  known.standIn({ folder: '/code/app' }, { model: 'Sonnet 5.6' });

  // Then
  assert.equal(known.at({ folder: '/code/app' })?.settings.model, 'Opus 5.5');
});

test("gives what claude said in the folder a fork's worktree came from until it has said in the worktree", async (t) => {
  // Given
  const known = new KnownModelOptions(claudeThatAnswers(t, optionsOf('Opus 5.5'), optionsOf('Sonnet 5.6')), new ChangeNotifier());
  const worktree = { folder: '/worktrees/app', hostId: 3, forkedFrom: '/code/app' };
  known.ask({ folder: '/code/app', hostId: 3 });
  await answered();
  const before = known.at(worktree)?.settings.model;

  // When
  known.ask(worktree);
  await answered();

  // Then
  assert.deepEqual([before, known.at(worktree)?.settings.model], ['Opus 5.5', 'Sonnet 5.6']);
});
