// Fills in the website's release notes from the releases on GitHub, as website.yml publishes
// the site (see "Release notes" in site/CLAUDE.md). Given a copy of site/, it writes into it:
//
// - releases/index.html: each version, newest first, with its summary from
//   releases/summaries.json and its pull requests, grouped by their labels;
// - releases/feed.xml: the same as an Atom feed;
// - sitemap.xml: the site's pages, the release notes dated by the newest version;
// - index.html: the newest version, its date and a link to its notes in the downloads, and
//   its softwareVersion and releaseNotes in the page's SoftwareApplication markup, so that
//   crawlers that run no JavaScript see them too, as downloads.js fills them in only in a browser.
//
// Run it with Node: node site/scripts/releaseNotes.mjs <copy of site/>. It reads the
// releases and pull requests from GitHub's API, with GITHUB_TOKEN or GH_TOKEN if one is set.
// If GitHub still doesn't answer after a few tries, it fails, and none of the pages are
// published, so floqix.com keeps those it has, rather than losing its release notes, feed
// and sitemap.

import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';

const REPOSITORY = 'floqix/floqix';
const SITE = 'https://floqix.com/';
const NOTES = `${SITE}releases/`;

// The groups, in the order the page shows them, each with the label a pull request takes to
// be in it (see .github/release.yml). A pull request with none of these labels goes in Other
// changes, and the script warns about it. Under the hood is folded.
const GROUPS = [
  { label: 'new', title: 'New' },
  { label: 'improved', title: 'Improved' },
  { label: 'fixed', title: 'Fixed' },
];
const UNDER_THE_HOOD = { label: 'under-the-hood', title: 'Under the hood' };
// Dependabot labels its own pull requests dependencies, which are under the hood too.
const DEPENDENCIES = 'dependencies';
const OTHER = { title: 'Other changes' };

// A line of GitHub's generated notes: "* Title by @someone in https://github.com/…/pull/12".
const PULL_REQUEST_LINE = /^\s*[*-]\s+(.+?)\s+by\s+@[\w-]+(?:\[bot\])?\s+in\s+https:\/\/github\.com\/[^/]+\/[^/]+\/pull\/(\d+)\s*$/;
const NEW_CONTRIBUTORS = /^#+\s*new contributors/i;

class GitHub {
  // How many times it asks for a page of a list before it gives up, and how many
  // milliseconds longer it waits before each new try: 2 seconds, then 4, 6 and 8.
  static TRIES = 5;
  static WAIT = 2000;

  constructor(token) {
    this.headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'floqix-website' };
    if (token) this.headers.Authorization = `Bearer ${token}`;
  }

  // Every page of a list from GitHub's REST API.
  async all(path) {
    const items = [];
    for (let page = 1; ; page++) {
      const batch = await this.page(`${path}${path.includes('?') ? '&' : '?'}per_page=100&page=${page}`);
      items.push(...batch);
      if (batch.length < 100) return items;
    }
  }

  // One page of a list, asked for again when GitHub can't be reached or answers with an
  // error, as most of those pass within seconds.
  async page(path) {
    for (let tries = 1; ; tries++) {
      try {
        const response = await fetch(`https://api.github.com/repos/${REPOSITORY}/${path}`, { headers: this.headers });
        if (!response.ok) throw new Error(`GitHub answered ${response.status} for ${path}`);
        return await response.json();
      } catch (error) {
        if (tries === GitHub.TRIES) throw error;
        await wait(tries * GitHub.WAIT);
      }
    }
  }

  // The published releases, newest first.
  async releases() {
    const releases = await this.all('releases');
    return releases
      .filter(release => !release.draft && !release.prerelease && release.published_at)
      .sort((a, b) => b.published_at.localeCompare(a.published_at));
  }

  // Each closed pull request's labels, by its number.
  async labels() {
    const labels = new Map();
    for (const pull of await this.all('pulls?state=closed')) labels.set(pull.number, pull.labels.map(label => label.name));
    return labels;
  }
}

