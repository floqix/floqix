import type { Project, Task } from '@/lib/bridge';
import type { DemoSession } from './interfaces/DemoSession';

// What each demo starts with: two projects, pantry, the recipe CLI of the README's
// screenshots, and website, its site; a session in no project and one in pantry, whose
// chat is open; and seven tasks, three for pantry, two for website and two in no project.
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

  static readonly TASKS: Task[] = [
    {
      id: 1,
      name: 'Skip blank lines in recipes',
      description: 'A blank line in a recipe file ends its list of ingredients early. Skip blank lines instead, and add a test with one.',
      projectId: 1,
    },
    {
      id: 2,
      name: 'Read fractions such as ½',
      description: 'recipes/pancakes.txt asks for ½ cup of milk, and the parser stops there. Read fractions written as ½ or as 1/2, and add tests for both.',
      projectId: 1,
    },
    {
      id: 3,
      name: 'Fix the crash on an empty recipe file',
      description: 'An empty file in recipes/ crashes the parser. Skip it with a warning that names the file instead.',
      projectId: 1,
    },
    {
      id: 4,
      name: 'Add a page for each recipe',
      description: 'Make a page on the site for each recipe in pantry, with its ingredients and steps, linked from the home page.',
      projectId: 2,
    },
    {
      id: 5,
      name: 'Let search find ingredients',
      description: "The site's search only looks at recipe names. Have it find recipes by their ingredients too.",
      projectId: 2,
    },
    {
      id: 6,
      name: 'Compare recipe file formats',
      description: 'Which formats do other recipe apps import and export? List them with links, and say which one pantry should read first.',
      projectId: null,
    },
    {
      id: 7,
      name: 'Draft the 1.3 release notes',
      description: 'Sum up what changed since 1.2 in a few short lines for the README, from the commits since its tag.',
      projectId: null,
    },
  ];

  // The name of the project numbered id, or "No project" for none, as a heading says it.
  static groupName(id: number | null) {
    return SampleTasks.PROJECTS.find((project) => project.id === id)?.name ?? 'No project';
  }

  // The groups the tasks fall into, in the order the demos show them: each project, in
  // the sidebar's order, then no project.
  static readonly GROUPS: (number | null)[] = [...SampleTasks.PROJECTS.map((project) => project.id), null];
}
