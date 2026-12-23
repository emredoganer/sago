// footer: büyük "sagopa kajmer" yazısının içinden sample'lar akar (bayrak · parça ← orijinal).
window.Footer = (() => {
  const flag = (cc) =>
    cc && /^[A-Z]{2}$/.test(cc) ? String.fromCodePoint(...[...cc].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65)) : "◦";
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const shuffle = (a, seed) => {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) {
      seed = (seed * 9301 + 49297) % 233280;
      const j = Math.floor((seed / 233280) * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  function build(data) {
    const box = document.getElementById("wordmark");
    if (!box) return;
    const W = 1400, H = 300, ROWS = 26, LH = H / ROWS;
    const items = data.filter((r) => !r.producer).map((r) =>
      `<tspan class="wm-flag">${flag(r.country)}</tspan> <tspan class="wm-track">${esc(r.track)}</tspan> <tspan class="wm-arrow">←</tspan> <tspan class="wm-orig">${esc(r.artist)}</tspan>`);
    let rows = "";
    for (let i = 0; i < ROWS; i++) {
      const line = shuffle(items, i * 97 + 13).slice(0, 40).join(`<tspan class="wm-sep">   ·   </tspan>`);
      const dur = 90 + ((i * 37) % 70);
      const dir = i % 2 ? "rev" : "fwd";
      rows += `<g class="wm-row ${dir}" style="animation-duration:${dur}s">
        <text x="0" y="${(i + 0.78) * LH}">${line}<tspan class="wm-sep">   ·   </tspan>${line}</text>
      </g>`;
    }
    box.innerHTML = `
<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
  <defs>
    <mask id="wm-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}">
      <rect width="${W}" height="${H}" fill="#000"/>
      <text class="wm-word" x="${W / 2}" y="${H * 0.83}" text-anchor="middle" textLength="${W - 20}" lengthAdjust="spacingAndGlyphs" fill="#fff">sagopa kajmer</text>
    </mask>
  </defs>
  <text class="wm-word wm-ghost" x="${W / 2}" y="${H * 0.83}" text-anchor="middle" textLength="${W - 20}" lengthAdjust="spacingAndGlyphs">sagopa kajmer</text>
  <g mask="url(#wm-mask)">${rows}</g>
</svg>`;

    const n = data.filter((r) => !r.producer);
    const countries = new Set(n.map((r) => r.country).filter(Boolean));
    document.getElementById("footStats").textContent =
      `${n.length} sample · ${n.filter((r) => r.verified).length} doğrulanmış${countries.size ? ` · ${countries.size} ülke` : ""}`;
  }

  return { build };
})();
