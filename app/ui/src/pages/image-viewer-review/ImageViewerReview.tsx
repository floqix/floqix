import type { Review } from '@/lib/interfaces/Review';
import { DialogDemo } from './components/DialogDemo';
import { SidePanelDemo } from './components/SidePanelDemo';
import { ViewerDemo } from './components/ViewerDemo';

// A design review: where an image in a chat opens when you click it, and how closely you can look at
// it. Three options, each a demo on the same chat.
export const review: Review = {
  title: 'Opening an image in a chat',
  wide: true,
  intro:
    "You click an image in a chat, such as a screenshot you sent, or the before and after in Claude's reply. Where does it open, and how closely can you look at it? These are three ways, each in the same chat, with screenshots of a site I made up. In all three, every image opens unless it's a link: those in the message you're writing, those you've sent, and those in a reply. The pointer turns into a magnifying glass over an image, Tab and Enter work too, and Escape closes it without stopping Claude. I took it that a task's images should open the same way. A is already built, on a branch that isn't merged, as I'd finished it before you asked to see the options first. The demos leave out the sidebar, which A and B would cover too.",
  research: [
    {
      name: 'Floqix now',
      what: "An image in a chat doesn't open. A task's does, in a dialog 560px wide. Every dialog has an ✕, and closes with Escape or a click outside it. Previews and changes open beside the chat, in the side panel.",
    },
    {
      name: 'Claude Code on the web',
      what: "People report that an image opens as large as fits, with no way to zoom in. One person's tall figure showed at 26%, too small to read: “Fit-to-viewport is a reasonable initial view, but it shouldn't be the ceiling.”",
      url: 'https://github.com/anthropics/claude-code/issues/90213',
    },
    {
      name: 'The same, on a laptop',
      what: "Someone else can't read their screenshots there either. They ask for zoom with the wheel or a pinch, dragging, and a button for the image's actual size.",
      url: 'https://github.com/anthropics/claude-code/issues/106924',
    },
    {
      name: "Claude Code's desktop app",
      what: 'Someone had to compare two versions of an image at their actual size, and a click showed them “only slightly larger”. They opened every image in another program instead.',
      url: 'https://github.com/anthropics/claude-code/issues/84503',
    },
    {
      name: 'Claude Code in a terminal',
      what: 'Someone who had zoomed in on an image pressed Escape to leave it, and that stopped Claude. So here, Escape only closes the image.',
      url: 'https://github.com/anthropics/claude-code/issues/119877',
    },
    {
      name: 'VS Code',
      what: "An image you click in its chat opens over the window. A click there zooms in, and so does the wheel with Ctrl held, or Alt on a Mac. The arrow keys go to the chat's other images.",
      url: 'https://github.com/microsoft/vscode/blob/cf40ed424c152aefc68ebcbe8db2a853ec452584/src/vs/workbench/contrib/imageCarousel/AGENTS.md',
    },
    {
      name: 'T3 Code',
      what: 'This app for coding agents opens an image over the window too, as large as fits. A click zooms in, and the next click back out. The wheel scrolls, and zooms with Ctrl held.',
      url: 'https://github.com/pingdotgg/t3code/blob/eaba97030405501b965684c0ce78d2994c0181e4/apps/web/src/components/chat/ZoomableImage.tsx#L211',
    },
    {
      name: 'Orca',
      what: 'Another app for coding agents. An image in its chat opens the same way, and a click takes it to its actual size.',
      url: 'https://github.com/stablyai/orca/blob/7b8aa898204a90ccbd184c561b2050d13a9887c8/src/renderer/src/components/editor/viewer-viewport/use-pan-zoom-viewport.ts#L50',
    },
    {
      name: 'Paseo',
      what: 'In this app for coding agents, an image opens over the window too, but the wheel zooms by itself, and you move the image by dragging it.',
      url: 'https://github.com/getpaseo/paseo/blob/6d28b781f22ab5cf5e819f750a71862ac337fe47/packages/app/src/components/zoomable-viewport/image.tsx#L43',
    },
    {
      name: 'Browsers',
      what: 'An image opened by itself fits the window. A click takes it to its actual size at that point, the wheel scrolls it, and the next click takes it back. B and C do the same.',
    },
    {
      name: 'NN/g on dialogs',
      what: "A dialog that blocks the page “can cover important content and remove context”. One that doesn't lets you go on with what you were doing. That's the choice between C and the other two.",
      url: 'https://www.nngroup.com/articles/modal-nonmodal-dialog/',
    },
    {
      name: 'Microsoft on flyouts',
      what: 'For a click on a thumbnail, it suggests a flyout “to display a large version of the image”. Unlike a dialog there, a flyout closes with a click outside it, as A and B do.',
      url: 'https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/dialogs-and-flyouts/',
    },
    {
      name: 'Baymard on zoom',
      what: "In tests of online shops, people often had to zoom in further than the large view of a photo let them. Those were shoppers, so for screenshots it's only a hint.",
      url: 'https://baymard.com/research-articles/ensure-sufficient-image-resolution-and-zoom',
    },
    {
      name: 'WCAG 2.5.7',
      what: 'What you can do by dragging needs a way without it, and 2.5.1 asks the same of a pinch. So B and C also have − and +, and scroll with the wheel, the scrollbars, and the arrow keys.',
      url: 'https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'A dialog, as large as fits',
      summary:
        "The image opens under its name in a dialog like Floqix's others, as large as fits the window, but never over its actual size. A very tall one is as wide as fits instead, and scrolls.",
      Demo: DialogDemo,
      pros: [
        "It's the smallest change, and it's already built.",
        "It looks and closes like Floqix's other dialogs, so there's nothing to learn.",
        "It's enough for a screenshot of your own screen in a maximized window: on a 1,920 × 1,080 screen, that shows at about 85%.",
      ],
      cons: [
        "You can't get any closer. In a 1,280 × 800 window, a 2,560 × 1,440 screenshot shows at 47%, which leaves its small text hard to read.",
        "An image that's already at its actual size in a reply opens no larger.",
        'It covers the chat, and you have to close it to open another image.',
      ],
      basis: 'Floqix now, and Microsoft on flyouts',
    },
    {
      letter: 'B',
      name: 'A viewer over the whole window, with zoom',
      summary:
        'The image opens over the dimmed window, as large as fits. A click takes it to its actual size at that point, and the next click back. A bar at the bottom zooms, and goes to the other images in the chat.',
      Demo: ViewerDemo,
      pros: [
        'One click takes you close enough to read a screenshot, and you can zoom in to 800%.',
        'Zoomed in, an image can fill the whole window, so you see the most of it at once.',
        'Going from before to after keeps the zoom and the place, so you can see what changed.',
        "You can go through all of the chat's images without closing it.",
      ],
      cons: [
        'It covers the chat, so you have to close it to read or type.',
        'It has more buttons than a quick look needs.',
        "It's more to build than A.",
      ],
      basis: 'the reports on Claude Code, how the other apps do it, browsers, and WCAG 2.5.7',
    },
    {
      letter: 'C',
      name: 'Beside the chat, with zoom',
      summary:
        'The image opens in a tab of the side panel, with the same zoom and bar as in B, and the chat stays beside it. In a narrow window, the side panel covers the chat, as it does now.',
      Demo: SidePanelDemo,
      pros: [
        "You can read the chat and type while you look, such as to say what's wrong in a screenshot.",
        'Previews and changes already open there.',
        'It zooms and goes from image to image as B does.',
      ],
      cons: [
        'The image gets the least room. In a 1,280 × 800 window, a 2,560 × 1,440 screenshot opens at 21%, where A and B open it at 47%.',
        'The chat narrows to 440px, even for a quick look.',
        "A task's page has no side panel, so a task's images would need A or B too.",
      ],
      basis: 'NN/g on dialogs, and how previews open in Floqix',
    },
  ],
  recommendation:
    "B. I'd expect most images in a chat to be screenshots, and you open one to read something small in it. A can't take you close enough to a large one, which is what people say is missing in Claude Code. For a quick look, B is as quick as A: a click opens the image, and Escape closes it. It's also how VS Code, T3 Code, Orca, and Paseo open one. Pick C if you'd rather write about an image while you look at it, and don't mind it opening smaller. A is ready, so it could also go in first, and B take its place later. In B and C, the wheel scrolls, and zooms with Ctrl held, as does a pinch. Two of the reports want the wheel to zoom by itself, as it does in Paseo, but a very tall screenshot has to scroll, so I'd keep it this way. I left out enlarging an image where it is, as one in a reply can already be as wide as the chat, and opening it in your system's image viewer, which takes you out of Floqix.",
};
