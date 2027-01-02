// How electron-builder packs the app into the installers that each version's GitHub
// release carries (see "Installers" in CLAUDE.md). `npm run installers` makes this
// system's into release/, and GitHub makes all three systems' as it publishes a version
// (.github/workflows/release.yml, at the repository's root).
import type { Configuration } from 'electron-builder';

// Signing the Windows installer, as Windows' Smart App Control runs no program or library
// that isn't signed (see "Installers" in CLAUDE.md). Only the release workflow signs: it
// signs in to Azure, then names the Artifact Signing account to sign with in these
// variables, which it takes from its release environment. Anywhere else, such as npm run
// installers on your local machine, they're unset, and the installer comes out unsigned.
const {
  ARTIFACT_SIGNING_ENDPOINT: endpoint,
  ARTIFACT_SIGNING_ACCOUNT: codeSigningAccountName,
  ARTIFACT_SIGNING_PROFILE: certificateProfileName,
  // The name the certificate is issued to, which electron-builder requires.
  ARTIFACT_SIGNING_PUBLISHER: publisherName,
} = process.env;
const windowsSigning =
  endpoint && codeSigningAccountName && certificateProfileName && publisherName
    ? {
        azureSignOptions: { endpoint, codeSigningAccountName, certificateProfileName, publisherName },
        // electron-builder signs only .exe files unless told more, and Smart App Control
        // also checks each library a program loads, such as Electron's own DLLs.
        signExts: ['.dll'],
      }
    : {};

// Signing the macOS app with the user's Developer ID, and having Apple notarize it, as
// macOS otherwise blocks an app downloaded from the internet until you allow it under
// System Settings → Privacy & Security, and installs a version in place of the one running
// only when both are signed with the same Developer ID (see "Signing on macOS" in
// CLAUDE.md). Only the release workflow signs: it hands over the Developer ID Application
// certificate, as a .p12 file in base64, and its password, in these variables, from its
// release environment's secrets, and the App Store Connect API key that Apple's notary
// service takes in APPLE_API_KEY, APPLE_API_KEY_ID and APPLE_API_ISSUER, which
// electron-builder reads itself. Notarizing requires the hardened runtime, which keeps the
// app and its helper processes from what their entitlements don't allow: those in
// build/entitlements.mac.plist let Electron run its code, as electron-builder's own do, and
// dictation hear the microphone, which electron-builder's own don't. Anywhere else, such as
// npm run installers on your own Mac, the variables are unset, and the app is signed only
// ad hoc ('-'): macOS then opens it once you allow it under System Settings → Privacy &
// Security, and it can't install a version in place. Left unsigned, macOS would call the
// app damaged and offer no way to open it, and signed ad hoc, the hardened runtime would
// stop it loading Electron's own frameworks.
const { MAC_CERTIFICATE: cscLink, MAC_CERTIFICATE_PASSWORD: cscKeyPassword } = process.env;
const entitlements = 'build/entitlements.mac.plist';
const macSigning = cscLink
  ? { cscLink, cscKeyPassword, hardenedRuntime: true, entitlements, entitlementsInherit: entitlements }
  : { identity: '-', hardenedRuntime: false };

