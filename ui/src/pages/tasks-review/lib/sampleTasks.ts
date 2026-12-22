import type { DemoSession } from './interfaces/DemoSession';
import type { DemoTask } from './interfaces/DemoTask';

// What each demo starts with, for pantry, the recipe CLI of the README's screenshots:
// three tasks, the second of which Claude has answered and waits in review, with the
// session it worked in; and two sessions of their own, one in no project and one in
// pantry. What Claude answers when it finishes a task is the same each time.
export class SampleTasks {
  // The project every task is for, whose folder Claude works in.
  static readonly PROJECT = 'pantry';

  static readonly TASKS: DemoTask[] = [
    {
      id: 1,
      title: 'Scale recipes by servings',
      description:
        'Add --serves to the CLI, which scales every amount in a recipe to that many servings. Round to what a cook can measure, such as ⅓ cup rather than 0.33 cup.',
      status: 'todo',
    },
    {
      id: 2,
      title: 'Read fractions such as ½ in recipes',
      description:
        'recipes/pancakes.txt asks for ½ cup of milk, and the parser stops there. Read fractions written as ½ or as 1/2, and add tests for both.',
      status: 'in-review',
    },
    {
      id: 3,
      title: 'Skip blank lines in recipes',
      description: 'A blank line in a recipe file ends its list of ingredients early. Skip blank lines instead, and add a test with one.',
      status: 'todo',
    },
  ];

  static readonly SESSIONS: DemoSession[] = [
    {
      id: 1,
      title: 'When should a recipe scale?',
      inProject: false,
      message: 'Should the CLI scale a recipe as it reads it, or as it prints it?',
      reply: 'As it prints it. Keep the amounts as the recipe writes them, and scale only what you print, so scaling twice never adds up rounding.',
      working: false,
      unread: false,
    },
    {
      id: 2,
      title: 'Review pantry for issues',
      inProject: true,
      message: 'Review pantry for issues.',
      reply: 'Two are worth fixing: a blank line ends a recipe\'s list of ingredients early, and an empty recipe file crashes the parser.',
      working: false,
      unread: false,
    },
    {
      id: 3,
      title: 'Read fractions such as ½ in recipes',
      inProject: true,
      taskId: 2,
      reply: 'The parser now reads ½ and 1/2 alike, so recipes/pancakes.txt loads in full. I added tests for both; all 16 pass.',
      working: false,
      unread: false,
    },
  ];

  // The task open in the panel as a demo starts, so you see a ticket first.
  static readonly FIRST_OPEN_TASK = 1;

  // What Claude answers when it finishes each sample task, and any other.
  private static readonly REPLIES: Record<number, string> = {
    1: '--serves now scales every amount, and rounds it to what you can measure: 1 cup for 8 servings becomes 2⅔ cups. I added tests for halving, doubling and rounding; all 19 pass.',
    3: 'Blank lines are skipped now, so recipes/soup.txt lists all nine of its ingredients. I added a test with blank lines in the list; all 17 pass.',
  };
  private static readonly REPLY = "I've made the change and added a test for it. All 18 tests pass.";

  // What Claude answers when it finishes the task numbered taskId.
  static replyTo(taskId: number) {
    return SampleTasks.REPLIES[taskId] ?? SampleTasks.REPLY;
  }
}
