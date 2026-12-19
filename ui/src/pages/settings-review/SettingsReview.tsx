import type { Review } from '@/lib/interfaces/Review';
import { SettingsDemo } from './components/SettingsDemo';

// How Settings opens, with its Updates tab, where an update stays after you close its
// banner.
export const review: Review = {
  title: 'Settings, with an Updates tab',
  intro:
    "The update banner's ✕ hides that version for good, so Settings' Updates tab is where you find the update again: the version you run, whether a newer one waits, with Update and what changed, and Check now. Each option opens Settings from a new row under Performance at the sidebar's foot; they differ in where Settings opens and where its tabs go, and the Updates tab is the same in each. Nothing is checked or downloaded here: each step only waits, the switch over each demo pretends a newer version waits or the app is up to date, and Start over brings the banner back.",
  research: [
    {
      name: 'Signal Desktop',
      what: 'Settings is a tab in the bar down the left of its window, and opens in the window with its sections listed down the left: Account, General, Appearance, Chats, Calls, Notifications, Privacy, Data usage and more. General has an Updates heading, with Automatically download updates.',
      url: 'https://github.com/signalapp/Signal-Desktop/blob/main/ts/components/Preferences.dom.tsx',
    },
    {
      name: 'Podman Desktop',
      what: 'A Settings item in the bar down the left of its window opens a settings page in the window, with a list of its sections down the left.',
      url: 'https://github.com/podman-desktop/podman-desktop/blob/main/packages/renderer/src/PreferencesNavigation.svelte',
    },
    {
      name: 'VS Code',
      what: 'Settings opens as a tab in the editor, with its table of contents down the left. The gear at the foot of the bar on its left opens a menu with Settings and Check for Updates…',
      url: 'https://github.com/microsoft/vscode/blob/main/src/vs/workbench/contrib/preferences/browser/settingsEditor2.ts',
    },
    {
      name: 'Firefox',
      what: "Settings is a page with its sections down the left. General has a Firefox Updates part: the version with a What's new link, Show update history, and whether updates install by themselves.",
      url: 'https://github.com/mozilla-firefox/firefox/blob/main/browser/locales/en-US/browser/preferences/preferences.ftl',
    },
    {
      name: 'Element',
      what: 'Settings is a popup with its tabs down the left, from Account to Help & About. Help & About has Check for update, which then says Checking for an update…, No update available., or New version available. Update now.',
      url: 'https://github.com/element-hq/element-web/blob/develop/apps/web/src/components/views/dialogs/UserSettingsDialog.tsx',
    },
    {
      name: 'GitHub Desktop',
      what: 'Options, Settings on a Mac, is a popup with its tabs down the left: Accounts, Integrations, Git, Appearance, Notifications, Prompts, Advanced and more. Checking for updates is in About, a popup of its own.',
      url: 'https://github.com/desktop/desktop/blob/development/app/src/ui/preferences/preferences.tsx',
    },
    {
      name: 'AFFiNE',
      what: "Settings is a popup with its sections down the left. Its About AFFiNE section has Check for updates, whose line says You've got the latest version of AFFiNE. or New update available, beside a button that checks, downloads or restarts, and switches for checking and downloading updates by themselves.",
      url: 'https://github.com/toeverything/AFFiNE/blob/canary/packages/frontend/i18n/src/resources/en.json',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'A page, with its tabs down the left',
      summary:
        "Settings opens in the chat's place, as Skills and Performance do, with its tabs listed down the left of the page and the open tab beside them. A session's row takes you back to its chat.",
      Demo: () => <SettingsDemo layout="page-side" />,
      pros: [
        'It opens as Skills and Performance do, from the row beside theirs, so there is nothing new to learn.',
        'Room to grow: a long list of tabs, and long tabs, both fit, and the page scrolls.',
        'The most common layout in the apps above.',
      ],
      cons: [
        'The chat goes away while Settings is open, until you click a session.',
        'With one tab so far, the list down the left is mostly empty.',
      ],
      basis: 'Signal Desktop, Podman Desktop, VS Code and Firefox',
    },
    {
      letter: 'B',
      name: 'A popup, with its tabs down the left',
      summary:
        "Settings opens in a popup over the window, its tabs down its left on the sidebar's grey and the open tab beside them. Its ✕ takes you back to where you were.",
      Demo: () => <SettingsDemo layout="popup" />,
      pros: [
        'The chat stays in place behind it, and you are back in one step.',
        "Feels like a quick visit, as the app's other popups do.",
      ],
      cons: [
        'Small: long tabs scroll inside it, and a long list of tabs runs out of room.',
        'The Settings row looks like Skills and Performance, but opens a popup where they open pages.',
      ],
      basis: 'Element, GitHub Desktop and AFFiNE',
    },
    {
      letter: 'C',
      name: 'A page, with its tabs across the top',
      summary:
        "Settings opens in the chat's place, as in A, but its tabs sit in a row under its title, as the Add a host popup's do, and the open tab takes the page's whole width.",
      Demo: () => <SettingsDemo layout="page-top" />,
      pros: [
        "The tabs take no width, so the open tab gets the page's whole column.",
        'The same tabs as the Add a host popup.',
      ],
      cons: [
        'A row of tabs fits only a handful: past five or six, it wraps or scrolls.',
        "None of the apps above lays out its settings this way.",
      ],
      basis: "the Add a host popup's tabs, in this app",
    },
  ],
  recommendation:
    "A. It opens the way Skills and Performance do, from a row beside theirs, so it fits the app, and it has room for the tabs Settings will gain, laid out as Signal, Podman Desktop, VS Code and Firefox lay out theirs. B keeps the chat in view but gets cramped as Settings grows, and C saves the list's width now but runs out of room for tabs sooner.",
  wide: true,
};
