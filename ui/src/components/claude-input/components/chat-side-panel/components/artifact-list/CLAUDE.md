# ArtifactList

What Claude made in the chat, its artifacts, in the side panel's Artifacts tab, under the title Artifacts: for now, the commits it made and the pull requests it opened, as Claude reports them (see "What Claude made: artifacts" in `src/components/claude-input/CLAUDE.md`). The chat keeps them with its conversation, so they're there when it opens again. Before there are any, the panel says what will show there.

- As the user picked from a design review, they're listed by kind: the pull requests first, each on a card with its number, whether it's open or a draft, its branches, how many of the chat's commits are on its branch, Open on GitHub and a button that copies its link; then the commits, the newest first, a line each, as git log lists them, each with a menu that opens it on GitHub once it's pushed (see `components/commit-row/CLAUDE.md`). A click on a commit's line opens it in a view of its own, in the list's place, with its whole message (see `components/commit-view/CLAUDE.md`).
- A second report of the same commit or pull request updates it rather than adding another.
- What arrives while the chat is open lights up in the blue a renamed tab lights up in.
- The review also showed each pull request's checks, whether it's merged or closed, and each commit's line counts and files. Claude doesn't report those: the app is to look them up with git and GitHub's `gh`, as it already asks git whether a commit is pushed, and for its whole message.
