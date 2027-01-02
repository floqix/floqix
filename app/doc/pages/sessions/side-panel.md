# Side panel

Beside a chat, the side panel shows what Claude has made in the session, the edit that it asks about, and the CPU and memory that the session uses.

![The side panel, open on Artifacts. Today has a pull request with the button Open on GitHub, a commit, and a preview of a page with the button Open. Yesterday has a commit.](../../images/side-panel.webp)

The button at the top right of the chat opens and closes the panel, and so does Ctrl+Shift+B, or Cmd+Shift+B on a Mac. Drag its left edge to resize it, and double-click the edge to reset it. Each of its tabs has an icon at the top:

| Tab | What it shows |
| --- | --- |
| ![](../../icons/side-panel-tabs/changes.svg) **Changes** | The edit that Claude last asked about. The tab is there once Claude has asked to edit a file. |
| ![](../../icons/side-panel-tabs/artifacts.svg) **Artifacts** | The previews, commits, and pull requests that Claude has made in the session. |
| ![](../../icons/side-panel-tabs/performance.svg) **Performance** | How much CPU and memory the session uses. |

The panel opens by itself when Claude has made something new, even after you've closed it. If you're reading an edit that waits for your answer, a blue dot on **Artifacts** tells you instead. In a window with no room for both, the panel covers the chat, and only you open it.

## See what Claude has made

**Artifacts** has the newest first. Claude reports each one, as Floqix asks it to. If something is missing, ask Claude to report it.

| Artifact | What you can do |
| --- | --- |
| **Preview** | Click **Open** to see the page that Claude made, as below. |
| **Commit** | Click it to read its whole message. Once it's pushed, you can open it on GitHub or copy its link. In a container or on an SSH host, there's only its title, and no link. |
| **Pull request** | Open it on GitHub, or copy its link. Its branches, and whether it's open or a draft, are as Claude last reported them. Whether it's merged and how its checks went don't show. |

## Look at a page that Claude made

Claude can show you a page, such as a mockup, or a few designs to choose from. It opens beside the chat, and you can click and type in it as you would in a browser.

![A preview in the side panel: a page with two layouts for a shop's gift cards. Over it are its title and its file, .artifacts/gift-card-page.html, with buttons to go back, reload it, and open it in the browser.](../../images/preview.webp)

**Reload** reads the page again, in case Claude has changed it since, and **Open in browser** shows it in your browser. The back arrow goes back to the list, as Escape does.

- **It's one HTML file,** which can load scripts, fonts, and images from the web, but not the files beside it. It can't reach Floqix or your files, or send a form.
- **It stays until you delete it.** Floqix asks Claude to keep its pages in the project's `.artifacts` folder, out of Git.
- **It works in a container and on an SSH host too,** while Floqix is connected to them.
- **The panel shows pages of up to 20 MB.**
- **It can't be a page that a server serves,** such as your app on a dev server.

## Read a whole edit before you allow it

A permission prompt shows the first lines of an edit. **Open diff**, on the prompt, shows the rest beside it.

![The Changes tab, with a diff of src/checkout/pay.ts that adds three lines and deletes one. It says that it's waiting for your answer.](../../images/changes.webp)

It stays there once you've answered, and says whether the edit was allowed or denied, or Claude stopped first. The next edit takes its place. For all that Claude changed, look at [the diffs in the chat](../sessions.md#what-a-chat-shows).

## See how much a session uses

**Performance** has a bar for CPU and one for memory. Each shows how much of your local machine the session uses, how much everything else does, and what's free. The session is Claude Code and all that it started, such as a test run or a dev server, but not what runs apart from it, such as a Docker container.

It measures every five seconds while the tab is open, and keeps no history. A session in a container or on an SSH host isn't measured.

For what Floqix itself uses, see [Performance](../performance.md).
