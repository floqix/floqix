import type { Review } from '@/lib/interfaces/Review';
import { GreyedOutDemo } from './components/greyed-out-demo/GreyedOutDemo';
import { NoteDemo } from './components/note-demo/NoteDemo';
import { PlainWordsDemo } from './components/plain-words-demo/PlainWordsDemo';
import { TooltipDemo } from './components/tooltip-demo/TooltipDemo';

// How a project on the local machine says that its concurrent sessions can't be limited, as
// only projects in a container or on an SSH host can have a limit.
export const review: Review = {
  title: 'Explaining why a local project can’t limit its concurrent sessions',
  intro:
    'The limit will work only for projects in a container or on an SSH host. I took that per project: a project on your local machine can’t have one, even once you’ve added a container. A project can’t move, so the way to get a limit is to create a new project there, and each option has to avoid suggesting that adding a container turns the setting on here. Pick a situation above each demo. Nothing set up is what most people see today, as adding containers and hosts is off until it’s turned on in Settings. Adding turned on is the same once it is.',
  research: [
    {
      name: 'Floqix today',
      what: 'Does it two ways. New project disables Add a container or host with “In development” under it, always visible. Remove, on a skill that comes with Floqix, says why in a tooltip.',
    },
    {
      name: 'Claude desktop app',
      what: 'The same case the other way around: a user reports that Terminal is greyed out in remote sessions, with the tooltip “Only available in local sessions”. That’s closest to C.',
      url: 'https://github.com/anthropics/claude-code/issues/49644',
    },
    {
      name: 'VS Code',
      what: 'In settings.json, a setting that doesn’t work in a remote window gets a message saying so, and where it will apply: in a local window. All the options do both.',
      url: 'https://github.com/microsoft/vscode/blob/main/src/vs/workbench/contrib/preferences/browser/preferencesRenderers.ts',
    },
    {
      name: 'Docker Desktop',
      what: 'Its CPU and memory limits also depend on where things run. They don’t cover WSL 2, and its documentation says where to set them instead.',
      url: 'https://docs.docker.com/desktop/settings-and-maintenance/settings/',
    },
    {
      name: 'Wix Design System',
      what: 'Asks that people always know why something is disabled and what would enable it. It uses text beside the control where there’s room, and a tooltip only when nothing better fits.',
      url: 'https://dev.wix.com/docs/wix-design-system/guidelines/interaction-behavior/disabled-states',
    },
    {
      name: 'IBM Carbon',
      what: 'Keeps the disabled look for what’s temporarily unavailable, and suggests a note that says how to enable it. A local project’s limit isn’t temporary, which counts against A and C.',
      url: 'https://carbondesignsystem.com/patterns/disabled-states/',
    },
    {
      name: 'Microsoft, on Windows apps',
      what: 'Goes further: disable a control only if people can easily tell why, and remove it if they have no way to enable it. That favors B and D, which show no controls.',
      url: 'https://learn.microsoft.com/en-us/windows/win32/uxguide/top-violations',
    },
    {
      name: 'Smashing Magazine',
      what: 'The other side: disable rather than hide when people should know a feature exists, and say why and how to enable it.',
      url: 'https://www.smashingmagazine.com/2024/05/hidden-vs-disabled-ux/',
    },
    {
      name: 'Jakob Nielsen',
      what: 'Also prefers showing a muted control, with an explanation, over hiding it. He notes that most opinions on this aren’t backed by testing.',
      url: 'https://www.uxtigers.com/post/inactive-buttons',
    },
    {
      name: 'Adrian Roselli, on accessibility',
      what: 'Advises against disabled form fields at all: people often can’t make them out, and are rarely told why they’re disabled.',
      url: 'https://adrianroselli.com/2024/02/dont-disable-form-controls.html',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'Greyed out, with the reason under it',
      summary: 'The same controls, faded, and the line under them says why and what to do instead.',
      Demo: GreyedOutDemo,
      pros: ['Shows what you’d get in a container.', 'The reason is always in sight.', 'The closest to what you asked for.'],
      cons: ['Greyed controls look as if something here could turn them on, and nothing can.', 'The tallest, mostly controls that do nothing.'],
      basis: 'New project’s Add a container or host',
    },
    {
      letter: 'B',
      name: 'Said in words, with no controls',
      summary: 'It says Unlimited, as Folder above it says where the project is, then why that can’t change here.',
      Demo: PlainWordsDemo,
      pros: ['Says what’s true for this project, then why.', 'Nothing to click that doesn’t work.', 'Short, and reads the same with a screen reader.'],
      cons: ['You don’t see what the setting looks like until you have a project in a container.'],
      basis: 'Folder in this dialog, and Microsoft’s advice',
    },
    {
      letter: 'C',
      name: 'Greyed out, with the reason in a tooltip',
      summary: 'A badge says where it works. Point at it, or reach it with Tab, for the full reason.',
      Demo: TooltipDemo,
      pros: ['The least text.', 'The badge gives the short reason at a glance.'],
      cons: ['The full reason is hidden until you look for it.', 'A tooltip can’t hold a link, so it can’t take you to the next step.', 'A former limit that stopped applying is easy to miss.'],
      basis: 'Claude desktop app, and Remove in Floqix',
    },
    {
      letter: 'D',
      name: 'A note with a button',
      summary: 'A box takes the setting’s place, with the reason as its heading and the next step as a button.',
      Demo: NoteDemo,
      pros: ['The hardest to miss.', 'The clearest next step.'],
      cons: ['Its button closes the dialog, as the links in A and B do, which drops a name you’d started changing.', 'Reads like an advertisement for containers, in a dialog people open to do something else.', 'A lot of weight for a setting most people leave alone.'],
      basis: 'Wix’s section helper',
    },
  ],
  recommendation:
    'B. Nothing you do in this dialog can turn the limit on for a local project, so greyed-out controls would promise something they can’t do. B says what this project does, why, and where to go instead, all in sight. If you’d like people to see the controls they’d get, pick A, which has the same words. In both, a project that already has a limit is told that it no longer applies.',
};