class Text {
  static html(text) {
    return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  static date(iso) {
    return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  }

  static day(iso) {
    return iso.slice(0, 10);
  }
}

// One version: its tag, date, summary and pull requests, each in its group.
class Version {
  constructor(release, summary, labels) {
    this.tag = release.tag_name;
    this.number = this.tag.replace(/^v/, '');
    this.published = release.published_at;
    this.summary = summary;
    this.url = release.html_url;
    this.pulls = Version.pulls(release.body || '').map(pull => ({ ...pull, group: Version.group(labels.get(pull.number) || []) }));
  }

  // The pull requests GitHub's notes list, but for those under New contributors.
  static pulls(body) {
    const pulls = [];
    let welcoming = false;
    for (const line of body.split(/\r?\n/)) {
      if (line.startsWith('#')) {
        welcoming = NEW_CONTRIBUTORS.test(line);
        continue;
      }
      const match = PULL_REQUEST_LINE.exec(line);
      if (match && !welcoming) pulls.push({ title: match[1], number: Number(match[2]) });
    }
    return pulls;
  }

  static group(labels) {
    const group = [...GROUPS, UNDER_THE_HOOD].find(group => labels.includes(group.label));
    return group || (labels.includes(DEPENDENCIES) ? UNDER_THE_HOOD : OTHER);
  }

  in(group) {
    return this.pulls.filter(pull => pull.group === group);
  }
}

// The release notes page's part that changes with each version: the rail of versions, the
// menu that takes its place on narrow screens, and the versions.
class NotesPage {
  static versions(versions) {
    const rail = versions.map((version, i) =>
      `<a href="#${version.tag}"${i === 0 ? ' aria-current="true"' : ''}>${version.tag}<small>${Text.date(version.published).replace(/ \d{4}$/, '')}</small></a>`).join('');
    const options = versions.map(version => `<option value="${version.tag}">${version.tag}</option>`).join('');
    return `<nav class="release-rail" aria-label="Versions">${rail}<a class="release-feed" href="feed.xml">Atom feed</a></nav>
        <div class="release-list">
          <label class="release-jump" hidden>Version <select>${options}</select></label>
${versions.map((version, i) => NotesPage.version(version, i === 0)).join('\n')}
        </div>`;
  }

  static version(version, latest) {
    const groups = GROUPS.concat(OTHER).map(group => NotesPage.group(group, version.in(group))).join('');
    const under = version.in(UNDER_THE_HOOD);
    return `          <section class="release" id="${version.tag}" aria-labelledby="${version.tag}-title">
            <div class="release-head">
              <h2 id="${version.tag}-title"><a href="#${version.tag}">Floqix ${version.tag}</a></h2>
              <p class="release-date">${latest ? 'Latest · ' : ''}Released <time datetime="${Text.day(version.published)}">${Text.date(version.published)}</time></p>
              <button class="copy-link" type="button" data-version="${version.tag}" hidden>Copy link</button>
            </div>
            ${version.summary ? `<p class="release-summary">${Text.html(version.summary)}</p>` : ''}
            ${groups}${under.length ? `<details class="release-under-the-hood">
              <summary>${UNDER_THE_HOOD.title} <span>${under.length}</span></summary>
              <ul>${under.map(NotesPage.pull).join('')}</ul>
              <p><a href="${version.url}">${version.tag} on GitHub</a></p>
            </details>` : ''}
          </section>`;
  }

  static group(group, pulls) {
    if (!pulls.length) return '';
    return `<section class="release-group"><h3>${group.title} <span>${pulls.length}</span></h3><ul>${pulls.map(NotesPage.pull).join('')}</ul></section>`;
  }

