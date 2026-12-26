import type { Review } from '@/lib/interfaces/Review';
import { OwnPanelDemo } from './components/OwnPanelDemo';
import { PanelTabDemo } from './components/PanelTabDemo';
import { PanelViewDemo } from './components/PanelViewDemo';
import { SideBySideDemo } from './components/SideBySideDemo';

// Where the diff opens, now that the side panel may already show something there.
export const review: Review = {
  title: 'How the diff you open fits with the side panel',
  wide: true,
  intro:
    "You picked the diff that opens beside the chat when you click Open diff in the permission prompt. The side panel opens there too, often with a preview you're working from. So what happens to it when a diff opens, and how do you get back to it? A is the one-off panel you asked about, B and C put the diff in the side panel, and D shows the two side by side. In all four, only your click opens the diff, and a new artifact doesn't take its place while Claude waits for your answer. The diff is 760px wide, enough for about 100 characters to a line, or as wide as leaves the chat 440px. In the app's default window there's no room for both, so the diff covers the chat, with the question under it, until you answer or press Escape, which there only closes it. The demos leave out the sidebar and are drawn smaller to fit. Pick what the side panel shows, and how wide the window is, over any of them, and all four follow.",
  research: [
    {
      name: 'This app',
      what: 'A commit or a preview opens over the list in the side panel, with a back arrow, and each keeps a width of its own. B works the same way. The right sidebar planned for the app has a view for each thing, “Summary, Files, Browser, Reviews”, which is where C fits.',
    },
    {
      name: "Claude Code's desktop app",
      what: 'The diff is one of the “panes you can arrange in any layout”, with the chat, a browser and a terminal, so you choose what sits next to what, as in D. You can open some, such as the plan, only once there is something to show in them, like the tab in C.',
      url: 'https://code.claude.com/docs/en/desktop#arrange-your-workspace',
    },
    {
      name: 'Codex',
      what: 'Its app has a command to “Open review tab” beside one to “Open browser tab”, so the diff and a page are tabs, as in C.',
      url: 'https://learn.chatgpt.com/docs/reference/commands',
    },
    {
      name: "VS Code's Agents window",
      what: 'Has Files, Changes, Search and Browser in one side bar, as in C. Changes lists the files, and you choose whether a diff opens “beside chat or in a modal window”.',
      url: 'https://code.visualstudio.com/docs/agents/run/agents-window',
    },
    {
      name: 'GitHub',
      what: "Now has a pull request's comments, merge status and more in panels beside its diff, so “You can stay in flow without switching tabs or losing your place.” That's the case for D.",
      url: 'https://github.blog/changelog/2026-03-19-view-code-and-comments-side-by-side-in-pull-request-files-changed-page/',
    },
    {
      name: 'Chrome',
      what: 'A side panel opened for a single tab “will override any currently-active side panel” there, and one that was open “will automatically show again” when you come back to where it was. A does both, for a single change.',
      url: 'https://developer.chrome.com/docs/extensions/reference/api/sidePanel',
    },
    {
      name: 'A Cursor user',
      what: 'Complained that its tab of changes “keeps reopening automatically with each agent operation.” So no option here opens the diff by itself.',
      url: 'https://forum.cursor.com/t/cannot-close-agent-changes-tab-in-agent-window/134259',
    },
    {
      name: 'NN/g, on tabs',
      what: "Tabs don't suit what you compare, as people “must repeatedly switch between tabs to compare or reference information”. That's the risk in C, if you check a diff against a preview. And “The fewer tabs, the better.”",
      url: 'https://www.nngroup.com/articles/tabs-used-right/',
    },
    {
      name: 'Guidelines for multiple views',
      what: "“Use multiple views minimally”, says a paper from 2000, but it's easy “to forget to account for the time saved by side-by-side views if the user's goal is to compare views”. So D is worth its room when you compare, and not otherwise.",
      url: 'https://courses.ischool.berkeley.edu/i247/f05/readings/Baldonado_MultipleViews_AVI00.pdf',
    },
    {
      name: 'Android',
      what: 'Shows two panes side by side in a large window, and one at a time in a small one. All four do that with the chat and the diff, and D with the side panel too.',
      url: 'https://developer.android.com/develop/adaptive-apps/guides/build-a-supporting-pane-layout',
    },
    {
      name: 'Atlassian',
      what: 'When a drawer closes, “set focus back to the component that triggered it.” In all four, closing the diff puts the focus back on Open diff.',
      url: 'https://atlassian.design/components/drawer/usage',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'A panel of its own, for one change',
      summary:
        "The diff slides in where the side panel was, with an ✕ instead of the side panel's tabs and button. Once you answer or close it, the side panel is back as it was, open or closed.",
      Demo: OwnPanelDemo,
      pros: [
        'The side panel itself stays as it is, with no new tab or view in it.',
        "It closes by itself as you answer, so there's nothing to tidy up.",
        'Beside the chat, Escape still denies.',
      ],
      cons: [
        'Every change takes its own click on Open diff, as the panel closes with each answer.',
        "While it's open, the side panel's tabs and button are gone, so to look at a preview you close the diff, then open it again.",
        'Two panels share one place and work differently, one with tabs and one with an ✕.',
      ],
      basis: "Chrome's side panel for a single tab",
    },
    {
      letter: 'B',
      name: 'In the side panel, over what it shows',
      summary:
        'The diff opens as a commit or a preview does, over the list, with a back arrow. When you go back or answer, the side panel is as it was, and closed if it was closed.',
      Demo: PanelViewDemo,
      pros: [
        'You know it already, as commits and previews open and close the same way.',
        'The tabs stay in the corner, so a preview is one click away.',
        'The least to build.',
      ],
      cons: [
        'Every change takes its own click on Open diff, as your answer closes it.',
        'Escape gets two meanings: in the diff it goes back, and pressed again, it denies.',
        "The diff belongs to none of the tabs, so while it's open, none of them is marked as the open one.",
      ],
      basis: 'how this app opens a commit or a preview',
    },
    {
      letter: 'C',
      name: 'A tab in the side panel',
      summary:
        'The side panel gets a third tab, Changes, once Claude first asks to change a file, and Open diff takes you to it. It stays open after you answer, says whether you allowed the change or denied it, and goes on to the next change by itself.',
      Demo: PanelTabDemo,
      pros: [
        'One click for all the changes in a turn: with the tab open, each one shows there as Claude asks.',
        'The other tabs stay as you left them, so a preview is a click away, and so is the way back to the diff.',
        'You can still read a change once you have answered.',
        'Beside the chat, Escape still denies.',
        'It has room to grow: the tab could later list every change in the session, like the Reviews view planned for the app.',
      ],
      cons: [
        'A third icon in the corner to learn, as the tabs there have no names.',
        'It shows one thing at a time, so to compare the diff with a preview, you switch between the tabs.',
        'If the side panel was closed, it stays open after your last answer, until you close it.',
        'More to build than A or B.',
      ],
      basis: "Codex, and the views planned for this app's right sidebar",
    },
    {
      letter: 'D',
      name: 'Side by side with the side panel',
      summary:
        "The diff gets a column between the chat and the side panel, so a preview stays in view next to it. It goes on to the next change by itself, and closes when Claude's turn ends. Without room for three columns, it takes the side panel's place, as in A.",
      Demo: SideBySideDemo,
      pros: [
        'The only one that shows a mockup and the code for it at the same time.',
        'One click for all the changes in a turn, as in C, where the three columns fit.',
        'In a window of 1,920px, the diff and a preview get 616px each, enough for 80 characters to a line.',
      ],
      cons: [
        "In a window of 1,536px, they get 424px each: the mockup falls back to its phone layout, and 10 of the first change's 41 lines wrap, against 2 in the other options.",
        "In a window narrower than 1,488px, it's the same as A.",
        "The chat is at its narrowest, 440px, for as long as they're both open.",
        'The most to build.',
      ],
      basis: "the panes in Claude Code's desktop app, and GitHub's panels beside a diff",
    },
  ],
  recommendation:
    "C. When Claude asks about one file after another, it takes one click, where A and B take one for every file. The diff gets all the room beside the chat, a preview is a click away, and what you allowed stays there to read. It's also where the app is headed, with a view for each thing in one panel. If you often check a change against a mockup, take D, the only one that shows both, though it needs a wide window to be worth it. B is the least to build, and could become C later, by giving the diff a tab.",
};
