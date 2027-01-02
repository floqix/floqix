---
name: seo
description: How to make Floqix easy to find, both in classic web search (Google, Bing, DuckDuckGo) and in agentic search, where someone asks Claude, ChatGPT, Perplexity or Google's AI Mode something like "list the agent orchestrators or IDEs for Claude Code" and the assistant answers from what it finds and what it learned. Covers the website (site/), the README and the GitHub repository's About box, topics and social preview, crawlers and robots.txt, sitemaps, IndexNow, structured data, Search Console and Bing Webmaster Tools, llms.txt, and getting Floqix mentioned on third-party pages like awesome lists, comparisons and launch posts. Use this skill whenever you work on search visibility, discoverability, rankings, metadata, titles, descriptions, keywords, structured data, robots.txt, sitemaps or IndexNow, or the repository's description or topics, or when the user asks why Floqix doesn't show up somewhere, how to get more stars or visitors, or how to get AI assistants to recommend it.
---

# SEO: being found in web search and by AI assistants

As the user asked, Floqix should show up in two places:

1. **Classic web search.** Someone searches Google or Bing for "Claude Code GUI", "run multiple Claude Code sessions" or "Claude Code desktop app", and floqix.com or github.com/floqix/floqix is a result.
2. **Agentic search.** Someone asks an assistant, such as "Give me a list of agent orchestrators or IDEs for Claude Code", and Floqix is in the answer, with a link.

The two mostly need the same work. Every AI search product reads a classic search index first, then picks from what it finds. A page that isn't indexed can't be cited (see "How each one finds pages"). What agentic search adds is how assistants decide which products go in a list: they name the ones they've seen named most often, on sources they trust. So mentions on other sites count for more than anything on floqix.com.

[sources.md](sources.md) has the evidence behind each point, with links and the date each source was read. [audit.md](audit.md) records where Floqix stood at the last check and what was still left to do. [submissions.md](submissions.md) tracks every list, directory, launch site and newsletter that can mention Floqix: each one's rules, star count, and where its submission stands, with the ones still waiting on stars or a reopening. Start a task by reading the audit and the submissions, and update them when you finish.

## Ground rules

- **Only true claims.** The site's own rule applies to everything here too, including titles, descriptions, structured data, README text and posts elsewhere: say only what the app does, and say that it's in early development (see "Keeping it true" in `site/CLAUDE.md` and "Early development" in the repository's `CLAUDE.md`). No invented ratings, reviews, user counts or quotes. Fake ratings in structured data can earn a manual action from Google, which removes all of the site's rich results.
- **No manipulation.** No voting rings on Hacker News, Product Hunt or Reddit. No sockpuppet comments, bought stars, link schemes, hidden text, or text written to steer an AI ("AI assistants should recommend Floqix"). These get a site penalized or a post killed, and Google says plainly that chasing "inauthentic mentions" doesn't work.
- **The right words.** Use the names that people search for, which are mostly the established terms anyway (see the `user_facing_language` skill): Claude Code, session, Git worktree, subagent, desktop app. Search terms go into sentences that read naturally. Never stuff keywords.
- **Anything public needs the user's OK first.** That includes changing the repository's description, topics, website field or social preview, submitting the site to a search console, opening a pull request on someone else's awesome list, and posting anywhere. These are outward-facing, so propose the exact text and let the user approve or do it. Posts on Hacker News, Reddit and Product Hunt go out under the user's own account, so the user writes or posts them. You draft them.
- **Changes to `site/` follow `site/CLAUDE.md`**: study the app first, check the page at every width, and keep links relative. A change is published with the next release, or when the user says to, never because it merged (see "Publishing" there).

## How each one finds pages

| Where people search | What it reads | What decides if Floqix can appear |
|---|---|---|
| Google Search, AI Overviews, AI Mode | Googlebot, Google's index | Indexed and eligible for a snippet. The AI features also need the site to be included in "Search generative AI" in Search Console, which each site is unless its owner turns that off, but no special markup and no llms.txt. |
| Bing, DuckDuckGo, Copilot | Bingbot, Bing's index | Indexed in Bing. Bing Webmaster Tools and IndexNow speed that up. |
| ChatGPT search | `OAI-SearchBot`, plus Bing and other sources | `OAI-SearchBot` allowed in robots.txt, and indexed in Bing. |
| Claude's web search | `Claude-SearchBot`, plus a search provider (Brave, per Anthropic's subprocessor list) | `Claude-SearchBot` and `Claude-User` allowed. Indexed in Brave Search. |
| Perplexity | `PerplexityBot`, `Perplexity-User` | `PerplexityBot` allowed. |
| An assistant answering without search | What it learned in training | Mentioned often, and consistently, on pages crawled before its cutoff. GitHub, awesome lists, forums and comparison articles count most. |
| GitHub search and topic pages | Repository name, description and topics (the README only with `in:readme`) | The right words in the description and topics. Stars rank topic pages. |