  static pull(pull) {
    return `<li><span>${Text.html(pull.title)}</span><a href="https://github.com/${REPOSITORY}/pull/${pull.number}" aria-label="Pull request ${pull.number}">#${pull.number}</a></li>`;
  }
}

class Feed {
  static atom(versions) {
    const entries = versions.map(version => {
      const list = GROUPS.concat(OTHER).map(group => version.in(group)).flat()
        .map(pull => `<li>${Text.html(pull.title)} (<a href="https://github.com/${REPOSITORY}/pull/${pull.number}">#${pull.number}</a>)</li>`).join('');
      const content = `${version.summary ? `<p>${Text.html(version.summary)}</p>` : ''}${list ? `<ul>${list}</ul>` : ''}`;
      return `  <entry>
    <title>Floqix ${version.tag}</title>
    <link href="${NOTES}#${version.tag}"/>
    <id>${NOTES}#${version.tag}</id>
    <updated>${version.published}</updated>
    ${version.summary ? `<summary>${Text.html(version.summary)}</summary>` : ''}
    <content type="html">${Text.html(content)}</content>
  </entry>`;
    }).join('\n');
    return `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>Floqix release notes</title>
  <subtitle>What's new in each version of Floqix, the desktop app that runs Claude Code on your local machine, in a container, or on an SSH host.</subtitle>
  <link href="${NOTES}"/>
  <link rel="self" href="${NOTES}feed.xml"/>
  <id>${NOTES}</id>
  <updated>${versions[0].published}</updated>
  <author><name>Floqix</name></author>
${entries}
</feed>
`;
  }
}

class Sitemap {
  static xml(latest) {
    return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${SITE}</loc></url>
  <url><loc>${NOTES}</loc><lastmod>${Text.day(latest.published)}</lastmod></url>
</urlset>
`;
  }
}

// The home page's parts that name the newest version.
class HomePage {
  static withVersion(html, latest) {
    const marked = html
      .replaceAll('<span data-version>Latest release</span>', `<span data-version>Version ${latest.number}</span>`)
      .replaceAll('<span data-release-date></span>', `<span data-release-date>${Text.date(latest.published)}</span>`)
      .replaceAll('href="releases/" data-release-notes', `href="releases/#${latest.tag}" data-release-notes`);
    return marked.replace(/(<script type="application\/ld\+json" id="software">)([\s\S]*?)(<\/script>)/, (all, open, json, close) => {
      const software = JSON.parse(json);
      software.softwareVersion = latest.number;
      software.releaseNotes = `${NOTES}#${latest.tag}`;
      return `${open}${JSON.stringify(software)}${close}`;
    });
  }
}

class ReleaseNotes {
  static async write(folder) {
    const summaries = JSON.parse(await readFile(new URL('../releases/summaries.json', import.meta.url), 'utf8'));
    const github = new GitHub(process.env.GITHUB_TOKEN || process.env.GH_TOKEN);
    let releases, labels;
    try {
      [releases, labels] = await Promise.all([github.releases(), github.labels()]);
      if (!releases.length) throw new Error('it listed no releases');
    } catch (error) {
      console.error(`::error::The release notes weren't filled in, as GitHub couldn't be read: ${error.message}`);
      process.exitCode = 1;
      return;
    }
    const versions = releases.map(release => new Version(release, summaries[release.tag_name], labels));
    ReleaseNotes.warn(versions);

    const page = join(folder, 'releases', 'index.html');
    const html = await readFile(page, 'utf8');
    await writeFile(page, html
      .replace(/<!-- versions -->[\s\S]*?<!-- \/versions -->/, NotesPage.versions(versions))
      .replace(/<!-- updated -->[\s\S]*?<!-- \/updated -->/, `Last updated <time datetime="${Text.day(versions[0].published)}">${Text.date(versions[0].published)}</time>`));
    await writeFile(join(folder, 'releases', 'feed.xml'), Feed.atom(versions));
    await writeFile(join(folder, 'sitemap.xml'), Sitemap.xml(versions[0]));
    const home = join(folder, 'index.html');
    await writeFile(home, HomePage.withVersion(await readFile(home, 'utf8'), versions[0]));
    console.log(`Filled in the release notes of ${versions.length} versions, newest ${versions[0].tag}.`);
  }

  static warn(versions) {
    for (const version of versions) {
      if (!version.summary) console.warn(`::warning::${version.tag} has no summary in site/releases/summaries.json.`);
      for (const pull of version.in(OTHER)) console.warn(`::warning::#${pull.number} in ${version.tag} has no release notes label (new, improved, fixed or under-the-hood).`);
    }
  }
}

const folder = process.argv[2];
if (!folder) {
  console.error('Usage: node site/scripts/releaseNotes.mjs <copy of site/>');
  process.exit(2);
}
await ReleaseNotes.write(folder);
