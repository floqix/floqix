import type { PermissionRequest, ToolStep } from '@/lib/bridge';
import { AnsweredQuestions } from './components/answered-questions/AnsweredQuestions';
import { QuestionCard } from './components/question-card/QuestionCard';

// A call of Claude's that asks you questions (step, once claude has said Claude made it),
// in the conversation where Claude made it: while claude waits on your answer to it
// (request, in the run with the ID runId), the card that asks the questions
// (QuestionCard); once they're over, what came of them (AnsweredQuestions). Between the
// two, as your answer goes to claude and its result comes back, nothing.
interface QuestionStepProps {
  step?: ToolStep;
  request?: PermissionRequest;
  runId?: string | null;
}

export function QuestionStep({ step, request, runId }: QuestionStepProps) {
  if (request?.questions && runId) return <QuestionCard key={request.id} runId={runId} request={request} questions={request.questions} />;
  if (!step || step.status === 'running') return null;
  return <AnsweredQuestions step={step} />;
}
