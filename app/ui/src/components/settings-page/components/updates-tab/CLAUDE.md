# UpdatesTab

Settings' Updates tab. It shows the version the app runs, and the latest version when it's another one, newer or older, with Update and what it changed, then when the app last looked, with Check now. Under that, once the app has looked, it lists the recent versions, to go back to an earlier one (see `components/recent-versions/CLAUDE.md`).

- As the user asked, it's where you find an update again after closing its banner, whose ✕ hides it until a newer version is out (see `src/components/update-banner/CLAUDE.md`).
- Where the app installs a version itself, its Update downloads the version, and the row then says it's ready to install, over Restart to update, as the banner does (see `UpdateButton` in `src/components/CLAUDE.md`). While a version you chose is on its way, even an earlier one to go back to, the row is about that version. When the download fails, the row says so, with Try again and a link to download the version from GitHub instead.
- Check now looks on GitHub even in a copy run from source, which otherwise never looks.
- Under the version, the Updates tab says Floqix is in early development, with Report a problem, which opens a new issue on GitHub with the version and operating system filled in, as the banner an installed copy shows does, so it's still there once that banner is closed (see `src/components/early-development-banner/CLAUDE.md`).
