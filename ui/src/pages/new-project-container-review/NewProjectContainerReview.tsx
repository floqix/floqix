import type { Review } from '@/lib/interfaces/Review';
import { BackToProjectDemo } from './components/BackToProjectDemo';
import { MachineFirstDemo } from './components/machine-first-demo/MachineFirstDemo';
import { OneFormDemo } from './components/one-form-demo/OneFormDemo';
import { OnePopupDemo } from './components/OnePopupDemo';

// Adding a container while making a new project: where Add a container's steps show, and
// how you get on with New project once the container answers, with the name you typed
// still there.
export const review: Review = {
  title: 'Adding a container while making a new project',
  intro:
    "Today, Add a container… under New project's Machine opens Add a container over New project, and once the container answers, both popups close and the container's row lights up in the sidebar. The name you typed is gone, and New project has to be opened again from that row. Each option keeps you in New project, ending with the new container picked and the name you typed still there. They differ in where Add a container's steps show: A over New project, as now, then back to it; B in New project itself, in place of its fields; C as a step of a New project that asks where its sessions run first; D in New project's own form, under Machine, where Create project sets up the container and adds the project in one go. In the demos, Add a container comes filled in and pretends the container answers after a moment, and Start over puts a demo back as it began.",
  research: [
    {
      name: 'JetBrains Gateway',
      what: "Its remote development wizard starts with the SSH connection. Editing one opens SSH Configurations over the wizard, whose OK goes back to it, and Check Connection and Continue carries straight on to the IDE and the project's folder on that machine. In the IDEs' own Connect to Remote, Change goes back a page.",
      url: 'https://www.jetbrains.com/help/idea/remote-development-a.html',
    },
    {
      name: 'Zed',
      what: "Connect New Server, in the Remote Projects popup, takes the server's ssh command in that same popup, not one over it. Its docs say it then asks which folder to open on the server; its code today goes back to the list of servers.",
      url: 'https://zed.dev/docs/remote-development',
    },
    {
      name: 'Claude Code on the web',
      what: 'New environment, in the picker under the message box, opens a popup over it, and once it has been added, the session uses the new environment.',
      url: 'https://code.claude.com/docs/en/cloud-environments',
    },
    {
      name: 'DevPod',
      what: 'Add Provider, beside the providers in Create Workspace, opens Configure Provider over the form, which closes back to the form as you left it, though you pick the new provider yourself.',
      url: 'https://devpod.sh/docs/developing-in-workspaces/create-a-workspace',
    },
    {
      name: 'VS Code',
      what: "Remote-SSH's Add New SSH Host… adds the host and says so in a notification with Connect. Once connected, you're in an empty window and open a folder yourself, much as Floqix leaves you on the container's row now.",
      url: 'https://code.visualstudio.com/docs/remote/ssh',
    },
    {
      name: 'Stripe',
      what: "While you make a payment link, Add a new product makes the product from the link's own form, and you go on to Create link. Add new customer does the same while you make an invoice, which is kept as a draft meanwhile.",
      url: 'https://docs.stripe.com/payment-links/create',
    },
    {
      name: 'AWS Cloudscape',
      what: "AWS's design system, on making something a form needs while you fill it in: “Don’t use a modal for sub-resource creation instead use embedded or a split panel”, and fill in the field that picks it with the new one. EC2's launch wizard sets up a new security group in its own network settings.",
      url: 'https://cloudscape.design/patterns/resource-management/create/sub-resource-create/',
    },
    {
      name: 'Apple',
      what: '“If something people do within a sheet results in another sheet appearing, close the first sheet before displaying the new one.” And: “If necessary, you can display the first sheet again after people dismiss the second one.”',
      url: 'https://developer.apple.com/design/human-interface-guidelines/sheets',
    },
    {
      name: 'Microsoft',
      what: 'Windows\' guidelines: “Don\'t display more than one owned choice dialog at a time from an owner choice dialog”, and “For a sequence of related dialogs, consider using a multi-page dialog if possible.” Fluent 2: “Don’t nest dialogs.”',
      url: 'https://learn.microsoft.com/en-us/windows/win32/uxguide/win-dialog-box',
    },
    {
      name: 'Atlassian, Carbon, Polaris, Material',
      what: '“Don’t use dialogs to trigger other dialogs, as this is inaccessible and confusing” (Atlassian). “One modal should never trigger another modal” (IBM\'s Carbon). Shopify\'s Polaris says not to nest modals, and Material lets a dialog open over another only when the one under it fills the screen.',
      url: 'https://atlassian.design/components/modal-dialog/usage',
    },
    {
      name: 'GitHub Primer',
      what: 'The one dissent: “It is acceptable to have up to two nested Dialogs as long as the Dialog is implemented with expected focus management behavior.”',
      url: 'https://primer.style/product/components/dialog/guidelines',
    },
    {
      name: 'Nielsen Norman Group',
      what: '“Stay away from overlays on top of overlays, since they increase the chance that the user will accidentally close the whole stack and lose their work.” Of a dialog that takes several steps: “it probably justifies dedicating a full page to it.”',
      url: 'https://www.nngroup.com/articles/accidental-overlay-dismissal/',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'Back to New project',
      summary:
        "Add a container… opens Add a container over New project, as now, with a back arrow before its title. Once the container answers, Add a container closes and New project is as you left it, with the new container picked: its Machine lights up, the title says New project on the container, and the cursor waits in the name, so Create project is all that's left. The arrow, Escape and Cancel go back to New project as it was; the ✕ closes both. Close New project without a project, and the container's row lights up in the sidebar, as now.",
      Demo: BackToProjectDemo,
      pros: [
        'The least to build: Add a container stays as it is, and only where it leaves you changes.',
        "A popup over another with a back arrow is how the app already opens a subagent's card over the agent map, and a command's card over Background commands.",
        "The new container comes back picked, with your name for the project, as Claude Code on the web's new environment does. GitHub's Primer allows two popups stacked, with focus handled as the app handles it.",
      ],
      cons: [
        'Two popups stacked, which Apple, Microsoft, Material, Atlassian, Carbon and Polaris all advise against: the window dims twice, and New project hides behind Add a container.',
        "Nothing on Add a container says you're making a project but its back arrow.",
      ],
      basis: "Claude Code on the web's New environment and DevPod's Add Provider, which open over the form and close back into it",
    },
    {
      letter: 'B',
      name: 'One popup that turns into Add a container',
      summary:
        'Add a container… turns New project itself into Add a container: the title says Add a container, with a back arrow, and its tabs and steps fade in where the fields were. Once the container answers, it turns back into New project as you left it, with the new container picked and lit up, and the cursor in the name. The arrow, Escape, a click outside and Back go back to the fields; the ✕ closes the popup.',
      Demo: OnePopupDemo,
      pros: [
        "Only ever one popup, as nearly every design system asks, working as Microsoft's multi-page dialogs do: the window dims once.",
        "Adding the container happens in the popup you started in, as Zed's Connect New Server and JetBrains' wizard do, and it comes back picked, with your name for the project.",
        "Add a container's tabs and steps stay as they are, drawn inside New project.",
      ],
      cons: [
        "The popup grows and shrinks as it turns from New project's fields into Add a container's steps and back, so its title moves.",
        'A popup that changes what it shows in place is new to the app, whose other popups over popups stack, as in A.',
      ],
      basis: "Microsoft's multi-page dialogs, Zed's Remote Projects, and Apple's advice to show the first sheet again once the second is dismissed",
    },
    {
      letter: 'C',
      name: 'Where it runs, first',
      summary:
        "New project starts by asking where its sessions run: This computer, each container, or Set up a new container. A click goes on, in the same popup, to the name, and on this computer the folder. Set up a new container goes on to Add a container's tabs and steps, and once the container answers, straight on to the name. The back arrow goes back to the first step, keeping the name.",
      Demo: MachineFirstDemo,
      pros: [
        'It asks first what the rest depends on: whether there is a folder to give at all.',
        "Setting up a container is one of the first things you see, not the last row of a menu, and goes straight on to the project, as JetBrains' wizard goes from the connection to the project's folder.",
        'Only ever one popup, as in B.',
      ],
      cons: [
        'Every new project takes one more click, even on this computer, where most are. It could skip the first step while you have no containers.',
        'It changes New project, which is your design, more than A or B do, and it grows and shrinks between steps, as B does.',
      ],
      basis: 'JetBrains Gateway, whose wizard starts with the machine and goes on to the project on it',
    },
    {
      letter: 'D',
      name: 'Set up the container in New project',
      summary:
        "Machine's menu ends with New container… rather than Add a container…, and picking it puts New container's three steps in New project itself, under Machine: where the app reaches the computer, its system and the snippet. Create project then waits for the container, pairs with it, and adds the container and the project in one go, so there's nothing to come back to.",
      Demo: OneFormDemo,
      pros: [
        "Nothing opens over New project, and the new container needs no button of its own: it's set up in the form itself, as AWS's Cloudscape advises for making what a form needs.",
        'The fewest steps: the name, New container…, the snippet, and Create project.',
        'Picking any other machine leaves New project as it is today.',
      ],
      cons: [
        "New project becomes a long form that scrolls while New container… is picked, and Create project does two jobs, so a container that doesn't answer holds up the project.",
        "Add a container's two tabs give way to rows in Machine's menu, so Existing container, for the container on this computer, needs a row of its own.",
      ],
      basis: "AWS Cloudscape's embedded sub-resource creation, as EC2's launch wizard sets up a new security group in place",
    },
  ],
  recommendation:
    "D. Now that a project in a container needs only a name, setting the container up in New project itself takes the detour out altogether: one popup, nothing to come back to, and one press of Create project, as AWS's Cloudscape advises for making what a form needs, with no popup over another, which Apple, Microsoft, Atlassian, Carbon, Fluent and Polaris all advise against. B is the closest to what you suggested, going back to New project in one popup, and keeps Add a container's tabs as they are, if you'd rather not fold them into Machine's menu; A is the least to build, but stacks two popups; C costs a click on every project.",
  wide: true,
};
