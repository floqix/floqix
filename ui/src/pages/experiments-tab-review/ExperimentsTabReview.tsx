import type { Review } from '@/lib/interfaces/Review';
import { CardsDemo } from './components/cards-demo/CardsDemo';
import { HiddenTabDemo } from './components/hidden-tab-demo/HiddenTabDemo';
import { ListDemo } from './components/ListDemo';
import { MainSwitchDemo } from './components/MainSwitchDemo';

// How Settings offers features that aren't finished yet, each off until you turn it on.
export const review: Review = {
  title: 'An Experiments tab in Settings',
  intro:
    "Settings gets a tab for features that aren't finished yet, each one off, and out of sight in the app, until you turn it on. Each option draws the tab another way, in a small copy of the window opened on Settings. The three experiments are only examples, from what the README lists as not built yet: turn on Board, and a Board row comes into the sidebar, as a feature you turn on would. All four call the tab Experiments, which could as well be Labs, as Firefox has it, or Beta features, as Docker Desktop has it. Nothing here is saved, and no switch changes the app.",
  research: [
    {
      name: 'Firefox',
      what: 'Firefox Labs, a section of its Settings, in the menu down its left with the others, where you turn experimental features on and off.',
      url: 'https://support.mozilla.org/kb/firefox-labs-explore-experimental-features-firefox',
    },
    {
      name: 'Docker Desktop',
      what: 'A Beta features tab in its Settings. It warns that they may change between releases without warning, and mustn\'t be used in production.',
      url: 'https://docs.docker.com/desktop/settings-and-maintenance/settings/',
    },
    {
      name: 'Codex CLI',
      what: '/experimental turns optional features that aren\'t finished on and off from inside the CLI, such as subagents.',
      url: 'https://developers.openai.com/codex/cli/slash-commands',
    },
    {
      name: 'GitHub',
      what: 'Feature preview, in the menu under your picture: the features listed down the left, each with a short description, Enable or Disable, and a link to give feedback.',
      url: 'https://docs.github.com/en/get-started/using-github/exploring-early-access-releases-with-feature-preview',
    },
    {
      name: 'VS Code',
      what: 'No page of its own: an unfinished setting stays with the rest, labelled Experimental or Preview, and @tag:experimental in the search lists them. Preview features are usually off until you turn them on.',
      url: 'https://code.visualstudio.com/docs/configure/settings',
    },
    {
      name: 'Android',
      what: 'Developer options show only once you tap the build number seven times, which ends with "You are now a developer!". Their page has a switch at its top that turns all of them on or off.',
      url: 'https://developer.android.com/studio/debug/dev-options',
    },
    {
      name: 'Chrome',
      what: 'chrome://flags: a search, and a menu on each flag to set it from Default to Enabled, which takes effect once Chrome relaunches. Reset all puts every flag back, and Google warns that flags can change, break or go away without notice.',
      url: 'https://support.google.com/chrome/answer/16552482',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'A card of switches',
      summary:
        'An Experiments tab under Updates, drawn as the Updates tab is: a card with a row for each experiment, what it does in a line, and a switch that turns it on at once. A line under the card says to turn one off and report it when it gives you trouble.',
      Demo: ListDemo,
      pros: [
        'Drawn as the Updates tab is, so the new tab reads as part of the same page.',
        'One click tries an experiment, and the list stays quick to read.',
        'Each experiment is a row, a name, a line and its switch, so adding and removing them is cheap.',
      ],
      cons: [
        'A line each says little: no picture, and nothing says how near done an experiment is.',
        "Once on, nothing in the app marks a feature as an experiment, so you have to remember which ones you turned on.",
      ],
      basis: "Firefox Labs and Docker Desktop's Beta features, each a section of Settings, and Codex's /experimental",
    },
    {
      letter: 'B',
      name: 'A card for each experiment',
      summary:
        "Each experiment on a card of its own: a picture of what it adds, how far along it is in a badge, what it does and what isn't done yet, Send feedback, which opens an issue about it, and its switch. What a switch brings into the app carries an Experiment tag, as the Board row in the sidebar does.",
      Demo: CardsDemo,
      pros: [
        "You see what you'd get, and what's still missing, before you turn it on.",
        'Feedback comes in already about one experiment, from its own link.',
        "The Experiment tag says in the app which features aren't finished, so a problem with one isn't taken for a bug in the rest.",
      ],
      cons: [
        'The most to keep up: each experiment needs a picture and notes, which go out of date as it changes.',
        'The most room: three experiments already fill the window.',
        'The tag has to be added everywhere an experiment shows.',
      ],
      basis: "GitHub's Feature preview, with a description and a feedback link for each, and VS Code's Experimental label",
    },
    {
      letter: 'C',
      name: 'One switch first, then a switch each',
      summary:
        "The tab's card starts with Try experiments. Until it's on, the experiments' switches under it take no clicks and every experiment is off. Turning it off again turns them all off at once, and keeps which you had on for when it's back on.",
      Demo: MainSwitchDemo,
      pros: [
        'One switch turns everything unfinished off at once when something goes wrong, without losing which ones you had on.',
        'Nothing unfinished comes on by a stray click: you agree to try experiments first, with what that means in front of you.',
      ],
      cons: [
        'Two clicks to try anything.',
        "Two kinds of switch: with Try experiments off, Board's switch can show on while Board stays off.",
      ],
      basis: "Android's Developer options, whose switch at the top turns all of them on or off, and Chrome's flags, whose Reset all puts every flag back",
    },
    {
      letter: 'D',
      name: 'Hidden until you ask for it',
      summary:
        'Settings has no Experiments tab until you click the version in the Updates tab seven times, which counts down from the third click. Then the tab comes in under Updates, with the card from A, and Hide experiments at its foot to take it away again. Starting Floqix with a flag could do the same.',
      Demo: HiddenTabDemo,
      pros: [
        "People who want a steady app never see what isn't finished, and Settings stays as it is for them.",
        'Testers you tell can reach it in a few seconds.',
      ],
      cons: [
        "Few find it: you'd have to tell each tester how, so fewer people try experiments and report their problems.",
        'A secret click is unlike anything else in the app, and easy to forget.',
      ],
      basis: 'Android, whose Developer options show only after seven taps on the build number',
    },
  ],
  recommendation:
    "A. It's drawn as the Updates tab is, one click tries an experiment, and adding one is a row. The README and the app already tell everyone Floqix is in early development, so experiments needn't hide as in D, and with a few at a time, C's first switch is a second click for little. If you'd like the app to show which features are experiments, B's Experiment tag can go with A on its own, without the pictures.",
  wide: true,
};