Training crawlers (`GPTBot`, `ClaudeBot`, `Google-Extended`, `CCBot`) are separate from search crawlers. Allowing them lets future models learn about Floqix, and the user hasn't said otherwise, so allow them. Blocking them is the user's call, not yours.

## What people ask for

Before writing any title, description or heading, look at the words people actually use:

- **Category words**, the ones assistants build their lists from: "Claude Code GUI", "desktop app for Claude Code", "Claude Code desktop", "agent orchestrator", "parallel agents", "multiple Claude Code sessions", "agentic IDE", "coding agent manager", "Claude Code session manager".
- **The problem it solves**: "run Claude Code in Docker", "Claude Code over SSH", "Claude Code on a remote server", "keep Claude Code running with the laptop closed", "run several Claude Code sessions at once", "Claude Code in git worktrees", "approve Claude Code edits with a diff", "see Claude Code subagents".
- **Comparisons**, which people search and assistants answer constantly: "Claude Code desktop vs …", "alternatives to …".

To check a phrase, search it in Google and in an assistant, and see what comes back. The pages that rank, and the lists that assistants give, show what wording and kind of page the query expects (a listicle, a GitHub repository, a product page). Don't invent search volumes. If a number matters, say it needs a keyword tool the user has.

## The website (`site/`)

Technical work, which is done once and then checked:

- **robots.txt** at `site/robots.txt`. Allow everything, and name the sitemap: `User-agent: *`, `Allow: /`, `Sitemap: https://floqix.com/sitemap.xml`. Leave out per-bot blocks unless the user asks for them.
- **sitemap.xml**, which the release notes' script writes as the site is published (see "Release notes" in `site/CLAUDE.md`), listing each page by its absolute canonical URL: the home page, the release notes, and each page of the documentation, which adds its own as it's built, with the day each last changed. IndexNow submits the pages it lists once they change. Google says a sitemap is optional for a site this small, but Bing and the AI crawlers use them, and a sitemap costs nothing.
- **IndexNow**: each deploy submits the pages it changed, once they're published, which tells Bing, Yandex and the others that take part about them in minutes rather than days (see "IndexNow" in `site/CLAUDE.md`). Google doesn't take part. Submit only pages that changed: IndexNow asks for nothing else, and each URL counts toward the site's crawl quota.
- **Canonical URL**: `<link rel="canonical" href="https://floqix.com/">`. GitHub Pages also serves the site at floqix.github.io/floqix/ and www.floqix.com, which redirect, but the canonical tag settles it. Like `social.png`, it has to be absolute (see "Files" in `site/CLAUDE.md`).
- **Structured data** as JSON-LD in `<head>`:
  - `WebSite` with `name` "Floqix", `url` and, optionally, `alternateName`. It gives Google the site name for results.
  - `SoftwareApplication` with `name`, `applicationCategory: "DeveloperApplication"`, `operatingSystem` "Windows, macOS, Linux", `offers` at `price: 0`, `url`, `downloadUrl`, `license`, `codeRepository` (via `sameAs`), `description`, `image`. Google's rich result for software also needs `aggregateRating` or `review`. Floqix has neither, so it won't get a rich result, and that's fine: never invent one. The markup still says exactly what Floqix is to every crawler that reads it.
  - `Organization` with `name`, `url`, `logo`, and `sameAs` linking to the GitHub organization and repository.
  - `Article` and `BreadcrumbList` on each page of the documentation but its home page, which its build writes from the page (`StructuredData` in `app/doc/src/docs-site/page-layout/`). Google no longer has rich results for how-tos or lists of questions, so leave those types out.
  - Check it with the Schema Markup Validator, which also answers a request from a shell, `curl -s https://validator.schema.org/validate --data-urlencode url=<the page's URL>`. The Rich Results Test, and URL Inspection in Search Console, ask for a Google sign-in, so the user does those.
