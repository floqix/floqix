import type { Project, Task } from '@/lib/bridge';
import type { DemoSession } from './DemoSession';

// What each demo starts with: two projects, pantry, the recipe CLI of the README's
// screenshots, and website, its site; a session in no project and one in pantry; and six
// tasks across them, a few in progress or done.
export class SampleTasks {
  private static readonly DAY_MS = 24 * 60 * 60 * 1000;

  // The projects, as the app keeps them. Their folders are never shown or used here.
  static readonly PROJECTS: Project[] = [
    { id: 1, name: 'pantry', path: '/projects/pantry', open: true },
    { id: 2, name: 'website', path: '/projects/website', open: false },
  ];

  static readonly SESSIONS: DemoSession[] = [
    {
      id: 1,
      title: 'When should a recipe scale?',
      projectId: null,
      message: 'Should a recipe scale as the CLI reads it, or as it prints it?',
      reply: 'As it prints it. Keep the amounts as the recipe writes them, and scale only what you print, so scaling twice never adds up rounding.',
      minutesAgo: 50,
    },
    {
      id: 2,
      title: 'Review pantry for issues',
      projectId: 1,
      message: 'Review pantry for issues.',
      reply: "Two are worth fixing: a blank line ends a recipe's list of ingredients early, and recipes/pancakes.txt stops at ½ cup of milk, as the parser can't read fractions.",
      minutesAgo: 12,
    },
  ];

  // The session whose chat opens first.
  static readonly FIRST_SESSION = 2;

  // The ID the first task made in a demo gets.
  static readonly NEXT_ID = 7;

  // The task a demo's form begins with, written but not made yet.
  static readonly HALF_WRITTEN: Pick<Task, 'name' | 'description' | 'projectId'> = {
    name: 'Add a flag that prints grams',
    description:
      "pantry show pancakes --grams should turn cups and spoons into grams, with the weights in data/weights.json. Leave an ingredient as it is when it isn't there.\n\nIt's done when the tests pass and the README says how to use it.",
    projectId: 1,
  };

  // The tasks a demo starts with, made over the last few days.
  static tasks(): Task[] {
    return [
      {
        id: 1,
        name: 'Skip blank lines in recipes',
        description: 'A blank line in a recipe file ends its list of ingredients early. Skip blank lines instead, and add a test with one.',
        projectId: 1,
        status: 'doing',
        priority: 'high',
        createdAt: SampleTasks.daysAgo(5),
      },
      {
        id: 2,
        name: 'Read fractions such as ½',
        description: 'recipes/pancakes.txt asks for ½ cup of milk, and the parser stops there. Read fractions written as ½ or as 1/2, and add tests for both.',
        projectId: 1,
        status: 'todo',
        priority: 'urgent',
        createdAt: SampleTasks.daysAgo(4),
      },
      {
        id: 3,
        name: 'Fix the crash on an empty recipe file',
        description: 'An empty file in recipes/ crashes the parser. Skip it with a warning that names the file instead.',
        projectId: 1,
        status: 'todo',
        priority: 'medium',
        createdAt: SampleTasks.daysAgo(3),
      },
      {
        id: 4,
        name: 'Let search find ingredients',
        description: "The site's search only looks at recipe names. Have it find recipes by their ingredients too.",
        projectId: 2,
        status: 'todo',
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
        name: 'Round amounts to what a cook can measure',
        description: 'Scaled amounts come out as 0.33 cup. Round them to ⅓ cup, ¼ teaspoon and the like.',
        projectId: 1,
        status: 'todo',
        priority: 'none',
        createdAt: SampleTasks.daysAgo(1),
      },
    ];
  }

  private static daysAgo(days: number) {
    return Date.now() - days * SampleTasks.DAY_MS;
  }
}
