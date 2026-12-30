import type { Review } from '@/lib/interfaces/Review';
import { FieldDemo } from './components/field-demo/FieldDemo';
import { GalleryDemo } from './components/gallery-demo/GalleryDemo';
import { LibraryDemo } from './components/library-demo/LibraryDemo';
import { PageDemo } from './components/page-demo/PageDemo';
import { ProjectPageDemo } from './components/project-page-demo/ProjectPageDemo';
import { SameAsDemo } from './components/same-as-demo/SameAsDemo';
import { StepDemo } from './components/step-demo/StepDemo';

// A design review: how you pick the skills that a project has, as you create it and in its settings.
// Seven options, each a working demo with the app simulated: two keep New project and Project settings
// dialogs, four make them a page, and one gives a project a page of its own once it's created.
export const review: Review = {
  title: "A project's skills",
  wide: true,
  intro:
    "When you make a project, or change it later, which of your skills should Claude have there? These are seven ways to pick them, for New project and Project settings alike, wherever the project runs. A and B keep the dialogs, C, D, E, and G make them a page, and F does some of both. Every demo works and starts from the same New project, half filled in, with 12 skills, 3 MCP servers, and 2 plugins to pick from. Above each demo, you can switch to Project settings, 40 skills, no skills, or an SSH host that's offline. I assumed that MCP servers and plugins belong with the skills, as on the Skills page, and that picking adds to what Claude has in a project without turning off what it has everywhere. All seven need two things that aren't there yet: the project's .floqix folder has to get only what you pick, where it's being built to get everything, and Claude has to load that folder.",
  research: [
    {
      name: 'Floqix itself',
      what: "You picked a page for tasks over a dialog like New project's, and a page for each skill over the side panel. New project and Project settings have the same settings, so each option changes both.",
    },
    {
      name: "Claude Code's docs",
      what: "“Every skill in the skill listing adds to your context on every turn.” Once they take up more than 1% of the context window, the ones you use least lose their descriptions, which is what Claude picks a skill by. So a project does better with the few it needs than with all of them. Claude Code can also turn one of your own skills off for a single project.",
      url: 'https://code.claude.com/docs/en/skills',
    },
    {
      name: 'A Claude Code user',
      what: 'They want 3 of their 19 skills in one project, and all of them still there for the others.',
      url: 'https://github.com/anthropics/claude-code/issues/37463',
    },
    {
      name: 'One with 40 skills',
      what: "“The folders are global. The work isn't.” What helped them was a named set of skills for each kind of work. G comes close to that by starting from a project like the new one.",
      url: 'https://dev.to/bso_ba7259e2ef221ebb7166a/how-i-manage-40-skills-across-claude-code-codex-and-agents-folders-1aal',
    },
    {
      name: 'Primer',
      what: "GitHub's design guidelines give “a handful of fields” a dialog, and something with “lots of decisions” a page. New project is the first kind now. With a list of skills to weigh, it's the second, unless the list stays out of the way, as in A and F.",
      url: 'https://primer.style/product/scenario-patterns/create',
    },
    {
      name: 'Carbon',
      what: "IBM's design guidelines, in version 10, rule out a dialog with more than four fields, or one that scrolls. A has four, and B's list scrolls. They give “interactive selections” a wide layout, which D comes closest to.",
      url: 'https://v10.carbondesignsystem.com/community/patterns/create-flows',
    },
    {
      name: 'NN/g on dialogs',
      what: 'One that needs several steps “probably justifies dedicating a full page to it”. B has three.',
      url: 'https://www.nngroup.com/articles/modal-nonmodal-dialog/',
    },
    {
      name: 'NN/g on wizards',
      what: 'Steps help with what you rarely do, and “can quickly become annoying” when you do it over and over. So B is worth less the more projects you make.',
      url: 'https://www.nngroup.com/articles/wizards/',
    },
    {
      name: 'NN/g on long lists',
      what: "When a list is too long to see at once, what you've picked should show as tokens above it, or in a list that doesn't scroll. A and G have tokens, D and E have a list, and B and C name what you've picked at the foot.",
      url: 'https://www.nngroup.com/articles/listbox-dropdown/',
    },
    {
      name: 'GOV.UK',
      what: "Its checkboxes go from A to Z and start unchecked, as people don't notice a question that already has an answer. So a new project would start with nothing picked, except in G. The demos have three picked so you can see how that looks.",
      url: 'https://design-system.service.gov.uk/components/checkboxes/',
    },
    {
      name: 'PatternFly',
      what: "Red Hat's design guidelines have two lists with arrows between them, but not for fewer than 20 items. That's too much for 12 skills, so none of the seven works that way.",
      url: 'https://www.patternfly.org/components/dual-list-selector/design-guidelines',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'A field in the dialog',
      summary: 'The two dialogs stay as they are, with one more field. You type a few letters or open its list, and what you pick lines up in the field.',
      Demo: FieldDemo,
      pros: [
        "It's the smallest change, and New project stays one short form.",
        "When you know a skill's name, it's the quickest: type a few letters, press Enter, and type the next.",
      ],
      cons: [
        'A skill gets one line in the list, so its description is cut off, and 40 of them are hard to choose from.',
        "The field grows with what you pick, and the dialog with every copy that's out of sync.",
        'While you have no skills, going to the Skills page closes the dialog, and you lose what you typed.',
      ],
      basis: "the dialogs as they are, and the skills list in a chat's + menu",
    },
    {
      letter: 'B',
      name: 'A step of its own in the dialog',
      summary: "New project asks where the project runs, then for its name and folder, and then for its skills. Project settings has the last two as tabs.",
      Demo: StepDemo,
      pros: [
        'The skills have the dialog to themselves, so you can read what each one is for.',
        'It goes on asking one thing at a time, as New project does now.',
        'One checkbox picks all the skills, as in Add skills.',
      ],
      cons: [
        'Every new project takes one more step, even when it needs no skills.',
        'You see about six skills at a time, in a list that scrolls inside a dialog.',
        'As in A, going to the Skills page loses what you typed.',
      ],
      basis: "New project's steps, and the checklist in Add skills",
    },
    {
      letter: 'C',
      name: 'One page with everything on it',
      summary: "New project and Project settings become a page, laid out as a task's is. The skills come under the fields, in the Skills page's three tabs, with a checkbox each.",
      Demo: PageDemo,
      pros: [
        "There's room for every skill's whole description, and for how the project's copy of it is.",
        'You make a project and change it on the same page, with the same lists as on the Skills page.',
        "Go to your session or to the Skills page and back, and what you filled in is still there.",
        'Project settings lists what the project has first.',
      ],
      cons: [
        "The skills start halfway down the page, so they're easy to overlook.",
        "With 40 skills, it's a long page, though its search shortens it.",
        "Where the project runs becomes a field, rather than the first thing you're asked.",
      ],
      basis: "a task's page, the Skills page's tabs, and Primer",
    },
    {
      letter: 'D',
      name: 'The form beside the skills',
      summary: "A page in two halves: at the left the form and what you've picked, and at the right everything you can pick, as cards.",
      Demo: GalleryDemo,
      pros: [
        "You see the form, what you've picked, and what there is to pick, all at once.",
        'About a dozen skills fit in view, each with its whole description.',
      ],
      cons: [
        'The two halves need a window about 1,030 pixels wide. In a narrower one, the cards go under the form.',
        'No other page of Floqix is laid out like this.',
        'What you pick shows twice, on its card and in the list.',
      ],
      basis: "Carbon's wide layout",
    },
    {
      letter: 'E',
      name: 'What the project has, with your skills at the side',
      summary: 'The page lists only what the project has. Pick skills opens everything you can pick in a side panel, where you add it.',
      Demo: LibraryDemo,
      pros: [
        'The page says exactly what the project has, and how each copy of it is.',
        "Its side panel works as a chat's does, so you can drag it wider.",
      ],
      cons: [
        'You add skills one at a time, and your eyes go back and forth between two lists.',
        "In a window under about 1,030 pixels wide, the panel covers the page, so you don't see the list grow.",
        'In Project settings, it takes one more click to get to your skills.',
        'You picked a page over a side panel for each skill, and this puts one back.',
      ],
      basis: 'a chat with its side panel',
    },
    {
      letter: 'F',
      name: "The project's own page, once it's created",
      summary: "New project stays as it is. Once you've created the project, its own page opens, with a switch for every skill. Project settings opens that page too.",
      Demo: ProjectPageDemo,
      pros: [
        "Making a project is as quick as it is now, and you pick its skills once you know what it needs.",
        "A switch works at once, so there's nothing to save.",
        "It matches the page you picked for each skill: that one lists a skill's projects, and this one a project's skills.",
        'The page has room for more about the project later, such as its sessions.',
      ],
      cons: [
        "If you start a session before you turn any skills on, it doesn't have them.",
        'Create project opens this page, where now it opens a session you can type in.',
        "There's no Cancel: you undo a switch by turning it back.",
      ],
      basis: "a host's own page",
    },
    {
      letter: 'G',
      name: 'Start with the same skills as another project',
      summary: "The page asks which of your projects this one is like, and starts it with the same skills. You then change what's different in a field, as in A.",
      Demo: SameAsDemo,
      pros: [
        "For a project like one you have, it's one click.",
        "You don't go through 40 skills again for every project.",
      ],
      cons: [
        "It brings along skills that this project doesn't need, unless you notice them and take them off.",
        "It doesn't help with your first project.",
        "The two projects aren't linked, so a skill you add to one later doesn't reach the other.",
      ],
      basis: 'the developer who keeps a set of skills for each kind of work',
    },
  ],
  recommendation:
    "C: one page with everything on it. To decide whether a project needs a skill, you read what the skill is for, and only a page has room for that beside the project's name and folder. You already picked a page for tasks and for each skill, and New project and Project settings would then be one thing to learn. G's choice of a project to start the same as could go over C's list later, once you have several projects. Pick F instead if making a project has to stay as quick as it is now, and A if you want the smallest change.",
};
