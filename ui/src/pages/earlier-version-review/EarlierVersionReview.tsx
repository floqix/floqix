import type { Review } from '@/lib/interfaces/Review';
import { CrashOfferDemo } from './components/CrashOfferDemo';
import { OneStepBackDemo } from './components/OneStepBackDemo';
import { VersionListDemo } from './components/VersionListDemo';
import { WithdrawnReleaseDemo } from './components/WithdrawnReleaseDemo';

// How you go back to an earlier version of Floqix when the latest one has a bug.
export const review: Review = {
  title: 'Going back to an earlier version',
  intro:
    "When a release of Floqix has a bug, people need a way back to the version before it. Today the app offers whichever release GitHub calls the latest, newer or older than the one it runs, but there's no way to go back by choice. Each option adds one, through the same popup, and the banner then doesn't offer the version you left until a newer one is out, as its ✕ does now. They can be combined: A or B is where a user goes back, C is where you, the maintainer, send everyone back, and D is where the app offers it when it fails. In each, the pretend app runs 1.4.0, a release with a bug, after 1.3.0. Nothing is downloaded: each switch only waits, and Start over brings 1.4.0 back. Until the app installs updates itself, Go back would open the version's release on GitHub, to download its installer there, which works today: the Windows installer removes the installed version, keeping the app's data, before it installs its own, whichever is newer.",
  research: [
    {
      name: 'Windows 11',
      what: "Go back, under Settings › System › Recovery, for 10 days after an upgrade. Its steps offer to check for updates first, in case a fix is out, then say what you'll lose and that you'll need your old password, before Windows goes back. Device Manager's Roll Back Driver asks why you're going back.",
      url: 'https://support.microsoft.com/help/0b2dc4a2-5933-4ad4-9c09-ef0a331518f1',
    },
    {
      name: 'Visual Studio Installer',
      what: 'Rollback to previous version, under More on the product\'s card once it has updated: one step back, to the version installed before the last update, after a warning you confirm. Administrators can turn it off.',
      url: 'https://devblogs.microsoft.com/visualstudio/introducing-visual-studio-rollback/',
    },
    {
      name: 'JetBrains Toolbox',
      what: "Keeps each tool's previous version on disk, by design, so going back to it is instant: a setting you can turn off to save space. Other versions, in a tool's menu, installs any other version beside the one you have.",
      url: 'https://www.jetbrains.com/help/toolbox-app/frequently-asked-questions.html',
    },
    {
      name: 'snap',
      what: "Keeps a snap's last few revisions, and snap revert goes back to one. It then won't update to the revision you left, and updates again by itself only once the publisher puts out a newer one.",
      url: 'https://snapcraft.io/docs/how-to-guides/manage-snaps/manage-updates/',
    },
    {
      name: 'VS Code',
      what: 'Nothing inside the app: its FAQ points to the downloads at the top of each release\'s notes, and to turning updates off to stay on an earlier version.',
      url: 'https://code.visualstudio.com/docs/supporting/faq',
    },
    {
      name: 'VS Code extensions',
      what: "Install Specific Version, in an extension's menu, lists every version with its age, and keeps the one you pick: updates skip it until you turn its Auto Update back on.",
      url: 'https://github.com/microsoft/vscode/blob/main/src/vs/workbench/contrib/extensions/browser/extensionsActions.ts',
    },
    {
      name: 'Claude Code',
      what: 'Beside the latest, a stable update channel: a version about a week old, which skips releases with major regressions. Its installer takes a version number, to install an earlier one.',
      url: 'https://code.claude.com/docs/en/setup',
    },
    {
      name: 'Heroic Games Launcher',
      what: "Of the open-source Electron apps we looked at, none goes back to an earlier version of itself. Heroic does it for the games it installs: Keep the game at specific version, with a list of versions by date, which updates then skip until you turn it off.",
      url: 'https://github.com/Heroic-Games-Launcher/HeroicGamesLauncher/blob/main/src/frontend/screens/Library/components/InstallModal/DownloadDialog/BuildSelector.tsx',
    },
    {
      name: 'Steam',
      what: "The developer sets which build each branch gets, and a player picks a branch under a game's Properties › Game Versions & Betas, which Steam downloads in place of the one installed.",
      url: 'https://partner.steamgames.com/doc/store/application/branches',
    },
    {
      name: 'WordPress',
      what: "Since 6.6, after it updates a plugin by itself, it loads the site, and if that fails, it puts the plugin's previous version back and emails the admin, then tries the update again at its next check. The WP Rollback plugin lists a plugin's versions, and asks with the installed and the chosen version side by side.",
      url: 'https://make.wordpress.org/core/2024/04/19/merge-proposal-rollback-auto-update/',
    },
    {
      name: 'Firefox',
      what: "After three crashes as it starts, it asks: Open Firefox in Troubleshoot Mode? Started on a profile a newer version used, it won't open it, as an older version can corrupt bookmarks and history, and offers a new profile instead.",
      url: 'https://github.com/mozilla-firefox/firefox/blob/main/browser/locales/en-US/browser/safeMode.ftl',
    },
    {
      name: 'GitHub releases',
      what: "A maintainer can mark the latest release a pre-release, which hands the Latest label to the one before, or tick Set as latest release on an earlier one; the next release published takes it back. The latest-release address the app reads goes by that label, not by the order releases were made in, as Electron's shows.",
      url: 'https://docs.github.com/en/repositories/releasing-projects-on-github/managing-releases-in-a-repository',
    },
    {
      name: 'electron-builder',
      what: "Floqix's Windows installer, which it makes, removes whichever version is installed, keeping the app's data, before it installs its own. So an older version's installer goes back as readily as a newer one's updates.",
      url: 'https://github.com/electron-userland/electron-builder/blob/master/packages/app-builder-lib/templates/nsis/include/installUtil.nsh',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'One version back, in Settings',
      summary:
        "A row at the foot of Settings' Updates card: Go back to Floqix 1.3.0, the version you had before this one. It asks first, then the app restarts on 1.3.0, and the card still offers 1.4.0, with a quieter Update, where the banner doesn't.",
      Demo: OneStepBackDemo,
      pros: [
        'Covers the usual case in one step: the version you had before worked.',
        'Always there, where the app already shows its version and checks for updates.',
        'Quiet: a row in Settings, never in the way of a chat.',
        'Windows and Visual Studio offer the same single step.',
      ],
      cons: [
        'Only one step: a bug that came in two versions ago needs GitHub.',
        'You have to think of Settings: nothing points you there when the bug shows.',
        'A fresh install had no version before, so it would offer the release before this one.',
      ],
      basis: "Windows' Go back, Visual Studio's Rollback to previous version, JetBrains Toolbox's instant rollback, and snap revert",
    },
    {
      letter: 'B',
      name: 'Any earlier version, in Settings',
      summary:
        'Under the Updates card, every version from 1.2.0 on, newest first, each with the day it came out and what\'s new. Older ones have Go back and newer ones Update, and the one you went back from says Skipped.',
      Demo: VersionListDemo,
      pros: [
        'Reaches past the version before, for a bug that came in earlier, or a fresh install.',
        "What's new beside each version helps you find the one before the bug.",
        'One list both ways, so coming forward again is as plain as going back.',
      ],
      cons: [
        'More choice than most need: the version before is nearly always the one.',
        'The further back, the more an older version may drop of what newer ones saved.',
        "It has to stop at 1.2.0: the versions before were called Agentic IDE and keep their sessions in another folder, and their Windows installer isn't signed, which Smart App Control won't run.",
        'One more request to GitHub, for the list of releases.',
      ],
      basis: "VS Code's Install Specific Version, JetBrains Toolbox's Other versions, Steam's Game Versions & Betas, and the WP Rollback plugin",
    },
    {
      letter: 'C',
      name: 'The banner, when you withdraw a release',
      summary:
        "When you mark a bad release a pre-release on GitHub, so that the one before is the latest again, every copy running it says so: Floqix 1.4.0 has a problem, with What's wrong, from 1.4.0's notes, and Go back to 1.3.0, its ✕ keeping 1.4.0. Today the same move makes the banner offer 1.3.0 as an update.",
      Demo: WithdrawnReleaseDemo,
      pros: [
        "Reaches everyone on the bad version at once, even those who haven't met the bug yet.",
        "Nobody has to work out which version is to blame.",
        'Mostly built: the app already reads GitHub\'s latest release and offers an older one. This changes the words and the look.',
        "You do it on GitHub's release page, with nothing new to publish.",
      ],
      cons: [
        'Only once you know of the bug, so it misses one only a few people hit.',
        "It's on you to act, and to say in the bad release's notes what went wrong.",
        "So it doesn't replace A or B: it adds to one of them.",
      ],
      basis: "GitHub's Latest label, which the app's check already reads, and Steam, where the developer sets the build each branch gets",
    },
    {
      letter: 'D',
      name: 'Where the app fails',
      summary:
        'In a version you updated to lately, the panel that takes a crashed chat\'s place offers to go back, and so does the app as it starts after closing unexpectedly twice in a row. Both open the popup with what went wrong.',
      Demo: CrashOfferDemo,
      pros: [
        'Offers the way back where and when the bug shows.',
        "Reaches people whose app won't stay open long enough to find Settings.",
        'Only when something went wrong, so never in the way.',
      ],
      cons: [
        "Only crashes: a wrong answer, a slow app or a lost message isn't one.",
        'The app has to keep a record of how it closed, to tell a bad version from a bad day.',
        "When the page itself can't load, the question has to come in the system's own dialog, which looks different on each system.",
        'The most to build of the four.',
      ],
      basis: "Firefox's Troubleshoot Mode after three crashes at start, and WordPress's rollback of a plugin update that breaks the site",
    },
  ],
  recommendation:
    "A, with C. A gives everyone one plain step back, where the app already shows its version, and the version before is nearly always the one they want; GitHub's releases page covers the rest. C lets you send everyone on a bad release back from GitHub, and as the app already offers an older latest release, it needs only new words and a new look. Both go through the same popup, then skip the version left until a newer one is out, as snap does after a revert. B is more choice than most need, and D is worth adding once the app installs updates itself, when going back from a crash can take one click. Before building any of them: an older version saves only the parts of your sessions it knows, so going back can drop what only a newer one keeps, as hosts would be had they come in 1.4.0. Each version should keep what it doesn't know when it saves, or the popup can't promise your sessions stay as they are; Firefox, for one, won't open a profile a newer version used.",
  wide: true,
};
