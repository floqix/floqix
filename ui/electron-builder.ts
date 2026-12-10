// How electron-builder packs the app into the installers that each version's GitHub
// release carries (see "Installers" in CLAUDE.md). `npm run installers` makes this
// system's into release/, and GitHub makes all three systems' as it publishes a version
// (.github/workflows/release.yml, at the repository's root).
import type { Configuration } from 'electron-builder';

export default {
  // The app's id with each system: its bundle's id on macOS, and on Windows what ties the
  // installer's Start menu shortcut to the app. A new id would make it another app to
  // each system, which an earlier version's installer wouldn't update.
  appId: 'io.github.floqix.agentic-ide',
  productName: 'Agentic IDE',
  // Not dist/, electron-builder's own, which holds the page Vite builds.
  directories: { output: 'release' },
  // Only what the app runs: main.ts and the TypeScript the main process imports, which
  // Node runs as it is (see "How the TypeScript runs" in the run-agentic-ide skill), and
  // dist/, the page and the preload as Vite builds them. electron-builder adds
  // package.json itself.
  files: ['main.ts', 'src/**/*.ts', '!src/**/*.test.ts', 'dist/**/*'],
  // The main process imports no package but Electron, which comes with the app, and Vite
  // has bundled the page's packages into dist/, so the app needs nothing in node_modules.
  // Answering false tells electron-builder that node_modules is seen to elsewhere, so it
  // copies none of it.
  beforeBuild: async () => false,
  // Such as agentic-ide-1.1.0-win-x64.exe: without the space in the product's name,
  // which GitHub would make a dot in a release's file.
  artifactName: '${name}-${version}-${os}-${arch}.${ext}',

  // What each system gets is the one place the build differs by system, as each installs
  // apps its own way (see "Operating systems" in CLAUDE.md).

  // Windows: an installer that puts the app in the user's own programs folder, without
  // asking for an administrator, and adds it to the Start menu and the desktop.
  win: { target: 'nsis' },
  // macOS: a disk image to drag the app from into Applications, one for Macs with Apple's
  // processors and one for Intel's. Without an Apple Developer ID, the app is signed only
  // ad hoc ('-'), which macOS opens once you allow it under System Settings → Privacy &
  // Security; left unsigned, it would call the app damaged and offer no way to open it.
  // Signed ad hoc, the hardened runtime would stop the app loading Electron's own
  // frameworks, and only Apple's notarization, which needs a Developer ID, needs it.
  mac: {
    target: { target: 'dmg', arch: ['arm64', 'x64'] },
    category: 'public.app-category.developer-tools',
    identity: '-',
    hardenedRuntime: false,
  },
  // Linux: a .deb for Debian and Ubuntu, and an AppImage, a single file that runs on most
  // other distributions. A .deb must name who maintains it.
  linux: {
    target: ['deb', 'AppImage'],
    category: 'Development',
    maintainer: 'floqix',
  },
} satisfies Configuration;
