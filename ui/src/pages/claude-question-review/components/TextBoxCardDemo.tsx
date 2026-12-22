import { ReplyMarkdown } from '@/components/claude-input/components/message-list/components/reply-markdown/ReplyMarkdown';
import { AnsweredRow } from '@/pages/claude-question-review/components/AnsweredRow';
import { DemoChat } from '@/pages/claude-question-review/components/DemoChat';
import { DemoTextBox } from '@/pages/claude-question-review/components/DemoTextBox';
import { QuestionCard } from '@/pages/claude-question-review/components/QuestionCard';
import { AnswerSheet } from '@/pages/claude-question-review/lib/answerSheet';
import { SampleQuestions } from '@/pages/claude-question-review/lib/sampleQuestions';

// The demo of Claude's questions in a card in the text box's place, one at a time
// (QuestionCard), as a permission request comes. Once they've ended, the text box is
// back, and the conversation keeps a line that opens onto your answers (AnsweredRow),
// then Claude's next reply, or, when you skipped them, that you stopped Claude.
export function TextBoxCardDemo() {
  const sheet = AnswerSheet.useAnswerSheet(SampleQuestions.QUESTIONS);
  const ended = sheet.ended();

  return (
    <DemoChat
      hint="The card takes the text box's place, as a permission request does. Pick with the mouse or the number keys, Enter goes on, Escape skips."
      latest={ended ?? 'asking'}
      conversation={
        ended && (
          <>
            <AnsweredRow sheet={sheet} />
            {ended === 'sent' ? (
              <ReplyMarkdown text={SampleQuestions.NEXT_REPLY} cwd={undefined} />
            ) : (
              <p className="text-label text-chat-muted">The agent was interrupted by you</p>
            )}
          </>
        )
      }
      bottom={ended ? <DemoTextBox placeholder="Reply to Claude…" onSend={() => {}} /> : <QuestionCard sheet={sheet} />}
      onStartOver={() => sheet.startOver()}
    />
  );
}
