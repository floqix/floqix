// Your answer to the request with claude's ID requestId, in the run with the ID runId,
// which Claude waits on you for: a PermissionAnswer or a QuestionsAnswer, which extend
// this, and which RequestAnswers (in claude-input/lib/) tells apart.
export interface RequestAnswer {
  runId: string;
  requestId: string;
}
