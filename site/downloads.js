// The download button for the visitor's operating system, and links to the latest
// release and its notes.
(() => {

  // The primary button downloads the Windows installer. On a Mac or Linux it names
  // that system and goes to its downloads instead, where there's a choice to make.
  const downloadButton = document.getElementById('download-button');
  if (downloadButton) {
    const userAgent = navigator.userAgent;
    const platform = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || userAgent;
    const phone = /android|iphone|ipad|ipod/i.test(userAgent);
    const os = phone ? 'phone' : /mac/i.test(platform) ? 'mac' : /linux|x11/i.test(platform) ? 'linux' : 'win';
    if (os !== 'win') {
      const label = { mac: 'Download for macOS', linux: 'Download for Linux', phone: 'Download for desktop' }[os];
      downloadButton.querySelector('.download-label').textContent = label;
      downloadButton.querySelector('.windows-mark').remove();
      downloadButton.removeAttribute('data-asset');
      downloadButton.href = os === 'mac' ? '#os-mac' : os === 'linux' ? '#os-linux' : '#download';
    }
  }

  // Point every download at the latest release's files, matched by how their names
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
        const file = ending && release.assets.find(asset => ending.test(asset.name));
        if (file) link.href = file.browser_download_url;
      }
      const version = String(release.tag_name || '').replace(/^v/, '');
      if (version) for (const element of document.querySelectorAll('[data-version]')) element.textContent = 'Version ' + version;
      const date = new Date(release.published_at);
      if (!isNaN(date)) {
        const text = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
        for (const element of document.querySelectorAll('[data-release-date]')) element.textContent = text;
      }
      if (release.tag_name) for (const link of document.querySelectorAll('[data-release-notes]')) link.setAttribute('href', 'releases/#' + release.tag_name);
    })
    .catch(() => {});
})();
