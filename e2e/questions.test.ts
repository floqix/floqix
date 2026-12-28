// The questions Claude asks you with choices, in a card in the conversation where it
// asked them, one at a time, with an option's preview beside the options or, in the
// narrowest window, under them, and what each way of answering does: picking, writing in
// the text box in place of picking, or skipping, which stops Claude (see
// app/ui/src/components/claude-input/components/message-list/components/question-step/).
import { test, type TestContext } from 'node:test';
import { App } from './lib/app/app.ts';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';
import { Turn } from './lib/turn.ts';
import type { TurnLine } from './lib/interfaces/TurnLine.ts';

const TIMEOUT = 300_000;

// The card in the conversation that asks Claude's questions.
const QUESTION_CARD = { selector: '[role="group"][aria-label="Questions from Claude"]' };

// The chat: its conversation, its text box and its side panel.
const CHAT = { selector: '[data-chat]' };

// The row at the end of the conversation while Claude works, which never holds still: its
// dots beat, and its timer counts.
const THINKING_ROW = { selector: 'div:has(> span > .thinking-lattice)' };

// The questions Claude asks: one with an option it recommends, one whose options have
// previews, and one where you may pick more than one.
const QUESTIONS = [
  {
    question: 'How should the watering rota go out?',
    header: 'Rota',
    options: [
      { label: 'By email (Recommended)', description: 'Each gardener gets their weeks by email.' },
      { label: 'On the noticeboard', description: 'One sheet by the shed door.' },
    ],
    multiSelect: false,
  },
  {
    question: 'How should the rota look?',
    header: 'Layout',
    options: [
      { label: 'A table', description: 'A row for each week.', preview: 'Week | Beds 1-4 | Beds 5-8\n-----+----------+---------\n  1  | Ana      | Sam\n  2  | Lee      | Ana' },
      { label: 'A list', description: 'A line for each week.', preview: 'Week 1: Ana (beds 1-4), Sam (beds 5-8)\nWeek 2: Lee (beds 1-4), Ana (beds 5-8)' },
    ],
    multiSelect: false,
  },
  {
    question: 'Which beds go on it?',
    header: 'Beds',
    options: [
      { label: 'Vegetable beds', description: 'The eight raised beds.' },
      { label: 'Herb spiral', description: 'By the gate.' },
      { label: 'Orchard', description: 'The six apple trees.' },
    ],
    multiSelect: true,
  },
];

// claude's request for Claude's call that asks the questions, as claude asks the app to
// answer it.
const ASK = { tool_name: 'AskUserQuestion', display_name: 'AskUserQuestion', input: { questions: QUESTIONS }, tool_use_id: 'questions-1', requires_user_interaction: true };

// A turn in which Claude asks its questions, then, answered as details says, goes on and
// answers with reply.
function askingTurn(details: object, reply: string) {
  return new Turn()
    .text("I'll draw up the watering rota. A few choices are yours first.")
    .call('questions-1', 'AskUserQuestion', { questions: QUESTIONS })
    .ask('ask-1', ASK)
    .result('questions-1', 'Your questions have been answered.', { details })
    .reply(reply).lines;
}

// The turn as you answer the questions as the tests below do.
const ANSWERED = askingTurn(
  {
    questions: QUESTIONS,
    answers: {
      'How should the watering rota go out?': 'By email (Recommended)',
      'How should the rota look?': 'A table',
      'Which beds go on it?': 'Vegetable beds, Herb spiral',
    },
  },
  "I've drawn up the rota as a table, to go out by email.",
);

// An app whose Claude, for the message sent, waits on your answers to its questions in
// turn.
async function asking(t: TestContext, turn: TurnLine[] = ANSWERED) {
  const app = await AppFolders.make(t).startApp({ claude: [turn] });
  await app.send('Draw up a watering rota for the summer');
  await app.find({ name: 'How should the watering rota go out?' });
  return app;
}

// Picks an answer to the first two of Claude's questions in app, and goes on to the last, where
// it ticks the first two options of three.
async function answerEach(app: App) {
  await app.click({ selector: '[role="radio"]', name: 'By email' });
  await app.click({ selector: 'button', name: 'Next' });
  await app.click({ selector: '[role="radio"]', name: 'A table' });
  await app.click({ selector: 'button', name: 'Next' });
  // The card grows for the last question, and the conversation glides to keep its end in
  // view, which can start a moment late on a slow machine: wait for it to stop.
  await app.waitUntilStill({ selector: '[role="checkbox"]', name: 'Vegetable beds' });
  await app.click({ selector: '[role="checkbox"]', name: 'Vegetable beds' });
  await app.click({ selector: '[role="checkbox"]', name: 'Herb spiral' });
}

test('Claude asks its questions in the conversation, one at a time, and the text box stays under it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [ANSWERED] });

  // When
  await app.send('Draw up a watering rota for the summer');
  await app.find({ name: 'How should the watering rota go out?' });

  // Then
  Screenshots.check({ 'questions-asked': await app.screenshot({ mask: [THINKING_ROW], crops: [{ component: 'claude-input/components/message-list/components/question-step', name: 'asking', of: [QUESTION_CARD] }, { component: 'claude-input/components/message-list/components/question-step/components/question-card', name: 'first-question', of: [QUESTION_CARD] }, { component: 'claude-input/components/message-list/components/question-step/components/question-card/components/choice-list', name: 'options', of: [{ selector: '[role="radiogroup"]', within: QUESTION_CARD }] }, { component: 'claude-input', name: 'asking-questions', of: [CHAT] }] }) });
});

