# UpdatesTab

Settings' Updates tab. It shows the version the app runs, and the latest version when it's another one, newer or older, with Update and what it changed, then when the app last looked, with Check now. Under that, once the app has looked, it lists the recent versions, to go back to an earlier one (see `components/recent-versions/CLAUDE.md`).

- As the user asked, it's where you find an update again after closing its banner, whose ✕ hides it until a newer version is out (see `src/components/update-banner/CLAUDE.md`).
- Check now looks on GitHub even in a copy run from source, which otherwise never looks.
- Under the version, the Updates tab says Floqix is in early development, with Report a problem, which opens a new issue on GitHub with the version and system filled in, as the banner an installed copy shows does, so it's still there once that banner is closed (see `src/components/early-development-banner/CLAUDE.md`).
