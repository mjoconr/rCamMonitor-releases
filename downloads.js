(async function () {
  const prefix = "https://github.com/mjoconr/rCamMonitor-releases/releases/download/";
  try {
    const response = await fetch("https://api.github.com/repos/mjoconr/rCamMonitor-releases/releases/latest", {
      headers: { Accept: "application/vnd.github+json" },
      credentials: "omit"
    });
    if (!response.ok) return;
    const release = await response.json();
    const version = String(release.tag_name || "").replace(/^v/, "");
    if (!version || !Array.isArray(release.assets)) return;
    const platforms = [
      { id: "macos", name: "macOS", match: /\.dmg$/i, label: "Disk image for Intel Macs (x86_64)" },
      { id: "windows", name: "Windows", match: /(-setup\.exe|\.msi)$/i, label: "Installer for Windows" },
      { id: "linux", name: "Linux", match: /\.AppImage$/i, label: "AppImage for Linux" }
    ];
    for (const platform of platforms) {
      const card = document.getElementById("download-" + platform.id);
      if (!card) continue;
      const desc = document.createElement("p");
      const link = document.createElement("a");
      const asset = release.assets.find(a => platform.match.test(a.name) && String(a.browser_download_url).startsWith(prefix));
      link.className = "btn";
      if (asset) {
        const match = platform.id === "macos" ? asset.name.match(/_(aarch64|arm64|universal|x64)\.dmg$/i) : null;
        const labels = { aarch64: "Disk image for Apple silicon Macs", arm64: "Disk image for Apple silicon Macs", universal: "Disk image for macOS", x64: platform.label };
        desc.textContent = "Version " + version + ". " + (match ? labels[match[1].toLowerCase()] : platform.label) + ": ";
        const code = document.createElement("code");
        code.textContent = asset.name;
        desc.appendChild(code);
        desc.appendChild(document.createTextNode("."));
        link.href = asset.browser_download_url;
        link.textContent = "Download for " + platform.name;
      } else {
        desc.textContent = platform.label + ". Not available yet in version " + version + ".";
        link.href = "https://github.com/mjoconr/rCamMonitor-releases/releases/latest";
        link.textContent = "Check releases for " + platform.name;
      }
      const heading = card.querySelector("h2");
      card.replaceChildren(heading, desc, link);
    }
    const info = document.getElementById("release-info");
    if (info) {
      const a = info.querySelector("a");
      if (a) {
        a.href = "https://github.com/mjoconr/rCamMonitor-releases/releases/tag/" + encodeURIComponent(release.tag_name);
        a.textContent = "rCamMonitor " + release.tag_name;
      }
    }
  } catch (_) {
    // Keep the static download links if the release lookup fails.
  }
})();
