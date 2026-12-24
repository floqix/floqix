import type { Review } from '@/lib/interfaces/Review';
import { StartInSessionDemo } from './components/StartInSessionDemo';
import { StartInStatusDemo } from './components/StartInStatusDemo';
import { TurnsDemo } from './components/TurnsDemo';
import { WordsDemo } from './components/WordsDemo';

// The review of how the Tasks page shows that setting a task to To do has Claude start on
// it in a session, which the user found isn't clear. Option A says it where you pick the
// status and shows it as it happens, and the other three each add one thing to it: a Start
// button in the Status column or in the Session column, or the rows in sections by whose
// turn it is. How a row shows the session its task has is the question of another review,
// task-session-review, so every option here has the column that one recommends.
export const review: Review = {
  title: 'Tasks: showing that To do starts Claude',
  intro: `In most trackers, To do is where work waits. Here it's what has Claude start on a task, in a session of its own, and little on the page says so: in the menu, To do looks like the other six statuses, and the one hint is a grey line at the top. These options are about that clue. What a row shows once its task has a session is the question of your other review, "A column for the session that picked a task up". Every option here has the column it recommends, so you can pick one from each.`,
  research: [
    {
      name: 'Multica',
      what: `Works much as Tasks does, and hit the same problem: "Users may not know that backlog issues won't trigger agent execution until moved to an active status." It added a dialog that says Todo "starts the agent", with a button that moves the issue there.`,
      url: 'https://github.com/multica-ai/multica/pull/1006',
    },
    {
      name: "OpenAI's Symphony",
      what: "Also starts an agent on whatever is at Todo, and moves it to In Progress. What isn't ready waits in Backlog, so Todo means go.",
      url: 'https://github.com/openai/symphony/blob/main/elixir/WORKFLOW.md',
    },
    {
      name: 'Cline',
      what: 'A play button on each card starts its task.',
      url: 'https://docs.cline.bot/kanban/core-workflow',
    },
    {
      name: 'Vibe Kanban',
      what: 'Create Task only writes a task down; Create & Start also has an agent start on it. Moving a card to another column starts nothing.',
      url: 'https://vibekanban.com/docs/core-features/creating-tasks',
    },
    {
      name: 'GitHub',
      what: "You assign an issue to an agent to start it. Its session then shows under the assignee, and in a project's table and board.",
      url: 'https://github.blog/changelog/2026-03-26-agent-activity-in-github-issues-and-projects/',
    },
    {
      name: 'Jira',
      what: 'An agent can start on whatever moves to a column of the board. Its avatar stays on that column, so everyone sees which one it is.',
      url: 'https://www.atlassian.com/blog/ai-at-work/your-jira-board-just-got-a-new-kind-of-teammate',
    },
    {
      name: 'Linear',
      what: 'You hand an issue to an agent as you would assign it to a person. Its guidelines ask agents for instant feedback: "Silence leads to uncertainty."',
      url: 'https://linear.app/developers/aig',
    },
    {
      name: "Microsoft's guidelines for AI",
      what: 'Say what an action will do before people take it, and show what it did after.',
      url: 'https://www.microsoft.com/en-us/haxtoolkit/guideline/convey-the-consequences-of-user-actions/',
    },
    {
      name: 'Nielsen Norman Group',
      what: "Don't leave what people need in order to finish a task to a tooltip.",
      url: 'https://www.nngroup.com/articles/tooltip-guidelines/',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'To do says what it does',
      summary:
        'In the status menu, To do has a line under it: Claude starts on it in a new session. The line at the top of the page says the same, with To do drawn as in the table. And as Claude picks a task up, its row and its new session in the sidebar light up together.',
      Demo: WordsDemo,
      pros: [
        'It says it where you choose, just before you do.',
        'It shows it too: the task and its session light up as one.',
        "It changes the least: there's no new control to learn.",
      ],
      cons: [
        "You read the menu's line only once you've opened it, and the one at the top is as easy to skip as today's.",
        "A new task still says No status, with nothing under Session, which doesn't tell you what comes next.",
      ],
      basis: 'Multica',
    },
    {
      letter: 'B',
      name: 'Start, in the Status column',
      summary:
        "All of A, and until a task has a status, its Status cell holds Start, which sets it to To do. The arrow at its end still opens every status. Start is also on a task's own page, on New task's page as Create and start, and in the bar for the tasks you've selected.",
      Demo: StartInStatusDemo,
      pros: [
        "What to do next is a button on the row, so you needn't know what To do does.",
        'It teaches it too: Start turns into To do where you pressed it, then into In progress.',
        'You can write a task and have Claude start on it in one go.',
      ],
      cons: [
        'There are two ways to do one thing: Start, and picking To do.',
        "It's the heaviest to look at: a grey button in two parts on every task you haven't started.",
      ],
      basis: 'Cline, Vibe Kanban',
    },
    {
      letter: 'C',
      name: 'Start, in the Session column',
      summary:
        "As B, but on the row, Start is under Session, in the cell that's empty until a task has one. Press it, and the session shows up in its place, while Status goes to To do, then In progress.",
      Demo: StartInSessionDemo,
      pros: [
        'One word under Session says both that a task has none yet and how to get it one.',
        'It takes no room: the cell would be empty, and Status stays as it is today.',
        'It fits whichever column you pick in the other review, as Start goes where the session would.',
      ],
      cons: [
        'There are two ways to do one thing, as in B.',
        'It needs that column, so the two would be built together.',
        'It ties itself to To do less than B does: you press in one cell, and the status changes in another.',
      ],
      basis: 'Cline, GitHub Projects',
    },
    {
      letter: 'D',
      name: 'Sections by whose turn it is',
      summary:
        'All of A, and the table starts out in four sections: Not started, With Claude, Waiting on you and Done. Set a task to To do and its row moves to With Claude. Group by turns the sections off.',
      Demo: TurnsDemo,
      pros: ['It shows the whole way a task goes, and keeps what waits on you together.', 'It would carry over to a board, with the sections as its columns.'],
      cons: ['Rows move by themselves as Claude works.', "It's the biggest change, and how to start is still only said in words."],
      basis: "Jira's boards",
    },
  ],
  recommendation:
    "Option C. The column in your other review has an empty cell until a task has a session, and Start there says what's missing and how to get it, while Status stays as it is. Take B if you'd rather see Start turn into To do right where you press it, or if you end up without that column, and A if you'd rather have no button on the rows. Left out: a dialog that explains it the first time, as it interrupts and is soon forgotten, and another name for To do, as you picked that one.",
  wide: true,
};
