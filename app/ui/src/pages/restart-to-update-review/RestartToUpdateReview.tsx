import type { Review } from '@/lib/interfaces/Review';
import { ButtonDemo } from './components/ButtonDemo';
import { CodeDemo } from './components/CodeDemo';
import { ScreenDemo } from './components/ScreenDemo';
import { SmallWindowDemo } from './components/SmallWindowDemo';

// A design review: what's on screen from Restart to update until the new version is open. Four
// options, each a demo that plays the update at real speed on the operating system you pick.
export const review: Review = {
  title: 'Restarting to update',
  wide: true,
  intro:
    "When you select Restart to update, Floqix's window stops responding, then closes, and nothing says what's going on until the new version opens. What should be on screen meanwhile? These are four ways to do it, each the same on every operating system. I took the update button to be Restart to update, as Update already shows how much it has downloaded. The demos play at real speed, with the times I measured on GitHub's runners as 1.11.0 updated to 1.12.0, so yours will differ. Over each demo, you can pick the operating system, and have the install fail. All four end with a banner that says the new version is installed, or that it couldn't be. Asking first while Claude works on your local machine stays as it is.",
  research: [
    {
      name: 'Floqix now',
      what: "On Windows, the window stops responding for 1 to 2 seconds as Floqix starts the installer, then closes, and the new version opens 10 to 20 seconds after the click. On macOS, that takes 7 to 16 seconds with Apple silicon, and took 40 to 50 on GitHub's Intel Macs, nearly all of it with no window. With the .deb, the window doesn't respond for 5 to 9 seconds, and with the AppImage, it's all over in 2. When an install fails, Floqix says that it couldn't download the version, or nothing at all.",
    },
    {
      name: 'Electron',
      what: "While an app's main process is busy, its whole window stops responding, and that's what happens here. But what the page draws goes on moving, as I saw on Windows and with the .deb. So A and B can show that Floqix is busy with the same code on every system.",
      url: 'https://www.electronjs.org/docs/latest/tutorial/performance',
    },
    {
      name: 'NN/g on waiting',
      what: "After about 1 second, a wait interrupts your train of thought. After about 10, you turn to something else, and want to know when it'll be over. So the options say that it's usually within 30 seconds.",
      url: 'https://www.nngroup.com/articles/response-times-3-important-limits/',
    },
    {
      name: 'NN/g on progress',
      what: "Anything over about 1 second needs a sign that it's under way, with words that say why you wait. A spinner does for up to 10 seconds. A longer wait should show how far it has got, which only the installer knows, and its own window has a bar for it.",
      url: 'https://www.nngroup.com/articles/progress-indicators/',
    },
    {
      name: 'Microsoft on hangs',
      what: 'After 5 seconds without a response, people try to close an app by force. The .deb holds the window up for that long, and so could a slower PC that scans the installer.',
      url: 'https://learn.microsoft.com/en-us/windows/win32/win7appqual/preventing-hangs-in-windows-applications',
    },
    {
      name: 'Microsoft on time left',
      what: "“Provide a time remaining estimate if you can do so accurately.” Floqix can't, as it depends on the disk and on what scans the installer, so none of the four counts down.",
      url: 'https://learn.microsoft.com/en-us/windows/win32/uxguide/progress-bars',
    },
    {
      name: 'WCAG 4.1.3',
      what: 'A screen reader should say that an app is busy, and what came of it, without the focus moving there. In all four, it can.',
      url: 'https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html',
    },
    {
      name: 'electron-builder',
      what: "The freeze with the .deb is a known problem of the library that installs Floqix's updates. It's fixed in the next major version, which is still an alpha.",
      url: 'https://github.com/electron-userland/electron-builder/issues/10092',
    },
    {
      name: 'Browsers',
      what: "What people know of restarting to update, they know from a browser. It's back almost at once, as the slow part was done before the restart. So when an app takes longer and nothing is on screen, they think it broke, or open it again too early.",
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'Say it on the button',
      summary: 'The banner says how long restarting takes before you select it. Then the button says Restarting…, with a spinner that turns until the window closes.',
      Demo: ButtonDemo,
      pros: [
        "It's the smallest change, and looks like the other busy buttons in Floqix.",
        'You know how long it takes before you decide to restart.',
        'The update takes no longer than it does now.',
      ],
      cons: [
        'On macOS and with the AppImage, the window closes in under half a second, so you hardly see it.',
        'Once the window closes, nothing is on screen: for about 8 seconds on macOS, and on Windows for about 14, unless the installer shows its own window.',
        "What's new and Settings have the button too, so each has to say how long it takes.",
      ],
      basis: "the buttons that say what they're busy with, such as Syncing…, and NN/g on waiting",
    },
    {
      letter: 'B',
      name: 'A screen over the whole window',
      summary:
        "Once you select the button, the whole window says that the new version is being installed, and that Floqix opens again by itself. It's there for at least 2 seconds, so you can read it before the window closes.",
      Demo: ScreenDemo,
      pros: [
        "You can't miss it, and it's the same wherever you select the button: in the banner, in What's new, or in Settings.",
        'You know before the window closes that Floqix comes back by itself, and about when.',
        'With the .deb, where the window freezes for longest, it covers nearly all of the wait.',
      ],
      cons: [
        'Once the window closes, the gap is the same as in A.',
        'Every update takes 2 seconds longer.',
        "With the .deb, GNOME may still say that Floqix isn't responding, until the library's next major version is out.",
      ],
      basis: 'the page Floqix shows when it has crashed as a whole, and Electron',
    },
    {
      letter: 'C',
      name: 'A small window that stays',
      summary: 'A copy of Floqix shows a small window, from before Floqix closes until the new version is open. If nothing opens, it says so, and can open Floqix.',
      Demo: SmallWindowDemo,
      pros: [
        'Something is on screen for the whole wait, on every system. None of the others does that.',
        'It can say that an install failed even when nothing opens Floqix again.',
        "It held in real updates on Windows, on macOS and with the .deb: the small window stayed on screen, and the new version opened in front of it. I haven't tried it with the AppImage.",
      ],
      cons: [
        "It has the most that can go wrong. Floqix has to copy itself, about 300 MB, to where the installer doesn't touch it, start the copy, notice when the new version is open, and delete the copy. Where security software stops the copy, you get what A has.",
        'On Windows and macOS, the window takes about 3 seconds to show, even with the copy made beforehand, and the update that much longer.',
        "It can't show how far the install has got, though on Windows the wait is over 10 seconds.",
      ],
      basis: 'NN/g on waiting',
    },
    {
      letter: 'D',
      name: "Replace only Floqix's own code",
      summary:
        "Most of Floqix is Electron, which few versions change. Its own code is about 6 MB of a download of over 100. So Floqix would download only that, and put it in place while you work, which leaves the restart nothing to install.",
      Demo: CodeDemo,
      pros: [
        "There's hardly a wait left: 1 or 2 seconds on every system.",
        'It would have done for 11 of the last 12 versions. The other one had a new Electron.',
        'With the .deb, such an update no longer asks for your password.',
      ],
      cons: [
        "It's by far the most work: an updater of Floqix's own, which has to check who the new code is from, and go back to the old code when the new doesn't start.",
        'A version with a new Electron still takes the installer, so it needs A, B, or C too. The demo has B.',
        "Windows and macOS check who signed the app you've installed, but not the code it loads from elsewhere, so that check would be up to Floqix alone.",
      ],
      basis: 'what changed in the last 12 versions',
    },
  ],
  recommendation:
    "B, with the installer's own window on Windows. It's a small change, and the same code on every system. The window no longer looks stuck, and before it closes, you know that Floqix comes back by itself. On Windows, the installer's window then shows for most of the rest, which takes one argument that the other systems ignore. That leaves about 8 seconds on macOS with nothing on screen, and more on an Intel Mac, which B has told you to expect. If that's still too long, C can be added to B later. D is what would end the wait. It's a project of its own, so I'd decide on it separately.",
};
