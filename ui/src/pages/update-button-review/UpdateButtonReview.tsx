import type { Review } from '@/lib/interfaces/Review';
import { BannerDemo } from './components/BannerDemo';
import { SidebarRowDemo } from './components/SidebarRowDemo';
import { TitlebarPillDemo } from './components/TitlebarPillDemo';
import { VersionLabelDemo } from './components/VersionLabelDemo';

// Where the app offers a newer version, and how it takes you through updating to it.
export const review: Review = {
  title: 'Where the update button goes',
  intro:
    "Floqix will look for a newer release on GitHub as it starts and every few hours after, and offer it with a button. Each option puts that button somewhere else and takes you through the same steps: 1.2.0 found while 1.1.0 runs, what's new, the download, and the restart that installs it. Nothing is checked or downloaded here: each step only waits, and Start over brings 1.2.0 back. Until installing is built, Update would open the release's page on GitHub to download the installer there.",
  research: [
    {
      name: 'VS Code',
      what: "An Update button at the right of its title bar, before the account and settings buttons, only while there's an update. It takes the main button colour when there's something to click, and is plain text over a thin progress line while it downloads. On Windows it downloads by itself, so the click usually restarts. It checks 30 seconds after starting, then hourly.",
      url: 'https://github.com/microsoft/vscode/blob/main/src/vs/workbench/contrib/update/browser/updateTitleBarEntry.ts',
    },
    {
      name: 'Zed',
      what: "A small outlined button at the right of its title bar, only while there's something to say: Downloading Zed Update… with a progress ring, then Restart to Update, or Failed to Update. Its ✕ hides it and leaves a dot on the account menu. After the restart, Updated to Zed … offers the release notes.",
      url: 'https://github.com/zed-industries/zed/blob/main/crates/ui/src/components/collab/update_button.rs',
    },
    {
      name: 'Chromium',
      what: 'No button of its own: the menu button at the right of the toolbar grows a labelled, filled chip while an update waits for a relaunch.',
      url: 'https://github.com/chromium/chromium/blob/main/chrome/browser/ui/views/toolbar/browser_app_menu_button.cc',
    },
    {
      name: 'AFFiNE',
      what: "A card pinned at the foot of its sidebar, under the list, only while there's an update: Update available with the version, Restart to install update as you point at it, a progress bar while it downloads, and Discover what's new! once it's updated. Checking by hand is in Settings, About.",
      url: 'https://github.com/toeverything/AFFiNE/blob/canary/packages/frontend/core/src/modules/app-sidebar/views/app-updater-button/index.tsx',
    },
    {
      name: 'Signal Desktop',
      what: "A card at the top of its chat list, only while there's an update: Update Available, then Downloading Update... over a thin bar, then Click to restart Signal. Its ✕ hides it for a day, and the Settings tab gets a dot.",
      url: 'https://github.com/signalapp/Signal-Desktop/blob/main/ts/components/DialogUpdate.dom.tsx',
    },
    {
      name: 'GitHub Desktop',
      what: "Downloads by itself, then shows a banner across the window under its toolbar: An updated version of GitHub Desktop is available and will be installed at the next launch. See what's new or restart GitHub Desktop. Checking by hand, with when it last checked, is in About.",
      url: 'https://github.com/desktop/desktop/blob/development/app/src/ui/banners/update-available.tsx',
    },
    {
      name: 'Sparkle',
      what: "The Mac apps' update framework. Its standard popup has Install Update, Remind Me Later and Skip This Version over the release notes. Its guide to gentle reminders asks apps to keep reminders inside the app, and its example puts an Update Available button in the title bar.",
      url: 'https://sparkle-project.org/documentation/gentle-reminders/',
    },
    {
      name: 'electron-updater',
      what: "The updater that comes with electron-builder, which makes Floqix's installers. By default it downloads by itself and installs when the app quits. It can replace Floqix's Windows install and AppImage in place, and its .deb only by asking for a password. It can't replace the Mac app, which macOS lets update only when it's signed with an Apple Developer ID.",
      url: 'https://github.com/electron-userland/electron-builder/blob/master/website/docs/features/auto-update.md',
    },
  ],
  options: [
    {
      letter: 'A',
      name: "A row at the sidebar's foot",
      summary:
        "A row over Skills, only while there's an update: Update available with the version, then the download's progress in the same row, then Restart to update.",
      Demo: SidebarRowDemo,
      pros: [
        'Every system has the sidebar, so the row is the same everywhere: no difference between systems.',
        "It sits with the rows about the app rather than a session, and is drawn like them, so it fits in.",
        'Room for words and a progress line, so each step explains itself.',
        "Nothing shows while you're up to date.",
      ],
      cons: [
        "Quieter than a pill or a banner: with a long list of sessions, your eyes are seldom at the sidebar's foot.",
        "Pushes Skills and Performance down a row while it's there.",
      ],
      basis: 'AFFiNE, whose card sits at the foot of its sidebar, and Signal Desktop, whose card tops its list',
    },
    {
      letter: 'B',
      name: 'A pill in the title bar',
      summary:
        "A blue Update pill before the window's buttons, only while there's an update. It turns white with the download's progress, then blue again with Restart to update.",
      Demo: TitlebarPillDemo,
      pros: [
        "Where VS Code, Zed and Chromium put theirs, so it's where people look.",
        'Always in view, whatever the sidebar and the chat show, in space the title bar leaves empty.',
        "The blue shows only when there's something to click.",
      ],
      cons: [
        "Floqix draws its own title bar only on Windows. On macOS and Linux the pill needs another place, such as the chat panel's corner (try the switch): a difference between systems, which the app avoids.",
        'The loudest of the four, for something that can wait.',
        "Little room for words, so what's new needs the popup.",
      ],
      basis: "VS Code, Zed, Chromium, and Sparkle's example",
    },
    {
      letter: 'C',
      name: 'A banner over the chat',
      summary:
        "A card at the top of the chat with What's new and Update, then the download's progress, then Restart now. Its ✕ hides it until the app next starts.",
      Demo: BannerDemo,
      pros: [
        "Hard to miss, and says the most at once: the version, what's new and what to do.",
        'Its own buttons update, without a popup.',
      ],
      cons: [
        'It sits over every chat until you act on it, in the middle of your work.',
        'Once closed, nothing says an update waits until the app next starts.',
        "The chat has nothing like it, so it's a new kind of part to build and keep in step.",
      ],
      basis: 'GitHub Desktop, whose banner runs across its window',
    },
    {
      letter: 'D',
      name: 'The version, which turns into the button',
      summary:
        "The app's version, always at the very foot of the sidebar in light grey. While there's an update it reads Update to 1.2.0 in blue; otherwise a click checks for one.",
      Demo: VersionLabelDemo,
      pros: [
        'Shows which version you run, handy for bug reports, and gives checking by hand a place, which the app has nowhere else.',
        'The quietest: one line of small text, the same on every system.',
      ],
      cons: [
        'Small and last: the easiest of the four to miss.',
        "It takes a line even when there's nothing to do.",
        'None of the apps above keeps its version on screen: they put it, and checking by hand, in About or Settings.',
      ],
      basis: "GitHub Desktop's About and AFFiNE's Settings, which show the version and check by hand",
    },
  ],
  recommendation:
    "A. It appears only when there's an update, in the same place on every system, among the rows about the app, and its words and progress line explain each step, as AFFiNE's card does. B is the most common place in editors and browsers, but Floqix draws its own title bar only on Windows, so B would need a second place on macOS and Linux. C sits over every chat for something that can wait, and D is easy to miss, though its version line and check by hand could still be added under A later.",
  wide: true,
};
