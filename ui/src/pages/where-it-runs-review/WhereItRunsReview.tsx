import type { Review } from '@/lib/interfaces/Review';
import { ComputerFirstDemo } from './components/ComputerFirstDemo';
import { GroupedDemo } from './components/GroupedDemo';
import { TaggedDemo } from './components/TaggedDemo';
import { WayFirstDemo } from './components/WayFirstDemo';

// How New project's first step shows the three ways a project's sessions can run: in
// Floqix on this computer, in the app's container, or on a host, another computer the
// host server runs Claude on, and what each way means.
export const review: Review = {
  title: 'Showing the three ways a project can run',
  intro:
    "New project's first step asks where a project's sessions run: This computer, each container, and Add a container. A third way is coming, a host: another computer you reach over SSH, where the app's host server runs Claude as you, with nothing between it and the computer. So there are three ways to run, and they differ in two things worth weighing as you pick: whether the sessions keep running when you close Floqix, as they do in a container or on a host, and what Claude can reach, only the container, or the whole computer. Every option says the same two things of each way, in the same order, as design systems ask of choices to compare. They differ in where they say it, and in how many clicks a project takes. In each demo, Nothing added shows New project for someone who has only used this computer, and Some added shows two containers and two hosts, one of them offline. A click goes on to a stand-in for the next step; the back arrow, the ✕, Cancel and Start over go back. Two things the words get ahead of: today the app ends its sessions in a container as it quits, so they come through a dropped connection, not closing Floqix; and every product below that says sessions keep running adds a catch, such as while the computer stays on, which the words here will need too.",
  research: [
    {
      name: "Claude's desktop app",
      what: 'Its Runs on menu, under the prompt box, lists Local and Cloud, then an Other machines submenu of SSH connections ending in + Add SSH connection. Local "runs on your machine with direct access to your files"; in Cloud "Sessions continue even if you close the app"; and over SSH a task "can keep going while Desktop is disconnected", with a catch for when its sign-in expires.',
      url: 'https://code.claude.com/docs/en/desktop',
    },
    {
      name: 'Cursor',
      what: 'Its Run in menu lists This Mac, New worktree and Cloud, then a My Machines group of the machines you have registered. Its forum shows what to avoid: a Last Used default made "a single Cloud run" start the next agent in the cloud too, in a thread titled "Cloud should be a choice, not the surprise".',
      url: 'https://forum.cursor.com/t/desktop-agents-should-work-on-the-open-local-folder-cloud-should-be-a-choice-not-the-surprise/173943',
    },
    {
      name: 'OpenAI Codex',
      what: 'Work in picks This computer or Cloud, and says plainly what Cloud leaves behind: local files, running processes and sign-ins "aren\'t automatically transferred". Its SSH hosts are kept in Settings, found from your ~/.ssh/config.',
      url: 'https://learn.chatgpt.com/docs/environments/modes',
    },
    {
      name: 'VS Code',
      what: 'Its Session Target picker offers Local, Copilot and Cloud, and says what closing does: in Cloud "You can close VS Code, come back later, and review the work in the pull request". A table matches kinds of task to targets. It renamed Remote - Containers to Dev Containers, as "remote" there "can cause confusion".',
      url: 'https://code.visualstudio.com/learn/foundations/agent-sessions-and-where-agents-run',
    },
    {
      name: 'Google Antigravity',
      what: 'Its runtime selector offers This Computer, Remote and SSH Host, and words the catch of each: Remote "Runs independently; no local machine needs to stay on", while Remote Control "Requires your host machine to remain powered on and online".',
      url: 'https://antigravity.google/docs/remote-agents/',
    },
    {
      name: 'Conductor',
      what: 'A table sets Local beside Cloud: locally, "If you close the app or shut down your Mac, those sessions end"; in the cloud, they "can continue working if you close the Conductor app", in "An isolated Linux sandbox".',
      url: 'https://www.conductor.build/docs/cloud',
    },
    {
      name: 'Sculptor and Docker Sandboxes',
      what: 'Both sell isolation by its worst case rather than calling it safe: agents in containers "never touch your machine", and "the worst they can do is mess up their own container"; "A runaway agent hits a boundary, not your machine".',
      url: 'https://imbue.com/blog/containers',
    },
    {
      name: 'JetBrains and Zed',
      what: "JetBrains' Connect to Remote has SSH, WSL and Dev Containers tabs, and Zed's Remote Projects lists the saved servers with Connect New Server and Connect Dev Container. Both test a connection before keeping it, then ask for a folder on that machine.",
      url: 'https://zed.dev/docs/remote-development',
    },
    {
      name: 'DevPod',
      what: 'Making a workspace picks its provider, Docker, SSH, Kubernetes or a cloud, side by side, and the provider "Cannot be changed later".',
      url: 'https://devpod.sh/docs/developing-in-workspaces/create-a-workspace',
    },
    {
      name: 'AWS Cloudscape',
      what: 'Uses tiles "for selections that require additional metadata to compare mutually exclusive options". If one tile has a description, every tile has one, in "parallel sentence structure", and a badge is "one or two words".',
      url: 'https://cloudscape.design/components/tiles/',
    },
    {
      name: 'GitHub Primer',
      what: 'An action list, whose items go on rather than being chosen, can have "section dividers and headers", using "dividers to differentiate between the item types", and an arrow on an item that "will open more options".',
      url: 'https://primer.style/product/components/action-list/guidelines',
    },
    {
      name: 'Nielsen Norman Group',
      what: 'Keep the choices in view, as radio buttons "make all options permanently visible so that users can easily compare them"; cards in a grid are "less scannable than lists"; and "Don\'t use tooltips for information that is vital to task completion".',
      url: 'https://www.nngroup.com/articles/tooltip-guidelines/',
    },
    {
      name: 'GOV.UK Design System',
      what: '"Start by asking one question per page", for a choice whose follow-up is more than a short question, and explain a specialist term "the first time you use" it, rather than avoid it.',
      url: 'https://design-system.service.gov.uk/patterns/question-pages/',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'Grouped by how it runs',
      summary:
        "The rows stay as they are, under three headings, In Floqix, In a container and On a host, and each heading says once, after its name, what its way means: whether the sessions keep running, then what Claude can reach. Each group lists the ones added and ends in its own Add row, so someone new sees This computer, Add a container and Add a host, one under each heading. A click goes straight on, as now.",
      Demo: GroupedDemo,
      pros: [
        'Any place is one click away, as now: the step you picked keeps its rows, and gains three headings.',
        'What each way means is said once, beside its name, and someone new sees the three ways laid out, a row under each.',
        "Each kind's places sit under it with its Add last, as Claude's desktop app lists its SSH machines under Other machines, ending in + Add SSH connection, and as Primer allows headers over rows that go straight on.",
      ],
      cons: [
        'The tallest step: with two of each added it is three headings and seven rows, so it scrolls sooner than the others as more are added.',
        '"Keeps running when you close Floqix" shows twice, for containers and for hosts.',
      ],
      basis: "Claude's desktop app's Runs on menu and Cursor's My Machines, each kind's places under it with Add last",
    },
    {
      letter: 'B',
      name: 'How it runs, then which',
      summary:
        'New project starts with three tiles, In Floqix, In a container and On a host, each saying what it is and, a line each, what it means, with the ones of its kind already added after its name. In Floqix goes on to the name; In a container and On a host go on to the ones added, with Add at the end, or, while there are none, straight to adding one.',
      Demo: WayFirstDemo,
      pros: [
        'The clearest about the three ways: each tile says what it is and what it means in full, as you choose, as Cloudscape uses tiles for choices to compare.',
        "The first step stays three tiles however many containers and hosts are added, as VS Code's Session Target and Codex's Work in pick the way before anything else.",
        'With nothing added, a container or a host goes straight to adding one.',
      ],
      cons: [
        'A project in a container or on a host takes a click more, every time, to pick which one.',
        'This computer, where most projects are, becomes one tile of three.',
        'Two steps where the step you picked has one.',
      ],
      basis: "VS Code's Session Target and Codex's Work in, which pick the way first, drawn as Cloudscape's tiles",
    },
    {
      letter: 'C',
      name: 'One list, with tags',
      summary:
        'One list, as now: This computer, each container and host added, then Add a container and Add a host, and each row ends in two tags, Stops with Floqix and Full access, Keeps running and Isolated, or Keeps running and Full access. Pointing at a tag says it in full.',
      Demo: TaggedDemo,
      pros: [
        'The flattest: one list, every place a click away, and no headings.',
        "Each row carries what it means, so a container and a host can't be taken for each other however the list grows.",
      ],
      cons: [
        'The busiest: two tags on every row, the same few over and over, which leaves the names and notes less room.',
        'A tag cuts the meaning to a word or two, and the rest is behind pointing at it, which Nielsen Norman Group says not to rely on for what a choice turns on. None of the products tags its rows: Claude and Conductor write the catch out.',
      ],
      basis: "Cloudscape's one- or two-word badges, on every option",
    },
    {
      letter: 'D',
      name: 'The computer first, how when you add it',
      summary:
        'New project lists only where: This computer and each computer added, each saying in its note how the app runs Claude there and what that means, then one Add a computer. How is asked once, when a computer is added: two tiles, In a container and Directly, each saying what it means, which go on to adding a container or a host.',
      Demo: ComputerFirstDemo,
      pros: [
        "The shortest first step, and it asks where, as Claude's Runs on, Cursor's Run in and Codex's Work in do, with how already settled for each computer.",
        "A container is one more computer, as Claude lists Docker's sandboxes among its SSH machines, and what the two ways mean is shown in full once, where it is decided.",
        'One Add row in place of two.',
      ],
      cons: [
        "New project doesn't show the three ways: a container or a host comes up only when you add a computer.",
        "Add a computer also covers this computer's own container, localhost, which reads oddly.",
        'How a computer runs is set when it is added, as DevPod says of its providers, "Cannot be changed later": to change it, you would add it again.',
      ],
      basis: "Claude's Runs on, Cursor's Run in and Codex's Work in, which ask where, and DevPod, whose provider is picked as a workspace is made",
    },
  ],
  recommendation:
    "A. It keeps the step you picked, with any place one click away, and says what each way means once, beside it, so the three ways are there to see even for someone who has added nothing, as Claude's desktop app and Cursor list each kind's machines under it, with Add last. D is the strongest alternative, if you'd rather New project asked only where, as those apps' menus do, and container or direct were explained once, when a computer is added; B says the most, at a click more for every project in a container or on a host; C repeats itself on every row.",
  wide: true,
};
