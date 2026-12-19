import type { Review } from '@/lib/interfaces/Review';
import { ButtonDemo } from './components/button-demo/ButtonDemo';
import { FlightDemo } from './components/flight-demo/FlightDemo';
import { StepsDemo } from './components/steps-demo/StepsDemo';

// The design review of how Add a host checks that the app can reach a host before it
// adds it (see src/pages/CLAUDE.md).
export const review: Review = {
  title: "Checking a host before it's added",
  intro:
    "Add host now adds the host as soon as the address looks like one, whether or not the app can reach it. As you asked, each option below checks first, with a phase you can see: the app tries the host, in the steps it will take to reach one, the computer over the network, then SSH with your own login, then the app's container through Docker there. Only once the host answers is it added: both popups close, Add a host and New project under it, and focus goes to the host in the sidebar's Projects. A host the app has reached but that has no projects yet has no row there today, so each option gives it one, its name with New project at its end, which opens New project on it: the project you were making is a press of Enter away. When the check fails, the popup stays, with what went wrong, what to do about it, and the address as you gave it. The app has no connection to hosts yet, so the demos pretend: pick what the host does over each window, then press Add host, in either tab.",
  research: [
    {
      name: 'JetBrains Gateway',
      what: "Its SSH connection page ends in Check Connection and Continue, which tries the host before the wizard goes on to choosing the IDE to run there.",
      url: 'https://www.jetbrains.com/help/idea/remote-development-a.html',
    },
    {
      name: 'Coolify',
      what: "Adding a server ends in Validate connection, which opens a panel that checks, in turn, SSH access, the server's system, and Docker Engine and Docker Compose there.",
      url: 'https://coolify.io/docs/core/infrastructure/servers/add-server',
    },
    {
      name: 'VS Code Remote - SSH',
      what: 'Connecting to a host shows a progress notification while VS Code sets itself up there, with the whole log in the Remote - SSH output panel.',
      url: 'https://code.visualstudio.com/docs/remote/ssh',
    },
    {
      name: 'DataGrip',
      what: "Test Connection, under a data source's settings, checks they're right and that it can talk to the database, before you keep them.",
      url: 'https://www.jetbrains.com/help/datagrip/data-sources-and-drivers-dialog.html',
    },
    {
      name: 'Material Design',
      what: 'Its container transform moves an element to its new place, changing its size and position as one, so you see where it went, as a row of a list opens into its page.',
      url: 'https://m2.material.io/design/motion/the-motion-system.html',
    },
    {
      name: 'Nielsen Norman Group',
      what: 'An animation is enough while a short wait lasts; for a longer one, a bar of how far it has got tells the most.',
      url: 'https://www.nngroup.com/articles/progress-indicators/',
    },
    {
      name: 'Apple',
      what: "Its guidelines for progress indicators: say how long when you can, and let people cancel when stopping does no harm.",
      url: 'https://developer.apple.com/design/human-interface-guidelines/progress-indicators',
    },
    {
      name: 'Buell and Norton',
      what: 'In their experiments, people valued a service more when it showed the work it did for them, even when that took longer: the labor illusion.',
      url: 'https://pubsonline.informs.org/doi/10.1287/mnsc.1110.1376',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'The check on the button',
      summary:
        "Add host turns into a spinner and Connecting… where you pressed it, and beside the buttons a line says each step as it comes. Once the host answers, the button says Connected for a moment, then both popups close and the host's row comes into the sidebar, lit up, with focus on it. When the host doesn't answer, the button says Try again, and the line beside it says what went wrong and what to do.",
      Demo: ButtonDemo,
      pros: [
        'The least that changes: the popup stays as it is, and the answer comes where you pressed.',
        'Quick to take in when it works: one button that spins, then says Connected.',
        'The same in both tabs, as the buttons are.',
      ],
      cons: [
        'One line beside the buttons for what went wrong and what to do, which a long fix fills.',
        'On a host that answers quickly, the steps go by too fast to read.',
        'Add host is a little wider all the time, so its label can change without the button jumping.',
      ],
      basis: "JetBrains Gateway's Check Connection and Continue, DataGrip's Test Connection",
    },
    {
      letter: 'B',
      name: 'The check, step by step',
      summary:
        "Add host turns the popup's fields into a list of what the app checks: reach the computer, sign in over SSH, find the app's container. Each step spins, then ticks green, in turn, with the sidebar's own marks. Once all three have, the popup says it's connected for a moment, then both popups close and the host's row comes into the sidebar, lit up, with focus on it. When a step fails, it turns red, with what went wrong and what to do under it, and Back takes you to the address, or Try again checks again.",
      Demo: StepsDemo,
      pros: [
        'A red step says where to look: the network, your SSH login, or Docker on the host, each of which needs a different fix.',
        'A phase you can follow, as you asked, which reads as work done for you, and people trust that more.',
        'Room to grow: what comes later, such as signing Claude in on the host, is one more row.',
      ],
      cons: [
        'The most that changes: the fields go while it checks, so fixing the address is a Back away.',
        'On a host that answers quickly, three ticks in about a second and a half, which is more to watch than A.',
        "Each step needs its own signal from the connection, so it's the most to build.",
      ],
      basis: "Coolify's Validate connection, VS Code Remote - SSH's progress",
    },
    {
      letter: 'C',
      name: 'The host travels into the sidebar',
      summary:
        "A thin bar along the popup's top fills a third at a time as the steps pass, and the line under the title says each step. Once the host answers, the bar fills green, and the host's name lifts off the address field as a card, the popups fade under it, and it travels across the window to its new row in the sidebar, which lights up, with focus on it. When a step fails, the bar turns red where it stopped, the line under the title says what went wrong and what to do, and Add host says Try again.",
      Demo: FlightDemo,
      pros: [
        'You see where the host went: your eye follows it from the popup to its row.',
        'The fields stay while it checks, and the bar shows how far it has got.',
        "Its landing could follow A's or B's check just as well.",
      ],
      cons: [
        "The most motion in the app: the host takes about half a second to cross the window, where the app's popups come and go in about a tenth.",
        "A bar says how far, not where it failed: that's left to the line under the title.",
        "Under reduced motion the host can't travel, so it lands as in A and B.",
      ],
      basis: "Material Design's container transform, Nielsen Norman Group on progress bars",
    },
  ],
  recommendation:
    "B. The check earns its place when it fails: a host can be out of reach, refuse your SSH login, or have Docker stopped, and each needs a different fix, which B puts beside the step that failed, where A has one line beside the buttons and C's bar says only how far it got. When it works, three green ticks and the host lighting up in the sidebar make the phase you asked for, in marks the app already uses: the working spinner, the green check and the glow a renamed session gets. If you like C's landing, it can follow B's check: tell me B with C's landing.",
  wide: true,
};
