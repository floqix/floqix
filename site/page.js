// The hero's loop, the download button for the visitor's system, and links to the newest release.
(() => {
  const hero = document.querySelector('.hero');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  // The hero loops through one session's moment: waiting for you, Allow once lighting up,
  // then done. With reduced motion it holds on waiting.
  const LOOP = [['waiting', 4600], ['pressing', 1300], ['done', 4600]];
  let step = 0;
  let timer = 0;
  function show(state) {
    hero.dataset.state = state === 'pressing' ? 'waiting' : state;
    hero.toggleAttribute('data-press', state === 'pressing');
  }
  function next() {
    const [state, ms] = LOOP[step];
    show(state);
    step = (step + 1) % LOOP.length;
    timer = setTimeout(next, ms);
  }
  function start() {
    clearTimeout(timer);
    if (reduce.matches) { show('waiting'); return; }
    show('done');
    step = 0;
    timer = setTimeout(next, 2200);
  }
  if (hero) {
    reduce.addEventListener('change', start);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) clearTimeout(timer);
      else if (!reduce.matches) { clearTimeout(timer); timer = setTimeout(next, 1200); }
    });
    start();
  }

  // The primary button downloads the Windows installer. On a Mac or Linux it names
  // that system and goes to its downloads instead, where there's a choice to make.
  const get = document.getElementById('get');
  if (get) {
    const ua = navigator.userAgent;
    const platform = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || ua;
    const phone = /android|iphone|ipad|ipod/i.test(ua);
    const os = phone ? 'phone' : /mac/i.test(platform) ? 'mac' : /linux|x11/i.test(platform) ? 'linux' : 'win';
    if (os !== 'win') {
      const label = { mac: 'Download for macOS', linux: 'Download for Linux', phone: 'Download for your computer' }[os];
      get.querySelector('.get-label').textContent = label;
      get.querySelector('.logo-win').remove();
      get.removeAttribute('data-asset');
      get.href = os === 'mac' ? '#os-mac' : os === 'linux' ? '#os-linux' : '#download';
    }
  }

  // Point every download at the newest release's files, matched by how their names
  // end, so the links follow new releases. The links in the HTML are the fallback.
  const ENDINGS = {
    win: /-win-x64\.exe$/,
    macArm: /-mac-arm64\.dmg$/,
    macIntel: /-mac-x64\.dmg$/,
    deb: /-linux-amd64\.deb$/,
    appimage: /-linux-x86_64\.AppImage$/,
  };
  fetch('https://api.github.com/repos/floqix/floqix/releases/latest', { headers: { Accept: 'application/vnd.github+json' } })
    .then(response => (response.ok ? response.json() : null))
    .then(release => {
      if (!release || !Array.isArray(release.assets)) return;
      for (const link of document.querySelectorAll('[data-asset]')) {
        const ending = ENDINGS[link.dataset.asset];
        const asset = ending && release.assets.find(a => ending.test(a.name));
        if (asset) link.href = asset.browser_download_url;
      }
      const version = String(release.tag_name || '').replace(/^v/, '');
      if (version) for (const el of document.querySelectorAll('[data-version]')) el.textContent = 'Version ' + version;
      const date = new Date(release.published_at);
      if (!isNaN(date)) {
        const text = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
        for (const el of document.querySelectorAll('[data-release-date]')) el.textContent = text;
      }
      if (release.html_url) for (const el of document.querySelectorAll('[data-release-notes]')) el.href = release.html_url;
    })
    .catch(() => {});
})();
