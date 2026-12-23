import type { Review } from '@/lib/interfaces/Review';
import { IconTabsDemo } from './components/icon-tabs-demo/IconTabsDemo';
import { SegmentedTabsDemo } from './components/segmented-tabs-demo/SegmentedTabsDemo';
import { TitleTabsDemo } from './components/title-tabs-demo/TitleTabsDemo';
import { UnderlineTabsDemo } from './components/underline-tabs-demo/UnderlineTabsDemo';

// How the tabs of a chat's side panel look, now that it gets a Performance tab beside
// Artifacts.
export const review: Review = {
  title: 'The side panel’s tabs',
  intro:
    "The chat's side panel gets tabs: Artifacts, what Claude made, as the panel lists it now, and Performance, which is empty for now. The question is how the tabs look. Each option draws them in a small copy of a chat with the panel open, in the panel's top beside its button, with the open tab's line under them, such as \"3 commits · 1 pull request\". The app's planned layout gives the right sidebar more views later, Summary, Files, Browser and Reviews, so each demo can show those six tabs too, and the panel at its narrowest, 340 px, to see how each look holds up.",
  research: [
    {
      name: 'Figma',
      what: 'Its right sidebar has two tabs, Design and Prototype, as words across its top, and Shift+E switches between them.',
      url: 'https://help.figma.com/hc/en-us/articles/360039832014-Design-prototype-and-explore-layer-properties-in-the-right-sidebar',
    },
    {
      name: 'JetBrains IDEs',
      what: "A tool window's views show as tabs in its header, or grouped into a dropdown; the bars down the window's sides hold the tool windows as icons, with their names beside them if you turn that on.",
      url: 'https://www.jetbrains.com/help/idea/tool-windows.html',
    },
    {
      name: 'VS Code',
      what: 'The Activity Bar, whose icons pick what the side bar shows, can sit across the top of the side bar rather than down its edge.',
      url: 'https://code.visualstudio.com/docs/configure/custom-layout',
    },
    {
      name: 'Chrome DevTools',
      what: "The Elements panel's sidebar holds Styles, Computed, Event Listeners and more as tabs of words across its top.",
      url: 'https://developer.chrome.com/docs/devtools/accessibility/navigation',
    },
    {
      name: 'Nielsen Norman Group',
      what: "Tabs suit views you don't need side by side: labels of a word or two, in one row, and the open tab marked more than one way, such as by colour and a line.",
      url: 'https://www.nngroup.com/articles/tabs-used-right/',
    },
    {
      name: 'Carbon (IBM)',
      what: 'Inside a component, tabs are lines under words rather than contained boxes, and the small, 32px size is for side panels, dialogs and dense screens.',
      url: 'https://carbondesignsystem.com/components/tabs/usage/',
    },
    {
      name: 'Primer (GitHub)',
      what: 'A segmented control is for two to five choices that apply at once, not for moving between views, and in a narrow space it drops to icons or a menu; views get underlined tabs, which can carry counts.',
      url: 'https://primer.style/components/segmented-control/guidelines',
    },
    {
      name: 'Fluent 2 (Microsoft)',
      what: 'Tab lists work less well in small layouts; when room runs out, the tabs that don’t fit go into a menu.',
      url: 'https://fluent2.microsoft.design/components/web/react/core/tablist/usage',
    },
    {
      name: 'WAI-ARIA',
      what: 'The arrow keys move between tabs and Tab moves into the open one; a tab can open as it gets the focus when its content shows at once, as these do.',
      url: 'https://www.w3.org/WAI/ARIA/apg/patterns/tabs/',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'Segmented, as the app’s tabs are',
      summary:
        "The tabs in the grey track the Performance page and Add a host have, the open one white and raised, in place of the panel's title, with the open tab's line under them. Two share 248 px; six size to their names and scroll sideways once they don't fit.",
      Demo: SegmentedTabsDemo,
      pros: [
        "The app's own tabs, so the panel brings no new look, and they work as the Performance page's do.",
        'The open tab stands out most: white, raised and darker.',
        'Fits in the panel’s top as it is, level with its button.',
      ],
      cons: [
        'The heaviest: a grey bar across the top of a quiet panel.',
        "Primer keeps this look for choices that apply at once, not for moving between views.",
        'Six need about 540 px: at the panel’s starting 500 they scroll, and Reviews is cut off.',
      ],
      basis: 'The Performance page and the Add a host popup',
    },
    {
      letter: 'B',
      name: 'Underlined words',
      summary:
        "The tabs as words across the panel's top in place of its title, grey, the open one near-black with a 2px line under it, over a hairline across the panel; the open tab's line under the hairline. They scroll sideways once they don't fit.",
      Demo: UnderlineTabsDemo,
      pros: [
        'How panels usually draw tabs that move between views: Chrome DevTools, Carbon and Primer.',
        'Light: words and one line, so the tab’s content leads.',
        'The most room for names: six fit from about 480 px, so at the panel’s starting 500, and a count can follow a name later, as Primer’s do.',
      ],
      cons: [
        'A tab look the app has nowhere else, unless the Performance page and Add a host change to it.',
        'Adds a hairline across the top of the panel.',
        'At 340 px six scroll.',
      ],
      basis: "Chrome DevTools' sidebar, Carbon's line tabs and Primer's underline panels",
    },
    {
      letter: 'C',
      name: 'Titles as tabs',
      summary:
        "The panel's title stays, in its 15px semibold, with the other tabs' names beside it in grey and regular weight, and the open tab's line under them, as the title has its line now. Each name keeps its width as it turns bold, so nothing shifts.",
      Demo: TitleTabsDemo,
      pros: [
        "The least change: the panel's top reads as it does today, with Performance beside Artifacts.",
        'The open tab is marked two ways, colour and weight, with nothing added around the names.',
        'Large names, easy to hit.',
      ],
      cons: [
        'Reads as a heading as much as tabs: the grey names may not look like something to click.',
        'The widest names: six need about 530 px, and at 340 only three show.',
        'A row of 15px names gets busy past three.',
      ],
      basis: "Figma's right sidebar, Design and Prototype",
    },
    {
      letter: 'D',
      name: 'Icons beside the panel’s button',
      summary:
        "The panel keeps its title, naming the open tab, with its line under it; the tabs are quiet icon buttons beside the panel's own button, drawn as it is, the open one filled as the button is while the panel is open, each named in a tooltip. Six fit at any width.",
      Demo: IconTabsDemo,
      pros: [
        'Holds six tabs, or more, at 340 px, where only the title gets cut short.',
        'The title stays as it is now, naming the open tab.',
        "Keeps the panel's controls together in its corner, all drawn alike.",
      ],
      cons: [
        "Icons have to be learned: Performance's is a guess, and the names show only on hover.",
        'With two tabs, easy to miss that there are tabs at all.',
        'Small targets, 28 px, right beside the button that closes the panel.',
      ],
      basis: "VS Code's Activity Bar across the top of its side bar, and the icons of JetBrains' tool windows",
    },
  ],
  recommendation:
    "B. Tabs that move between views in a panel are usually underlined words, as in Chrome DevTools, Carbon and Primer, and here they're the lightest: the panel's content leads, the open tab is marked two ways, by colour and its line, and the planned six still fit at the panel's starting 500 px. It does give the app a second look for tabs. If you'd rather keep one, A is the app's own, at the cost of a heavier top and of scrolling at 500 px once there are six.",
  wide: true,
};
