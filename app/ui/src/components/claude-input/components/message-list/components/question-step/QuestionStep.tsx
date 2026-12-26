import type { PermissionAnswer, PermissionRequest, QuestionsAnswer, SendResult, ToolStep } from '@/lib/bridge';
import { AnsweredQuestions } from './components/answered-questions/AnsweredQuestions';
import { QuestionCard } from './components/question-card/QuestionCard';

// A call of Claude's that asks you questions (step, once claude has said Claude made it),
// in the conversation where Claude made it: while claude waits on your answer to it
// (request, in the run with the ID runId), the card that asks the questions and hands your
// answer to onAnswer (QuestionCard); once they're over, or your answer waits for the
// session's turn to run (see GivenAnswers.inSteps), what came of them (AnsweredQuestions).
// Between the two, as your answer goes to claude and its result comes back, nothing.
interface QuestionStepProps {
  step?: ToolStep;
  request?: PermissionRequest;
  runId?: string | null;
  onAnswer?: (answer: PermissionAnswer | QuestionsAnswer) => Promise<SendResult>;
}

export function QuestionStep({ step, request, runId, onAnswer }: QuestionStepProps) {
  if (request?.questions && runId && onAnswer) {
    return <QuestionCard key={request.id} runId={runId} request={request} questions={request.questions} onAnswer={onAnswer} />;
  }
  if (!step || step.status === 'running') return null;
  return <AnsweredQuestions step={step} />;
}
