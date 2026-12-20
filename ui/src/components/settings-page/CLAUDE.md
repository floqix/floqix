# SettingsPage

The Settings page, which the sidebar's Settings row opens in the chat's place, as the Skills and Performance rows open theirs. Its tabs are listed down its left, with the open one beside them. Updates is the only tab so far.

- The user picked this layout in a design review, over a popup with its tabs down the left and a page with its tabs across the top.
- The Updates tab shows the version the app runs, and the latest version when it's another one, newer or older, with Update and what it changed, then when the app last looked, with Check now. As the user asked, it's where you find an update again after closing its banner, whose ✕ hides it until a newer version is out (see `src/components/update-banner/CLAUDE.md`). Check now looks on GitHub even in a copy run from source, which otherwise never looks.
- Under the version, the Updates tab says Floqix is in early development, with Report a problem, which opens a new issue on GitHub with the version and system filled in, as the banner an installed copy shows does, so it's still there once that banner is closed (see `src/components/early-development-banner/CLAUDE.md`).
