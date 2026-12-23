import type { DemoProject } from './interfaces/DemoProject';
import type { DemoSession } from './interfaces/DemoSession';
import type { DemoTask } from './interfaces/DemoTask';

// What each demo starts with: two projects, pantry, the recipe CLI of the README's
// screenshots, and website; a session in no project and one in pantry, whose chat is
// open; and three tasks, two for pantry and one in no project.
export class SampleTasks {
  static readonly PROJECTS: DemoProject[] = [
    { id: 1, name: 'pantry' },
    { id: 2, name: 'website' },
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
  static readonly FIRST_OPEN_SESSION = 2;

  static readonly TASKS: DemoTask[] = [
    {
      id: 1,
      name: 'Skip blank lines in recipes',
      description: 'A blank line in a recipe file ends its list of ingredients early. Skip blank lines instead, and add a test with one.',
      projectId: 1,
    },
    {
      id: 2,
      name: 'Read fractions such as ½',
      description:
        'recipes/pancakes.txt asks for ½ cup of milk, and the parser stops there. Read fractions written as ½ or as 1/2, and add tests for both.',
      projectId: 1,
    },
    {
      id: 3,
      name: 'Compare recipe file formats',
      description: 'Which formats do other recipe apps import and export? List them with links, and say which one pantry should read first.',
      projectId: null,
    },
  ];

  // The name of the project numbered id, or undefined for none.
  static projectName(id: number | null) {
    return SampleTasks.PROJECTS.find((project) => project.id === id)?.name;
  }
}
