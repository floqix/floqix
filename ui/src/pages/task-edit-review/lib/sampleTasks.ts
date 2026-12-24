import type { Project, Task } from '@/lib/bridge';

// What each demo starts with: two projects, pantry, the recipe CLI of the README's
// screenshots, and website, its site, and eight tasks across them and in no project. One
// has a name too long for its column, and one has no description yet, as a task written
// down in a hurry, to come back to.
export class SampleTasks {
  // The projects, as the app keeps them. Their folders are never shown or used here.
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
      createdAt: SampleTasks.madeOn(18),
    },
    {
      id: 2,
      name: 'Read fractions such as ½',
      description: 'recipes/pancakes.txt asks for ½ cup of milk, and the parser stops there. Read fractions written as ½ or as 1/2, and add tests for both.',
      projectId: 1,
      status: 'todo',
      priority: 'urgent',
      createdAt: SampleTasks.madeOn(19),
    },
    {
      id: 3,
      name: 'Fix the crash on an empty recipe file',
      description: 'An empty file in recipes/ crashes the parser. Skip it with a warning that names the file instead.',
      projectId: 1,
      status: 'todo',
      priority: 'medium',
      createdAt: SampleTasks.madeOn(20),
    },
    {
      id: 4,
      name: 'Add a page for each recipe',
      description: 'Make a page on the site for each recipe in pantry, with its ingredients and steps, linked from the home page.',
      projectId: 2,
      status: 'todo',
      priority: 'low',
      createdAt: SampleTasks.madeOn(20),
    },
    {
      id: 5,
      name: 'Let search find ingredients',
      description: "The site's search only looks at recipe names. Have it find recipes by their ingredients too.",
      projectId: 2,
      status: 'doing',
      priority: 'medium',
      createdAt: SampleTasks.madeOn(21),
    },
    {
      id: 6,
      name: 'Compare recipe file formats',
      description: '',
      projectId: null,
      status: 'todo',
      priority: 'none',
      createdAt: SampleTasks.madeOn(21),
    },
    {
      id: 7,
      name: 'Round scaled amounts to what a cook can measure at home',
      description: 'Scaled amounts come out as 0.33 cup. Round them to ⅓ cup, ¼ teaspoon and the like.',
      projectId: 1,
      status: 'todo',
      priority: 'medium',
      createdAt: SampleTasks.madeOn(22),
    },
    {
      id: 8,
      name: 'Scale recipes by servings',
      description: 'Add --serves to the CLI, which scales every amount in a recipe to that many servings.',
      projectId: 1,
      status: 'done',
      priority: 'high',
      createdAt: SampleTasks.madeOn(15),
    },
  ];

  // The time a task made on that day of December 2026 has.
  private static madeOn(day: number) {
    return new Date(2026, 11, day).getTime();
  }
}
