import type { Host } from '@/lib/bridge';
import type { DemoProject } from './interfaces/DemoProject';
import type { DemoSession } from './interfaces/DemoSession';

// What each demo starts with: pantry on this computer, and photo-archive in the app's
// container on nas, which the app has reached, each with a session; and what the demos
// fill in for you, so that trying one takes only its buttons: Add a container's New
// container, and the folder Browse… picks.
export class SampleProjects {
  static readonly HOSTS: Host[] = [{ id: 1, name: 'nas', address: 'nas' }];

  static readonly PROJECTS: DemoProject[] = [
    { id: 1, name: 'pantry', path: '~/code/pantry', open: true },
    { id: 2, name: 'photo-archive', path: '/workspace', hostId: 1, open: true },
  ];

  static readonly SESSIONS: DemoSession[] = [
    {
      id: 1,
      title: "Plan the week's meals",
      projectId: 1,
      minutesAgo: 4,
      message: "What can I cook this week from what's in the pantry?",
      reply:
        'You have rice, lentils, tinned tomatoes and onions: enough for a dal on Monday and a tomato risotto on Wednesday. I added both to meals.md, with what to buy for the rest of the week.',
    },
    {
      id: 2,
      title: 'Find duplicate photos',
      projectId: 2,
      minutesAgo: 52,
      message: 'Are there duplicates in the 2024 folder?',
      reply: 'I found 214 photos in 2024/ that are exact copies of others, 1.3 GB in all, and listed them in duplicates.txt. Nothing is deleted yet.',
    },
  ];

  // The session whose chat each demo opens on.
  static readonly FIRST_OPEN_SESSION = 1;

  // The folder a project in a container works in, as in the app (see NewProjectDialog).
  static readonly CONTAINER_FOLDER = '/workspace';

  // The address Add a container's New container comes filled in with, which names it.
  static readonly NEW_HOST_ADDRESS = 'build-box';

  // The folder Browse… picks on this computer, as a demo can't open the system's picker.
  static readonly BROWSED_FOLDER = '~/code/website';
}
