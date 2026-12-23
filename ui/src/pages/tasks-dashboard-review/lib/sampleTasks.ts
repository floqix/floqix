import type { Project } from '@/lib/bridge';
import type { DemoSession } from './interfaces/DemoSession';
import type { DemoTask } from './interfaces/DemoTask';

// What each demo starts with: two projects, pantry, the recipe CLI of the README's
// screenshots, and website, its site; a session in no project and one in pantry, whose
// chat is open; and ten tasks across them, in the order they're ranked, a few in
// progress or done, as a project's tasks would be a while in.
export class SampleTasks {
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

  // The session whose chat is open as a demo starts.
  static readonly FIRST_SESSION = 2;

  // The day of December 2026 a new task is made on.
  static readonly TODAY = 23;

  static readonly TASKS: DemoTask[] = [
    {
      id: 2,
      name: 'Read fractions such as ½',
      description: 'recipes/pancakes.txt asks for ½ cup of milk, and the parser stops there. Read fractions written as ½ or as 1/2, and add tests for both.',
      projectId: 1,
      status: 'todo',
      priority: 'urgent',
      created: 19,
      upNext: true,
    },
    {
      id: 1,
      name: 'Skip blank lines in recipes',
      description: 'A blank line in a recipe file ends its list of ingredients early. Skip blank lines instead, and add a test with one.',
      projectId: 1,
      status: 'doing',
      priority: 'high',
      created: 18,
      upNext: true,
    },
    {
      id: 5,
      name: 'Let search find ingredients',
      description: "The site's search only looks at recipe names. Have it find recipes by their ingredients too.",
      projectId: 2,
      status: 'doing',
      priority: 'medium',
      created: 21,
      upNext: true,
    },
    {
      id: 3,
      name: 'Fix the crash on an empty recipe file',
      description: 'An empty file in recipes/ crashes the parser. Skip it with a warning that names the file instead.',
      projectId: 1,
      status: 'todo',
      priority: 'medium',
      created: 20,
      upNext: false,
    },
    {
      id: 10,
      name: 'Round amounts to what a cook can measure',
      description: 'Scaled amounts come out as 0.33 cup. Round them to ⅓ cup, ¼ teaspoon and the like.',
      projectId: 1,
      status: 'todo',
      priority: 'medium',
      created: 22,
      upNext: false,
    },
    {
      id: 4,
      name: 'Add a page for each recipe',
      description: 'Make a page on the site for each recipe in pantry, with its ingredients and steps, linked from the home page.',
      projectId: 2,
      status: 'todo',
      priority: 'low',
      created: 20,
      upNext: false,
    },
    {
      id: 9,
      name: 'Add a dark theme to the site',
      description: "Follow the system's light or dark setting, with the same colours as the CLI's help.",
      projectId: 2,
      status: 'todo',
      priority: 'low',
      created: 22,
      upNext: false,
    },
    {
      id: 6,
      name: 'Compare recipe file formats',
      description: 'Which formats do other recipe apps import and export? List them with links, and say which one pantry should read first.',
      projectId: null,
      status: 'todo',
      priority: 'none',
      created: 21,
      upNext: false,
    },
    {
      id: 8,
      name: 'Scale recipes by servings',
      description: 'Add --serves to the CLI, which scales every amount in a recipe to that many servings.',
      projectId: 1,
      status: 'done',
      priority: 'high',
      created: 15,
      upNext: false,
    },
    {
      id: 7,
      name: 'Draft the 1.2 release notes',
      description: 'Sum up what changed since 1.1 in a few short lines for the README, from the commits since its tag.',
      projectId: null,
      status: 'done',
      priority: 'low',
      created: 16,
      upNext: false,
    },
  ];

  // The name of the project numbered id, or "No project" for none.
  static projectName(id: number | null) {
    return SampleTasks.PROJECTS.find((project) => project.id === id)?.name ?? 'No project';
  }
}