test("Next goes on to the next question, whose options' previews show beside them", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await asking(t);
  await app.click({ selector: '[role="radio"]', name: 'By email' });

  // When
  await app.click({ selector: 'button', name: 'Next' });
  await app.find({ name: 'How should the rota look?' });

  // Then
  Screenshots.check({ 'questions-preview': await app.screenshot({ mask: [THINKING_ROW], crops: [{ component: 'claude-input/components/message-list/components/question-step/components/question-card', name: 'preview', of: [QUESTION_CARD] }, { component: 'claude-input/components/message-list/components/question-step/components/question-card/components/choice-list', name: 'with-preview', of: [{ selector: 'div.\\@container', within: QUESTION_CARD }] }] }) });
});

test("in the narrowest window, an option's preview shows under the options", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await asking(t);
  await app.click({ selector: '[role="radio"]', name: 'By email' });
  await app.click({ selector: 'button', name: 'Next' });
  await app.find({ name: 'How should the rota look?' });

  // When
  await app.resize(App.NARROWEST, 600);

  // Then
  Screenshots.check({ 'questions-preview-narrow': await app.screenshot({ mask: [THINKING_ROW], crops: [{ component: 'claude-input/components/message-list/components/question-step/components/question-card', name: 'preview-narrow', of: [QUESTION_CARD] }] }) });
});

test('Other, under the options, takes an answer of your own', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await asking(t);

  // When
  await app.click({ selector: 'label', pattern: /^Other/ });
  await app.waitForFocus({ name: 'Your own answer' });
  await app.type('By email, with a sheet on the noticeboard for the gardeners who have none');

  // Then
  Screenshots.check({ 'questions-own-answer': await app.screenshot({ mask: [THINKING_ROW], crops: [{ component: 'claude-input/components/message-list/components/question-step/components/question-card', name: 'own-answer', of: [QUESTION_CARD] }, { component: 'claude-input/components/message-list/components/question-step/components/question-card/components/choice-list', name: 'other-picked', of: [{ selector: '[role="radiogroup"]', within: QUESTION_CARD }] }] }) });
});

test('in the card, a number key picks an option and Enter goes on', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await asking(t);
  await app.click({ name: 'How should the watering rota go out?' });

  // When
  await app.press('1');
  await app.press('Enter');
  await app.find({ name: 'How should the rota look?' });

  // Then
  Screenshots.check({ 'questions-preview': await app.screenshot({ mask: [THINKING_ROW] }) });
});

test('a question where you may pick more than one has a checkbox for each option', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await asking(t);

  // When
  await answerEach(app);

  // Then
  Screenshots.check({ 'questions-checkboxes': await app.screenshot({ mask: [THINKING_ROW], crops: [{ component: 'claude-input/components/message-list/components/question-step/components/question-card', name: 'several-picked', of: [QUESTION_CARD] }, { component: 'claude-input/components/message-list/components/question-step/components/question-card/components/choice-list', name: 'checkboxes', of: [{ selector: '[role="group"]', name: 'Which beds go on it?' }] }, { component: 'common', name: 'checkbox-unchecked', of: [{ selector: '[role="checkbox"]', name: 'Orchard' }] }] }) });
});

test('Send answers gives Claude your answers, which stay in the conversation under a line that opens onto them', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await asking(t);
  await answerEach(app);
  await app.click({ selector: 'button', name: 'Send answers' });
  // Claude's turn has ended once its answer has its "Worked for", and the line has moved
  // into the answer with the rest of the turn's steps.
  await app.find({ pattern: /^Worked for \d+s$/ });

  // When
  await app.click({ name: 'Answered 3 questions' });
  await app.find({ name: 'Vegetable beds, Herb spiral' });

  // Then
  Screenshots.check({ 'questions-answered': await app.screenshot({ crops: [{ component: 'claude-input/components/message-list/components/question-step', name: 'answered', of: [{ selector: 'button', name: 'Answered 3 questions' }, { selector: 'dl' }] }, { component: 'claude-input/components/message-list/components/question-step/components/answered-questions', name: 'answered-open', of: [{ selector: 'button', name: 'Answered 3 questions' }, { selector: 'dl' }] }] }) });
});

test('a message sent from the text box while Claude asks answers its questions in your own words', { timeout: TIMEOUT }, async (t) => {
  // Given
  const reply = 'Neither, put a list on the noticeboard.';
  const app = await asking(t, askingTurn({ questions: QUESTIONS, answers: {}, response: reply }, "I'll put a list on the noticeboard."));

  // When
  await app.send(reply);
  await app.find({ name: "I'll put a list on the noticeboard." });

  // Then
  Screenshots.check({ 'questions-replied': await app.screenshot({ crops: [{ component: 'claude-input/components/message-list/components/question-step/components/answered-questions', name: 'own-words', of: [{ name: 'Answered in your own words' }, { selector: 'p', name: 'Neither, put a list on the noticeboard.' }] }] }) });
});

test("Skip tells Claude you'd rather not answer, and stops it", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await asking(t);

  // When
  // The button shows its key, Esc, after its name.
  await app.click({ selector: 'button', pattern: /^Skip/ });
  await app.find({ name: 'You stopped Claude' });

  // Then
  Screenshots.check({ 'questions-skipped': await app.screenshot({ crops: [{ component: 'claude-input/components/message-list/components/question-step/components/answered-questions', name: 'skipped', of: [{ selector: 'button', pattern: /^Skipped 3 questions/ }] }] }) });
});
