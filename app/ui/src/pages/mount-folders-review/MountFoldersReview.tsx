import type { Review } from '@/lib/interfaces/Review';
import { FieldDemo } from './components/FieldDemo';
import { KindDemo } from './components/KindDemo';
import { ListDemo } from './components/ListDemo';
import { ProjectDemo } from './components/ProjectDemo';

// How someone adding a container picks folders of the machine it runs on for Claude to work in, which
// Docker mounts in the container only as it's created: in the step that starts it (ListDemo), as a
// kind of container of its own (KindDemo), one folder under the address (FieldDemo), or with each
// project (ProjectDemo). See "Design reviews" in src/pages/CLAUDE.md.
export const review: Review = {
  title: 'Mounting folders in a container',
  intro:
    "How should someone adding a container pick folders on the machine it runs on for Claude to work in? A container's files are its own, so Claude there can't see the projects you already have on that machine. Mounting a folder puts the folder itself in the container, so what Claude changes there changes on the machine too. The folder is always on the machine the container runs on, so a container on a remote host can't have one from your local machine. An SSH host needs none of this, as Claude already works in the host's own folders. Above each demo, pick what it starts from. Nothing moves until you click in a demo, and none of them touches Docker or your files.",
  research: [
    {
      name: 'Docker, changing a container',
      what: "Docker can change some of a running container's settings, such as its memory limit and restart policy, but not its mounts. So folders go in as the container is created, and adding one later recreates it, which ends every Claude session there.",
      url: 'https://docs.docker.com/reference/cli/docker/container/update/',
    },
    {
      name: 'Docker, bind mounts',
      what: "The folder is on the machine that runs the Docker daemon, not the one you type the command on, and the container can change what's in it unless it's read-only. Docker's --mount fails when the folder isn't there, so a typo is caught. Tried here, Docker Desktop on Windows creates the missing folder instead, so on your local machine the app checks the folder itself.",
      url: 'https://docs.docker.com/engine/storage/bind-mounts/',
    },
    {
      name: 'Claude Code, secure deployment',
      what: 'For containers, it says "Mount only needed directories, prefer read-only", and to avoid mounting folders with credentials, such as ~/.ssh. So each folder can be read-only, and a whole home folder gets a warning.',
      url: 'https://code.claude.com/docs/en/agent-sdk/secure-deployment',
    },
    {
      name: 'File System Access, a web standard',
      what: "It says browsers shouldn't let a site have someone's whole home folder, as so much in it is private. The same holds for what Claude can read in a container.",
      url: 'https://wicg.github.io/file-system-access/',
    },
    {
      name: 'Nielsen Norman Group, progressive disclosure',
      what: 'Show the few options most people need first, and the rest on request. So a folder takes one line until you add one, and its path in the container and read-only come with it.',
      url: 'https://www.nngroup.com/articles/progressive-disclosure/',
    },
    {
      name: 'Nielsen Norman Group, forms',
      what: '"Think twice before including optional questions", and mark the optional ones. C asks one of everyone who adds a container, marked optional.',
      url: 'https://www.nngroup.com/articles/4-principles-reduce-cognitive-load/',
    },
    {
      name: 'UK Ministry of Justice, Add another',
      what: 'Adding items one at a time suits a little information, a few times, with up to three fields each. A folder has three: its path, its path in the container, and read-only.',
      url: 'https://design-patterns.service.justice.gov.uk/components/add-another/',
    },
    {
      name: 'Visual Studio Code, files in containers',
      what: "On Linux, a mounted file keeps its owner's user ID. Claude runs as ID 1000, usually the first user on a machine, so another user's folder can be one that Claude reads but can't change.",
      url: 'https://code.visualstudio.com/remote/advancedcontainers/add-nonroot-user',
    },
    {
      name: 'Tried here, with Docker',
      what: "With its image already downloaded, recreating a container with a folder mounted took about two seconds. Git in the container refused to work in a mounted repository until it was told the folder was safe, so whichever option is built has to tell it.",
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'Folders where the container starts',
      summary: 'A Folders list in the step that starts the container. Leave it empty and nothing changes. Add as many as you need, each at a path of its own in the container, and read-only if Claude only needs to read it.',
      Demo: ListDemo,
      pros: [
        'One line while you need no folder, and nothing more to press than today.',
        'Any number of folders, each read-only or not, at the path you want.',
        "The same list can go on the container's page, to change its folders later.",
      ],
      cons: [
        'On your local machine, the container waits while you add a folder, and one you add after it has started recreates it.',
        'The step that starts the container, already the busiest, gets one more part.',
        'More to build than C.',
      ],
      basis: 'Docker on bind mounts, progressive disclosure, and Add another.',
    },
    {
      letter: 'B',
      name: 'A container with your folders',
      summary: 'A third tile beside Container and SSH host. It asks for the folders in a step of its own, and the container starts when you press Start the container.',
      Demo: KindDemo,
      pros: [
        'You pick what Claude can reach where you pick how it runs, before anything is created.',
        'The plain container still says that Claude sees only the container, and it stays true.',
      ],
      cons: [
        "A machine has one container, so two kinds of it suggest a choice that isn't there: picking the other later recreates the same one.",
        'Everyone who adds a host reads a third tile, folders or not.',
        'A button to press, where today the container starts by itself.',
      ],
      basis: "Claude Code's secure deployment, and progressive disclosure.",
    },
    {
      letter: 'C',
      name: 'One folder under the address',
      summary: 'One optional field under the address, like the Folder field of a project. Leave it empty and nothing changes.',
      Demo: FieldDemo,
      pros: ['The smallest change, a field like one the app already has.', 'One folder is enough when it holds all your projects.'],
      cons: [
        'No second folder, and no read-only or other path in the container.',
        'Everyone who adds a container reads past it.',
      ],
      basis: "Nielsen Norman Group's advice on forms.",
    },
    {
      letter: 'D',
      name: 'With each project',
      summary: "Add a container stays as it is. New project asks whether the project's folder is in the container or on its machine, and Create project mounts it.",
      Demo: ProjectDemo,
      pros: ['Asks for the folder where you think of it, as you create the project.', "Works for a container you've had for a while, without a page to change its folders on."],
      cons: [
        'Each new folder recreates the container, which stops Claude in its other projects.',
        'On a remote host, you run the command again for each folder.',
        "It isn't where you asked for it, as you add the container.",
      ],
      basis: 'Docker on changing a container.',
    },
  ],
  recommendation:
    "A. It asks where the container starts, in one line you can pass over, and takes as many folders as you need, read-only where Claude only needs to read them. I'd put the same list on the container's page on the Hosts page, so you can change its folders later, with the same warning that recreating the container stops Claude there. With folders mounted, \"Claude sees only the container\" is no longer true, so where the app, the guide and the website say it, they'd say the folders too.",
};