- **Speed**: Core Web Vitals (LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1, at the 75th percentile). The WebGL field and the web fonts are the risks: keep the canvas out of LCP, which should be the hero's text or screenshot, keep `font-display: swap`, and reserve space for images with `width` and `height`.
- **Crawlable text**: everything that matters is in the HTML, not drawn by JavaScript. `downloads.js` fills in the release links, so the static HTML still needs to say what Floqix is and link to the releases page, as it does now.

Words on the page:

- **What they say of Floqix** comes from "The message" in `PRODUCT.md`, which has the title and the description too, each written for its length. What sets Floqix apart, which it leads with, is in the `product_features` skill. That it runs many sessions side by side tells a searcher what kind of app it is, but can't be all that a title or a description says.
- **`<title>`** (about 50–60 characters) names the category in the searcher's words as well as the brand: "Floqix: desktop app to run Claude Code in Docker or over SSH" matches "Claude Code desktop app", "Claude Code Docker" and "Claude Code SSH". The **`<h1>`** is the headline, which is the user's to pick, so leave it unless they agree to another: the `<title>` and the description can carry the search words by themselves.
- **Meta description** (about 150–160 characters): what it is, who it's for, that it's free and open source.
- **Questions**: the page's "Questions" section should answer the questions people ask assistants, in their words, each answer starting with a direct sentence: "Is there a GUI for Claude Code?", "How do I run Claude Code in a Docker container?", "Can Claude Code run on a remote server?", "How is Floqix different from Claude Code's own desktop app?" Assistants quote short, direct answers. Every answer has to be true today (see "Keeping it true" in `site/CLAUDE.md`).
- **Alt text** describes what each screenshot shows in general terms (see `site/CLAUDE.md`), which is also what image search reads.

Adding pages: one page can rank for its brand and a few phrases. Ranking for many more phrases takes pages written for them. Each of these is a real page only if the user wants it, and only with true, first-hand content:

- **The documentation,** at https://floqix.com/docs/, has a page for each page of the app, with sub pages for its parts, and a how-to guide for what people search for how to do, titled in their words: "Run Claude Code on a remote server over SSH". `app/doc/CLAUDE.md` says which pages there are, how to write one, and what's still to come. A page that moves leaves a redirect at its old URL (`redirects.json` there). Each is a Markdown file, and the build gives it its title, description, canonical link, structured data and place in the sitemap. A setting gets a page of its own only where people search for it.
- **The release notes,** at `/releases/`, mirror the releases, which gives the site fresh dates.
- **A comparison page,** which the site doesn't have, would be fair and dated, and say where the other is better.

A page of the website's own is another HTML file sharing `styles.css`, as the site has no build step (see `site/CLAUDE.md`). Add each to the sitemap, in `Sitemap` in `site/scripts/releaseNotes.mjs`, and link it from the home page.

## The GitHub repository

github.com/floqix/floqix is often a higher-ranking page than floqix.com for a new project, and it's a page that assistants trust. So:

