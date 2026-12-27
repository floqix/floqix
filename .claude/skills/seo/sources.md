# Sources

The evidence behind [SKILL.md](SKILL.md), read on 27 December 2026. Words in quotes are the source's own. Vendor blogs and preprints are marked as such. When you learn something new, add it here with its link and the date you read it, and correct anything that has changed.

## Google: Search and its AI features

- **AI features need nothing extra.** "SEO is still relevant": AI Overviews and AI Mode use Google's core ranking and quality systems. To be a supporting link, a page must be indexed and eligible to show with a snippet. "You don't need to create new machine readable files, AI text files, markup, or Markdown to appear in Google Search", and "Structured data isn't required for generative AI search". It also says not to chunk content or rewrite it for AI, and not to chase inauthentic "mentions". Google treats AEO and GEO as SEO. ([Optimizing your website for generative AI features](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide))
- **AI features are counted in Search Console.** Appearances in AI Overviews and AI Mode count in the site's overall Search traffic. In June 2026 Google started testing a Search Console control, for some UK sites first, over whether a site appears in generative AI features. ([AI features and your website](https://developers.google.com/search/docs/appearance/ai-features), [Google's blog, June 2026](https://blog.google/products-and-platforms/products/search/new-controls-website-owners/))
- **Starter guide.** Check indexing with a `site:` search and URL Inspection. A sitemap "isn't required". Use one URL per piece of content, with `rel="canonical"` for alternates. Write a unique, concise `<title>` and a short, unique meta description. Use descriptive alt text and anchor text. Google ignores the keywords meta tag, and E-E-A-T "is not" a ranking factor in itself. Promote the site in communities, without overpromoting. ([SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide))
- **SoftwareApplication.** Required: `name`, `offers.price` (0 for free), and one of `aggregateRating` or `review`. Recommended: `applicationCategory` (`DeveloperApplication` is supported) and `operatingSystem`. ([Software app structured data](https://developers.google.com/search/docs/appearance/structured-data/software-app))
- **Site names.** `WebSite` structured data on the home page, with `name` and `url`, and optionally `alternateName`, is the strongest signal for the site name Google shows. Check it with the Schema Markup Validator, as the Rich Results Test doesn't cover it. ([Site names](https://developers.google.com/search/docs/appearance/site-names))
- **Supported rich results** include Software app, Organization, Breadcrumb and Review snippet. ([Search gallery](https://developers.google.com/search/docs/appearance/structured-data/search-gallery))
- **Core Web Vitals** thresholds, at the 75th percentile of visits: LCP 2.5 s, INP 200 ms, CLS 0.1. ([web.dev, Web Vitals](https://web.dev/articles/vitals)) Not re-read for this skill; check the page before relying on a number.

## AI search crawlers

- **OpenAI.** `OAI-SearchBot` "is used to surface websites in search results in ChatGPT's search features"; sites that block it won't appear in ChatGPT search answers. `GPTBot` is for training and is set separately. `ChatGPT-User` makes fetches that users ask for, and "is not used to determine whether content may appear in Search". A robots.txt change takes about 24 hours. ([OpenAI's crawlers](https://developers.openai.com/api/docs/bots))
- **Anthropic.** `ClaudeBot` collects content that could go into training. `Claude-SearchBot` "navigates the web to improve search result quality", and blocking it "may reduce your site's visibility and accuracy in user search results". `Claude-User` fetches pages for users' questions. ([Does Anthropic crawl data from the web?](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler))
- **Claude's search provider.** Anthropic's Trust Center lists Brave Search as a subprocessor, and Claude's web search tool took Brave search parameters in March 2025 ([Simon Willison, March 2025](https://simonwillison.net/2025/Mar/21/anthropic-used-brave)). Claude for Government's web search connector calls the Brave Search API ([Claude help center](https://support.claude.com/en/articles/14503775-mcp-web-search)). That it's the index behind commercial Claude's search is a reasonable inference, not confirmed.
- **Perplexity.** `PerplexityBot` "is designed to surface and link websites in search results on Perplexity" and isn't used for training. `Perplexity-User` fetches for users and "generally ignores robots.txt rules". ([Perplexity crawlers](https://docs.perplexity.ai/guides/bots))
- **ChatGPT search and Bing.** OpenAI has said Bing is one of the services ChatGPT search uses, and pages missing from Bing's index are unlikely to appear there. One article reported a move toward Google's index, which no other source confirmed. ([Yoast](https://yoast.com/chatgpt-search/), [Search Engine Land](https://searchengineland.com/chatgpt-search-microsoft-bing-seo-448019), both secondary)
- **IndexNow.** A key of 8 to 128 letters, digits and dashes, in a UTF-8 file `{key}.txt` at the host's root that holds the key alone. Then a GET to `/indexnow?url=…&key=…`, or a POST of up to 10,000 URLs, as JSON with `host`, `key` and `urlList`, to `api.indexnow.org/indexnow` or to one participating engine, which shares them with the rest: Bing, Yandex, Seznam, Naver, Yep and Amazon, and the Internet Archive in its list. Google doesn't take part. It answers 200 once it has received the URLs, 202 while it checks a new key, 400 to a malformed request, 403 when the key file doesn't hold the key, 422 to URLs of another host, and 429 to "Too Many Requests (potential Spam)". Submit URLs that were added, updated or removed, redirects and 404s too, but "Avoid submitting unchanged URLs", nor those that changed before you started using it. Each counts toward the site's crawl quota, and none is sure to be indexed. ([IndexNow documentation](https://www.indexnow.org/documentation), [FAQ](https://www.indexnow.org/faq), [participating engines](https://www.indexnow.org/searchengines.json))
- **Bing's guide to IndexNow** prefers a CMS's or a CDN's own IndexNow, such as Cloudflare's Crawler Hints, to calling the API, and has you check what arrived in Bing Webmaster Tools. ([Get started with IndexNow](https://www.bing.com/indexnow/getstarted))

## JavaScript

- Googlebot runs JavaScript in Chromium, after a render queue that "can take longer" than a few seconds, and Google still calls pre-rendering "a great idea" as "not all bots can run JavaScript" ([JavaScript SEO basics](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics)).
- "None of the major AI crawlers currently render JavaScript": GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot and PerplexityBot fetch script files but never run them. Gemini, through Googlebot, and AppleBot do ([Vercel and MERJ, December 2024](https://vercel.com/blog/the-rise-of-the-ai-crawler), measured). A November 2026 log study of one site saw OAI-SearchBot run scripts on about 1% of pages ([Tygart Media](https://tygartmedia.com/?p=28784), seen in search results only).
- Bingbot runs JavaScript, but Bing recommends serving pre-rendered HTML to be indexed predictably ([Bing Webmaster blog, 2018](https://blogs.bing.com/webmaster/october-2018/bingbot-Series-JavaScript,-Dynamic-Rendering,-and-Cloaking-Oh-My)).
- So anything that should be found goes in the HTML that's served, not only in what a script adds.

## Pages made from data

- Google's spam policies call it scaled content abuse when "many pages are generated for the primary purpose of manipulating search rankings and not helping users", and its helpful-content guide flags "extensive automation" and dates changed "when the content has not substantially changed" ([Spam policies](https://developers.google.com/search/docs/essentials/spam-policies), [Helpful content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content)).
- Duplicate content "is not a violation", but Google shows the copy it finds "the most complete and useful" ([Canonicalization](https://developers.google.com/search/docs/crawling-indexing/canonicalization)). Text that's also on GitHub needs something added to be the copy shown.
- A sitemap's `<lastmod>` counts only "if it's consistently and verifiably" accurate, and Google ignores `<priority>` and `<changefreq>`. It takes Atom feeds as sitemaps ([Build a sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)). Dates on a page are labelled, such as "Published", and match `datePublished` and `dateModified` ([Byline dates](https://developers.google.com/search/docs/appearance/publication-dates)).
- `SoftwareApplication` has `softwareVersion` (Text) and `releaseNotes` (Text or URL) ([schema.org](https://schema.org/SoftwareApplication)).
- I found no study of whether changelog pages bring search traffic.

## llms.txt

- An Ahrefs study of 137,210 domains' May 2026 logs found that 97% of llms.txt files got no requests at all. AI bots made 19.5% of the requests there were, and AI search bots 1.1%. GPTBot and Claude Code fetched them most. Ahrefs calls the files "largely decoration" for AI search. ([Ahrefs, June 2026](https://ahrefs.com/blog/llmstxt-study/))
- Google says an llms.txt neither helps nor hurts in Search, as Search ignores it ([Google's AI optimization guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)).

## How assistants choose what to name

All of these are preprints or vendor blogs, so take the numbers as signs, not facts.

- With specs held the same and only the brand changed, a model picked the name it recognized rather than the better product. ([Galaxy S26 Ultra audit, arXiv 2609.18729](https://arxiv.org/pdf/2609.18729), preprint)
- The brand named most often takes most answers: 76% in one study, which also found each lab's models favor its own assistant. ([Incumbent Advantage, arXiv 2606.17443](https://arxiv.org/html/2606.17443v1), preprint)
- Mentions across the sources a model draws on, the authority of those sources, and sentiment come up again and again as the factors. Earned mentions, such as reviews, comparisons and forum threads, count for more than a brand's own pages. ([Contently, Nov 2025](https://contently.com/2025/11/19/how-do-llms-decide-what-brands-to-mention-in-their-answers/), [Onely](https://www.onely.com/blog/how-chatgpt-decides-which-brands-to-recommend/), vendor blogs)

## GitHub

- Repository search reads only the name, description and topics by default. The README is searched with `in:readme`. ([Searching for repositories](https://docs.github.com/en/search-github/searching-on-github/searching-for-repositories))
- Topics: lowercase letters, numbers and hyphens, 50 characters or less, at most 20. Popular ones are browsable at github.com/topics, and featured topics are proposed in the github/explore repository. ([Classifying your repository with topics](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/classifying-your-repository-with-topics))
- Social preview: PNG, JPG or GIF under 1 MB, at least 640×320, 1280×640 best. ([Customizing your repository's social media preview](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/customizing-your-repositorys-social-media-preview))
- README: shown from `.github/`, the root or `docs/`, and cut off after 500 KiB. ([About READMEs](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes))
- The community profile checks for README, LICENSE, CONTRIBUTING, CODE_OF_CONDUCT, a security policy and issue templates. ([About community profiles](https://docs.github.com/en/communities/setting-up-your-project-for-healthy-contributions/about-community-profiles-for-public-repositories))
- One developer reported that topic pages lean heavily on stars, and that the repository's name is a strong signal. GitHub doesn't publish its ranking. ([DEV Community](https://dev.to/nakora/github-seo-5-lessons-learned-to-promote-your-project-5g5d), anecdotal)

## Launching

- Show HN is for "something you've made that other people can play with". Not for landing pages or sign-ups. ([Show HN guidelines](https://news.ycombinator.com/showhn.html))
- Guides recommend a plain title that says what the tool is, a first comment from the maker, Tuesday to Thursday, and staying in the thread for the first hour, and warn against voting rings. ([Lucas F. Costa](https://www.lucasfcosta.com/hn-launch), [Amplify Partners](https://www.amplifypartners.com/blog-posts/how-not-to-launch-your-developer-tool), opinion)

## The field Floqix is in

In December 2026, roundups of Claude Code GUIs and session managers named Anthropic's own desktop app (rebuilt around parallel sessions in April 2026), Nimbalyst, Opcode, CodePilot, CloudCLI, Orbit, ccplus, Gooey, Claude Squad and crystl. None named Floqix. ([Claude's blog](https://claude.com/blog/claude-code-desktop-redesign), [dev.to, "Best Claude Code GUI in 2026"](https://dev.to/stravukarl/best-claude-code-gui-in-2026-5-tools-compared-289i), [crystl](https://crystl.dev/blog/desktop-app-gui-multiple-claude-code-sessions/))
