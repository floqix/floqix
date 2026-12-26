// Runs in the main process (see the top of main.ts): the questions Claude asks you
// through Claude Code's AskUserQuestion tool, which the chat asks in the conversation
// (see QuestionStep): read from what Claude called the tool with, as claude asks the app
// to answer the call (see permissionRequests.main.ts) and as the call becomes a step (see
// claudeSteps.main.ts); and your answers, as the page gives them and as claude reports
// them beside the call's result.
//
// claude takes your answers as what Claude called the tool with, given back with answers
// beside the questions: each question's text with the label you picked, the labels of
// several picks joined with ", ", or what you typed; or with response, a reply of your own
// in place of answering them, which Claude reads as "The user responded: ...". It reports
// the same beside the call's result (its tool_use_result).
import type { AskedQuestion, QuestionOption, QuestionsAnswer, ToolStep } from '../../../lib/bridge.ts';
import type { ToolUseResult } from '../../../lib/claude-client/interfaces/ToolUseResult.main.ts';

// Your answer to Claude's questions, as the page gives it (see QuestionsAnswer).
export type QuestionsReply = Pick<QuestionsAnswer, 'answers' | 'reply'>;

export class AskedQuestions {
  // The tool that asks you questions.
  static readonly TOOL = 'AskUserQuestion';

  // As AskUserQuestion takes them: at most four questions, of at most four options each.
  private static readonly MAX_QUESTIONS = 4;
  private static readonly MAX_OPTIONS = 4;

  // How much of each text is kept, in characters: far more than a question or an option
  // needs, and a preview's mockup, which is longer, up to 8K, as a step keeps a tool's
  // input (see StepPayloads.MAX_PAYLOAD).
  private static readonly MAX_TEXT = 2000;
  private static readonly MAX_PREVIEW = 8 * 1024;

  // The questions in what Claude called AskUserQuestion with (input), as the chat asks
  // them, each option with its preview when it has one; or undefined when it holds none
  // that can be asked: a question needs its text and an option needs its label.
  static of(input: Record<string, unknown> | undefined): AskedQuestion[] | undefined {
    const questions = Array.isArray(input?.questions) ? input.questions : [];
    const asked = questions.slice(0, AskedQuestions.MAX_QUESTIONS).flatMap((each) => {
      const question = AskedQuestions.questionOf(each);
      return question ? [question] : [];
    });
    return asked.length > 0 ? asked : undefined;
  }

  // What a question's step keeps of what Claude called the tool with (input): the
  // questions without their previews, which only asking them needs.
  static stepInput(input: Record<string, unknown> | undefined): Record<string, unknown> {
    const questions = AskedQuestions.of(input);
    if (!questions) return {};
    return {
      questions: questions.map((question) => ({
        ...question,
        options: question.options.map(({ label, description }) => ({ label, description })),
      })),
    };
  }

  // Your answers as claude reports them beside the call's result (details): what you
  // picked or typed for each question, by its text (answers), and the reply you wrote in
  // place of answering them (reply), when you did.
  static answered(details: ToolUseResult | undefined): Pick<ToolStep, 'answers' | 'reply'> {
    const answered: Pick<ToolStep, 'answers' | 'reply'> = {};
    const answers = details?.answers;
    if (answers && typeof answers === 'object' && !Array.isArray(answers)) {
      const kept = Object.entries(answers).flatMap(([question, answer]) => {
        const text = AskedQuestions.answerText(answer);
        return text === undefined ? [] : [[question, text] as const];
      });
      if (kept.length > 0) answered.answers = Object.fromEntries(kept);
    }
    const reply = details?.response;
    if (typeof reply === 'string' && reply.trim()) answered.reply = reply;
    return answered;
  }

  // Your answer as the page sends it (answers and reply), which the main process checks,
  // as it can't trust the page: answers is each question's text with a text, reply a text
  // that isn't blank, and one of them is there. Undefined when it isn't such an answer.
  static replyOf(answers: unknown, reply: unknown): QuestionsReply | undefined {
    if (typeof reply === 'string' && reply.trim()) return { reply };
    if (!answers || typeof answers !== 'object' || Array.isArray(answers)) return undefined;
    const entries = Object.entries(answers);
    if (entries.length === 0 || entries.length > AskedQuestions.MAX_QUESTIONS) return undefined;
    if (!entries.every(([, answer]) => typeof answer === 'string')) return undefined;
    // Each answer was just checked to be a text, which TypeScript can't carry over.
    return { answers: Object.fromEntries(entries) as Record<string, string> };
  }

  // What Claude called the tool with (input), given back to claude with your answer
  // (reply): with answers beside the questions, or with response, your reply in place of
  // answering them (see the top of this file).
  static withAnswer(input: Record<string, unknown> | undefined, reply: QuestionsReply): Record<string, unknown> {
    return { ...input, answers: reply.answers ?? {}, ...(reply.reply !== undefined && { response: reply.reply }) };
  }

  // A question as Claude wrote it (value), with its options, or undefined when it has no
  // text or no option with a label.
  private static questionOf(value: unknown): AskedQuestion | undefined {
    if (!value || typeof value !== 'object') return undefined;
    // An object from claude's JSON, each of whose fields is checked before use.
    const fields = value as Record<string, unknown>;
    const question = AskedQuestions.text(fields.question, AskedQuestions.MAX_TEXT);
    const options = (Array.isArray(fields.options) ? fields.options : []).slice(0, AskedQuestions.MAX_OPTIONS).flatMap((each) => {
      const option = AskedQuestions.optionOf(each);
      return option ? [option] : [];
    });
    if (!question || options.length === 0) return undefined;
    return { header: AskedQuestions.text(fields.header, AskedQuestions.MAX_TEXT) ?? '', question, options, multiSelect: fields.multiSelect === true };
  }

  // An option as Claude wrote it (value), or undefined when it has no label.
  private static optionOf(value: unknown): QuestionOption | undefined {
    if (!value || typeof value !== 'object') return undefined;
    // An object from claude's JSON, each of whose fields is checked before use.
    const fields = value as Record<string, unknown>;
    const label = AskedQuestions.text(fields.label, AskedQuestions.MAX_TEXT);
    if (!label) return undefined;
    const option: QuestionOption = { label, description: AskedQuestions.text(fields.description, AskedQuestions.MAX_TEXT) ?? '' };
    const preview = AskedQuestions.text(fields.preview, AskedQuestions.MAX_PREVIEW);
    if (preview) option.preview = preview;
    return option;
  }

  // A text Claude wrote (value), its first max characters, or undefined when it's no text
  // or blank.
  private static text(value: unknown, max: number) {
    return typeof value === 'string' && value.trim() ? value.slice(0, max) : undefined;
  }

  // An answer as claude reports it (value): a text, or several picks, joined with ", ".
  private static answerText(value: unknown) {
    if (typeof value === 'string') return value;
    if (Array.isArray(value) && value.every((each) => typeof each === 'string')) return value.join(', ');
    return undefined;
  }
}
