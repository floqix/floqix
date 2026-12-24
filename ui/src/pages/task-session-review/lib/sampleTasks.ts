import { TaskPrompt } from '@/components/sidebar/services/sessions/taskPrompt';
import type { Project, Task } from '@/lib/bridge';
import type { DemoSession } from './interfaces/DemoSession';

const MINUTE = 60_000;

// What each demo starts with: two projects, pantry, the recipe CLI of the README's
// screenshots, and website, its site; eight tasks across them and in no project; and the
// sessions that picked five of them up, one in each state the sidebar shows: at work,
// waiting on you to allow a command, stopped on an error, with an unread answer, and with
// one you've read. T-5 is in progress because someone set it so, with no session on it,
// and one session is on no task.
export class SampleTasks {
  // The projects, as the app keeps them, website folded in the sidebar. Their folders are
  // never shown or used here.
  static readonly PROJECTS: Project[] = [
    { id: 1, name: 'pantry', path: '/projects/pantry', open: true },
    { id: 2, name: 'website', path: '/projects/website', open: false },
  ];

  static readonly TASKS: Task[] = [
    {
      id: 1,
      name: 'Skip blank lines in recipes',
      description: 'A blank line in a recipe file ends its list of ingredients early. Skip blank lines instead, and add a test with one.',
      projectId: 1,
      status: 'doing',
      priority: 'high',
      createdAt: SampleTasks.createdOn(18),
    },
    {
      id: 2,
      name: 'Read fractions such as ½',
      description: 'recipes/pancakes.txt asks for ½ cup of milk, and the parser stops there. Read fractions written as ½ or as 1/2, and add tests for both.',
      projectId: 1,
      status: 'input',
      priority: 'urgent',
      createdAt: SampleTasks.createdOn(19),
    },
    {
      id: 3,
      name: 'Fix the crash on an empty recipe file',
      description: 'An empty file in recipes/ crashes the parser. Skip it with a warning that names the file instead.',
      projectId: 1,
      status: 'review',
      priority: 'medium',
      createdAt: SampleTasks.createdOn(20),
    },
    {
      id: 4,
      name: 'Add a page for each recipe',
      description: 'Make a page on the site for each recipe in pantry, with its ingredients and steps, linked from the home page.',
      projectId: 2,
      status: 'blocked',
      priority: 'low',
      createdAt: SampleTasks.createdOn(20),
    },
    {
      id: 5,
      name: 'Let search find ingredients',
      description: "The site's search only looks at recipe names. Have it find recipes by their ingredients too.",
      projectId: 2,
      status: 'doing',
      priority: 'medium',
      createdAt: SampleTasks.createdOn(21),
    },
    {
      id: 6,
      name: 'Compare recipe file formats',
      description: 'Compare the plain text files pantry reads with Markdown and JSON, for recipes written by hand.',
      projectId: null,
      status: 'none',
      priority: 'none',
      createdAt: SampleTasks.createdOn(21),
    },
    {
      id: 7,
      name: 'Round scaled amounts to what a cook can measure at home',
      description: 'Scaled amounts come out as 0.33 cup. Round them to ⅓ cup, ¼ teaspoon and the like.',
      projectId: 1,
      status: 'none',
      priority: 'medium',
      createdAt: SampleTasks.createdOn(22),
    },
    {
      id: 8,
      name: 'Scale recipes by servings',
      description: 'Add --serves to the CLI, which scales every amount in a recipe to that many servings.',
      projectId: 1,
      status: 'done',
      priority: 'high',
      createdAt: SampleTasks.createdOn(22),
    },
  ];

  // The ID of the session that's at work as a demo starts, and stays so.
  static readonly AT_WORK = 1;

  // The sessions as a demo starts now, so the time since each one's last message is the
  // same whenever that is.
  static sessions(now: number): DemoSession[] {
    return [
      {
        ...SampleTasks.sessionOn(1),
        id: SampleTasks.AT_WORK,
        lastMessageAt: now - 4 * MINUTE,
        working: true,
        step: 'Reading parser.ts',
        reply: "I'll have the parser skip blank lines, then add a test with one.",
      },
      {
        ...SampleTasks.sessionOn(2),
        id: 2,
        lastMessageAt: now - 9 * MINUTE,
        working: true,
        asking: true,
        command: 'npm test',
        reply: 'The parser reads both ½ and 1/2 now. The tests will show whether anything else broke.',
      },
      {
        ...SampleTasks.sessionOn(3),
        id: 3,
        lastMessageAt: now - 26 * MINUTE,
        answeredAt: now - 21 * MINUTE,
        unseen: true,
        reply: 'An empty recipe file no longer crashes the parser: it skips the file, with a warning that names it. I added a test with one, and all the tests pass.',
      },
      {
        ...SampleTasks.sessionOn(4),
        id: 4,
        lastMessageAt: now - 72 * MINUTE,
        answeredAt: now - 70 * MINUTE,
        failed: true,
        unseen: true,
        reply: 'API Error: 529 Overloaded',
      },
      {
        ...SampleTasks.sessionOn(8),
        id: 5,
        lastMessageAt: now - 2 * 24 * 60 * MINUTE,
        answeredAt: now - 2 * 24 * 60 * MINUTE,
        reply: 'pantry scale soup.txt --serves 8 scales every amount in the recipe to eight servings now, with tests.',
      },
      {
        id: 6,
        title: 'Name ideas for the CLI',
        projectId: null,
        lastMessageAt: now - 5 * 60 * MINUTE,
        answeredAt: now - 5 * 60 * MINUTE,
        message: 'Suggest a few short names for a recipe CLI.',
        reply: 'pantry, ladle and larder are all short and easy to type.',
      },
    ];
  }

  // What a session that picked up the task with this ID has from the task, as the app
  // makes one: its name, its project and the message that asked Claude to work on it.
  private static sessionOn(taskId: number) {
    const task = SampleTasks.TASKS.find((each) => each.id === taskId);
    if (!task) throw new Error(`No sample task has the ID ${taskId}`);
    return { title: task.name, projectId: task.projectId, renamed: true, taskId, message: TaskPrompt.of(task, false) };
  }

  // The time a task created on that day of December 2026 has.
  private static createdOn(day: number) {
    return new Date(2026, 11, day).getTime();
  }
}
