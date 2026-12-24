import { TaskPrompt } from '@/components/sidebar/services/sessions/taskPrompt';
import type { Project, Task } from '@/lib/bridge';
import type { DemoSession } from './interfaces/DemoSession';

// What each demo starts with: two projects, pantry, the recipe CLI of the README's
// screenshots, and website, its site, which is folded; six tasks, three of which Claude
// hasn't started on, one it's working on, one that waits for your review and one that's
// done; and in the sidebar the sessions of those last three, beside one that's no task's.
export class SampleTasks {
  private static readonly MINUTE_MS = 60 * 1000;
  private static readonly DAY_MS = 24 * 60 * SampleTasks.MINUTE_MS;

  // The IDs that the first task and the first session made in a demo get.
  static readonly NEXT_TASK_ID = 7;
  static readonly NEXT_SESSION_ID = 5;

  // The projects, as the app keeps them. Their folders are never shown or used here.
  static readonly PROJECTS: Project[] = [
    { id: 1, name: 'pantry', path: '/projects/pantry', open: true },
    { id: 2, name: 'website', path: '/projects/website', open: false },
  ];

  // What Claude answers once it has finished each task, by the task's ID.
  private static readonly REPLIES = new Map([
    [1, "Blank lines no longer end the list of ingredients, and a new test covers a recipe with two in a row. It's ready for your review."],
    [2, "Recipes can now say ½ or 1/2, and there are tests for both. It's ready for your review."],
    [3, "An empty recipe file is now skipped, with a warning that names it. The tests pass, and it's ready for your review."],
    [4, "The search now finds recipes by their ingredients as well as by their names. It's ready for your review."],
    [5, 'The notes for 1.2 are at the top of the README, in three lines.'],
    [6, "Amounts now come out as ⅓ cup or ¼ teaspoon, and the tests cover the usual ones. It's ready for your review."],
  ]);

  // Claude's answer once it has finished task, one of the samples or one you've written.
  static replyTo(task: Task) {
    return SampleTasks.REPLIES.get(task.id) ?? "It's done, and ready for your review.";
  }

  // The tasks a demo starts with, created over the last few days.
  static tasks(): Task[] {
    return [
      {
        id: 1,
        name: 'Skip blank lines in recipes',
        description: 'A blank line in a recipe file ends its list of ingredients early. Skip blank lines instead, and add a test with one.',
        projectId: 1,
        status: 'review',
        priority: 'high',
        createdAt: SampleTasks.daysAgo(5),
      },
      {
        id: 2,
        name: 'Read fractions such as ½',
        description: 'recipes/pancakes.txt asks for ½ cup of milk, and the parser stops there. Read fractions written as ½ or as 1/2, and add tests for both.',
        projectId: 1,
        status: 'doing',
        priority: 'urgent',
        createdAt: SampleTasks.daysAgo(4),
      },
      {
        id: 3,
        name: 'Fix the crash on an empty file',
        description: 'An empty file in recipes/ crashes the parser. Skip it with a warning that names the file instead.',
        projectId: 1,
        status: 'none',
        priority: 'medium',
        createdAt: SampleTasks.daysAgo(3),
      },
      {
        id: 4,
        name: 'Let search find ingredients',
        description: "The site's search only looks at recipe names. Have it find recipes by their ingredients too.",
        projectId: 2,
        status: 'none',
        priority: 'medium',
        createdAt: SampleTasks.daysAgo(3),
      },
      {
        id: 5,
        name: 'Draft the 1.2 release notes',
        description: 'Sum up what changed since 1.1 in a few short lines for the README, from the commits since its tag.',
        projectId: null,
        status: 'done',
        priority: 'low',
        createdAt: SampleTasks.daysAgo(2),
      },
      {
        id: 6,
        name: 'Round amounts a cook can measure',
        description: 'Scaled amounts come out as 0.33 cup. Round them to ⅓ cup, ¼ teaspoon and the like.',
        projectId: 1,
        status: 'none',
        priority: 'none',
        createdAt: SampleTasks.daysAgo(1),
      },
    ];
  }

  // The sessions a demo's sidebar starts with, in its order.
  static sessions(): DemoSession[] {
    const taskSessions = SampleTasks.tasks()
      .filter((task) => task.status !== 'none')
      .map((task) => SampleTasks.sessionOn(task));
    return [
      {
        id: 4,
        title: 'When should a recipe scale?',
        projectId: null,
        message: 'Should a recipe scale as the CLI reads it, or as it prints it?',
        reply: 'As it prints it. Keep the amounts as the recipe writes them, and scale only what you print, so scaling twice never adds up rounding.',
        sentAt: SampleTasks.minutesAgo(50),
        working: false,
        unread: false,
      },
      ...taskSessions,
    ];
  }

  // The session of task, one that Claude has started on.
  private static sessionOn(task: Task): DemoSession {
    const { id, minutes } = task.status === 'done' ? { id: 1, minutes: 26 * 60 } : task.status === 'review' ? { id: 2, minutes: 24 } : { id: 3, minutes: 3 };
    return {
      id,
      title: task.name,
      projectId: task.projectId,
      taskId: task.id,
      message: TaskPrompt.of(task, false),
      reply: SampleTasks.replyTo(task),
      sentAt: SampleTasks.minutesAgo(minutes),
      working: task.status === 'doing',
      unread: false,
    };
  }

  private static daysAgo(days: number) {
    return Date.now() - days * SampleTasks.DAY_MS;
  }

  private static minutesAgo(minutes: number) {
    return Date.now() - minutes * SampleTasks.MINUTE_MS;
  }
}
