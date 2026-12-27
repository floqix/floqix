import type { FileChange } from './FileChange.ts';
import type { AgentDetails } from './AgentDetails.ts';
import type { BackgroundCommand } from './BackgroundCommand.ts';
import type { QuestionAnswers } from './QuestionAnswers.ts';
import type { Step } from './Step.ts';
import type { ToolInput } from './ToolInput.ts';

// A tool call, by the tool's name (tool). kind says how the chat shows it: 'write' for a
// tool that changes a file, 'command' for one that runs a shell command, 'agent' for one
// that starts a subagent, 'question' for one that asks you questions, and 'tool' for the
// rest. status is 'running' until its result comes, then 'done', or 'failed' when claude
// says the call failed, or 'stopped' when you stopped Claude while it ran. input is what
// Claude called it with, truncated. Once it's done, a command has output, the end of what
// it printed (outputCut when that's not all), and exitCode when it exited non-zero; a
// write has file, the change it made, or error when it failed; a question has answers,
// yours to each question by its text, or reply, what you wrote in place of answering
// them; and an agent, and any other tool, has result, its answer: its text, or a
// CutPayload when it was too big to keep, which comes from claude's JSON and from disk
// alike, so it's read through CutPayloads (in claude-input/lib/). An agent also has
// agent, what claude says of its subagent as it works, and a command that runs in the
// background has background, what claude says of it as it runs, after its call has
// returned.
export interface ToolStep extends Step {
  type: 'tool';
  tool: string;
  kind: string;
  status: string;
  input: ToolInput;
  output?: string;
  outputCut?: boolean;
  exitCode?: number;
  file?: FileChange;
  error?: string;
  answers?: QuestionAnswers;
  reply?: string;
  result?: unknown;
  agent?: AgentDetails;
  background?: BackgroundCommand;
}