export default {
  // The app's id with each system: its bundle's id on macOS, and on Windows what ties the
  // installer's Start menu shortcut to the app. A new ID would make it another app to
  // each system, which an earlier version's installer wouldn't update. It's in the form
  // io.github.<owner>.<repository>, as for an app on GitHub.
  appId: 'io.github.floqix.floqix',
  productName: 'Floqix',
  // Not dist/, electron-builder's own, which holds the page Vite builds.
  directories: { output: 'release' },
  // Only what the app runs: main.ts and the TypeScript the main process imports, which
  // Node runs as it is (see "How the TypeScript runs" in the run-floqix skill), and
  // dist/, the page and the preload as Vite builds them, without the page's source map,
  // which is for the e2e tests' coverage (see vite.config.ts). electron-builder adds
  // package.json itself, and from node_modules the packages in package.json's
  // dependencies, with what they pull in: those the main process loads, as Vite has bundled
  // the page's into dist/.
  //
  // Of onnxruntime-web, which runs the speech model (see Transcriber), only what Node loads
  // goes in, as its other builds, for browsers, would add 130 MB, and of what it pulls in,
  // only onnxruntime-common, as the rest is for those builds. A later pattern takes back in
  // what one before it leaves out.
  files: [
    'main.ts',
    'src/**/*.ts',
    '!src/**/*.test.ts',
    'dist/**/*',
    '!dist/**/*.map',
    '!node_modules/onnxruntime-web/**/*',
    'node_modules/onnxruntime-web/package.json',
    'node_modules/onnxruntime-web/dist/ort.node.min.mjs',
    'node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.{mjs,wasm}',
    '!node_modules/{flatbuffers,guid-typescript,long,platform,protobufjs,@protobufjs}/**/*',
  ],
  // The app's own plugin, which every chat's claude starts with (see plugin/CLAUDE.md),
  // goes beside the app rather than in it, as claude, another program, can't read into the
  // archive the app is packed in, app.asar. Its notes stay behind. With it go the app's
  // license and the notices of what the app takes from other projects, which their licenses
  // ask any build of it to carry (see THIRD_PARTY_NOTICES.md), and the host server's code,
  // from app/host/, which the main process runs on the local machine (see LocalHostServer),
  // and some of which it runs itself, to give forks their worktrees (see forks.main.ts), hash
  // your skills, MCP servers and plugins (see Customization), read the files that Claude asks
  // to write (see SessionFiles), have an event bus of its own (see AppEventBus) and speak the
  // host server's protocol (see HostServerConnection). So host has to be beside app.asar, as
  // app/host/ is beside app/ui/, where its import finds it.
  extraResources: [
    { from: 'plugin', to: 'plugin', filter: ['**/*', '!CLAUDE.md'] },
    { from: '../host', to: 'host', filter: ['package.json', 'src/**/*.ts', '!src/**/*.test.ts'] },
    { from: '../../LICENSE', to: 'LICENSE' },
    { from: '../../THIRD_PARTY_NOTICES.md', to: 'THIRD_PARTY_NOTICES.md' },
  ],
  // No package the app carries is built for a system, so there's nothing to build again
  // for Electron's version of Node.
  npmRebuild: false,
  // Where the app's versions are published, its repository's releases on GitHub. The
  // release workflow uploads the installers itself, and npm run installers publishes
  // nothing (--publish never), but knowing where they go, electron-builder also writes
  // what the app reads to install a version in place of the one running (see
  // UpdateInstaller, in src/lib/app-updates/update-installer/): beside each system's
  // installers in release/, the version's update file, latest.yml for Windows,
  // latest-mac.yml for macOS and latest-linux.yml for Linux, which the release workflow
  // uploads with them, and in the app, app-update.yml, which names who must have signed a
  // Windows installer for the app to run it.
  publish: { provider: 'github', owner: 'floqix', repo: 'floqix' },
  // Such as floqix-1.2.0-win-x64.exe, after package.json's name.
  artifactName: '${name}-${version}-${os}-${arch}.${ext}',

  // What each system gets is the one place the build differs by system, as each installs
  // apps its own way (see "Operating systems" in CLAUDE.md).

  // Each system's app icon is made from the logo in docs/logo/, at the repository's root
  // (see the CLAUDE.md there): build/icon.ico for Windows, build/icon.icns for macOS and
  // build/icons/ for Linux. Each shows the flock, but at 32 px and below, where the flock
  // blurs, the gold bird alone. They're named here so electron-builder doesn't make
  // Linux's from the .icns, as it would by default.

  // Windows: an installer that puts the app in the user's own programs folder, without
  // asking for an administrator, and adds it to the Start menu and the desktop. The
  // release workflow's is signed, as are the programs and libraries in it (see above).
  win: { target: 'nsis', icon: 'build/icon.ico', ...windowsSigning },
  // macOS: a disk image to drag the app from into Applications, one for Macs with Apple
  // silicon and one for Intel Macs, and a zip of each, which is what Squirrel.Mac takes to
  // install a version in place of the one running. The release workflow's are signed with
  // the user's Developer ID and notarized (see above). macOS asks you before an app first
  // uses the microphone, with what the app says it's for.
  mac: {
    target: [
      { target: 'dmg', arch: ['arm64', 'x64'] },
      { target: 'zip', arch: ['arm64', 'x64'] },
    ],
    category: 'public.app-category.developer-tools',
    icon: 'build/icon.icns',
    extendInfo: { NSMicrophoneUsageDescription: 'Floqix listens while you dictate a prompt, and transcribes it on this Mac.' },
    ...macSigning,
  },
  // Linux: a .deb for Debian and Ubuntu, and an AppImage, a single file that runs on most
  // other distributions. A .deb must name who maintains it.
  linux: {
    target: ['deb', 'AppImage'],
    category: 'Development',
    icon: 'build/icons',
    maintainer: 'floqix',
  },
} satisfies Configuration;