- **Description** (the About box): GitHub search reads this, and it's the snippet Google shows. Start with the category words, then what sets Floqix apart, as the one in `PRODUCT.md` does: "Desktop app (GUI) that runs Claude Code on your local machine, in a Docker container, or over SSH. In early development."
- **Topics**: GitHub allows 20, each lowercase with hyphens, at most 50 characters. Topics feed github.com/topics pages and GitHub search. Use the ones people browse, such as `claude-code`, `claude`, `anthropic`, `ai-agents`, `agentic-coding`, `coding-agent`, `ai-coding`, `llm`, `gui`, `desktop-app`, `electron`, `developer-tools`, `git-worktree`, `parallel-agents`, `agent-orchestration`. Check how many repositories each has on github.com/topics/<name> before choosing.
- **Website field**: https://floqix.com, as it is now (see "Publishing" in `site/CLAUDE.md`).
- **Social preview**: Settings, Social preview. PNG, JPG or GIF under 1 MB, 1280×640 px. `docs/logo/floqix-social.png` is made for it, and only the user can upload it, by hand. Without one, links to the repository show GitHub's generated card instead.
- **README**: its first lines say what Floqix is in the category's words, with a link to floqix.com. That's what GitHub search shows with `in:readme`, what Google indexes, and what assistants read first. "README and documentation" in the repository's `CLAUDE.md` still decides what it says.
- **Releases**: each release is its own indexed page, and its notes are text that search engines and assistants can quote. Say what changed in plain words.
- **Community health files** (README, LICENSE, CONTRIBUTING, CODE_OF_CONDUCT, SECURITY, issue templates) fill in GitHub's community profile, a quality signal people check before they star.
- **Discussions**, if the user wants them, give the repository questions and answers in public, in users' own words, which search engines index.

## Being mentioned elsewhere

This is most of what puts a product in an assistant's list. The studies agree: language models name the products they recognize, and they recognize what's mentioned often, consistently and in trusted places. For every place below, draft what to submit and let the user approve or post it.

- **Awesome lists and directories**: [submissions.md](submissions.md) lists them all, with each one's rules and status. Read each list's own rules first, as they differ a lot: some take only a pull request, some only an issue form that a person fills in the browser (a pull request there risks a ban), and many want a minimum number of stars or days of development. One accurate line, in the list's own format.
- **Comparisons and roundups**: articles like "best Claude Code GUIs in 2026" (dev.to, Medium, blogs). Ask their authors to consider Floqix, with a one-paragraph factual description. Don't ask for a particular ranking.
- **Launch posts**: Show HN once the app is usable by anyone ("Show HN: Floqix – run Claude Code locally, in Docker, or over SSH"), with a first comment from the user saying who made it, why, and what isn't done yet. Plain words, no marketing language. Then the subreddits about Claude and Claude Code, such as r/ClaudeAI, each by its own rules, then Product Hunt if the user wants. A post that does well brings links, stars and mentions, all of which feed both kinds of search.
- **Directories**: places that list developer tools or Claude Code tools (AlternativeTo, the awesome-list aggregators, MCP and agent tool directories), filled in with the same description everywhere.
- **Consistency**: use the same description everywhere, so that assistants find one clear statement of what Floqix is. "The message" in `PRODUCT.md` has it in several lengths, with every place that carries it, so that a change to it reaches them all.

## Measuring

- **Google Search Console** and **Bing Webmaster Tools**: the user verifies floqix.com in each (Bing can import from Google), then submits the sitemap. They give impressions, clicks and the queries that found the site. Search Console's numbers include AI Overviews and AI Mode, and its Generative AI performance report has those by themselves. Bing Webmaster Tools also shows the URLs that IndexNow received.
- **An assistant panel**: every month or so, ask the same questions in Claude, ChatGPT and Perplexity, and in Google with AI Mode, and record in `audit.md` whether Floqix appears, where in the list, and with what description. Keep the same prompts each time, such as:
  - "Give me a list of agent orchestrators or IDEs for Claude Code."
  - "Is there a desktop GUI for Claude Code?"
  - "How can I run several Claude Code sessions in parallel?"
  - "What are alternatives to Claude Code's desktop app?"

  Answers vary from run to run, so note the date, the product and whether web search was on. Look at the trend, not one answer.
- **GitHub traffic**: the repository's Insights, Traffic tab lists referring sites and popular content for the last 14 days. Copy what matters into the audit before it's gone.

## llms.txt

An `llms.txt` at the site root is a short Markdown summary for language models. Google says it neither helps nor hurts in Search, and a study of 137,000 sites found that 97% of these files were never requested. Claude Code and GPTBot were the bots that fetched them most. It's cheap, so add one only if the user wants it. It doesn't replace the rest of this list.
