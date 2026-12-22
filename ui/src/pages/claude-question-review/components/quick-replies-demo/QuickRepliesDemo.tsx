import { ReplyMarkdown } from '@/components/claude-input/components/message-list/components/reply-markdown/ReplyMarkdown';
import { DemoChat } from '@/pages/claude-question-review/components/DemoChat';
import { DemoTextBox } from '@/pages/claude-question-review/components/DemoTextBox';
import { UserBubble } from '@/pages/claude-question-review/components/UserBubble';
import { AnswerSheet } from '@/pages/claude-question-review/lib/answerSheet';
import { SampleQuestions } from '@/pages/claude-question-review/lib/sampleQuestions';
import { QuickReplies } from './components/QuickReplies';

// The demo of Claude's questions asked one at a time in the conversation, as a messaging
// app's bot asks them: each comes as a line of Claude's, under its header in grey, with
// its answers as chips over the text box (QuickReplies). Your answer goes into the
// conversation as a message of yours, and the next question comes, until the last,
// whose answer sends them all. The text box stays as it is: what you send from it is
// your own answer to the question asked now. When you skip, the chat says you stopped
// Claude.
export function QuickRepliesDemo() {
  const sheet = AnswerSheet.useAnswerSheet(SampleQuestions.QUESTIONS);
  const ended = sheet.ended();
  const shown = sheet.shown();
  // The questions asked so far: all of them once they've ended, as each was answered.
  const asked = sheet.questions.slice(0, ended === 'sent' ? sheet.questions.length : shown + 1);

  function handleSend(text: string) {
    if (ended) return;
    sheet.answerInOwnWords(shown, text);
    sheet.goOn();
  }

  return (
    <DemoChat
      hint="Claude asks in the conversation, and its choices sit over the text box. Click one, or type your own answer and press Enter."
      latest={ended ? ended : `question ${shown}`}
      conversation={
        <>
          {asked.map((question, index) => (
            <div key={question.header} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <p className="text-small font-medium text-chat-muted">
                  {question.header} · {index + 1} of {sheet.questions.length}
                </p>
                <ReplyMarkdown text={question.question} cwd={undefined} />
              </div>
              {(index < shown || ended === 'sent') && <UserBubble text={sheet.answerShownOf(index)} />}
            </div>
          ))}
          {ended === 'sent' && <ReplyMarkdown text={SampleQuestions.NEXT_REPLY} cwd={undefined} />}
          {ended === 'skipped' && <p className="text-label text-chat-muted">The agent was interrupted by you</p>}
        </>
      }
      bottom={
        <>
          {!ended && <QuickReplies sheet={sheet} />}
          <DemoTextBox placeholder={ended ? 'Reply to Claude…' : 'Or type your own answer…'} onSend={handleSend} />
        </>
      }
      onStartOver={() => sheet.startOver()}
    />
  );
}
