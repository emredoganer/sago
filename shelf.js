// plak rafı: her göz bir Sagopa albümü, her sırt o albümde sample'lanan bir orijinal plak.
// sırta tıklayınca plak raftan çıkıp öne gelir; kapak Deezer'dan bağlantıyla yüklenir (indirilmez).
(() => {
  const root = document.getElementById("shelf");
  if (!root) return;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // eski plak sırtları: krem, kâğıt, gri, siyah, solmuş kırmızı/mavi/hardal/zeytin/kahve
  const SPINE = ["#d8cfbc", "#e6e0d2", "#b9b2a2", "#8d8a83", "#6a6660", "#3a3631", "#46413a", "#8a3d33", "#3f5468", "#a8843c", "#69684a", "#6b4a33", "#c9b48a", "#4a3b4f"];
  const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

  let covers = {};
  let byId = new Map();

  function spine(r) {
    const h = hash(`${r.artist}|${r.title}`);
    const w = 4 + (h % 4);                   // 4–7 px: LP sırtı ince
    const tall = 93 + ((h >>> 4) % 6);       // %93–98: kılıflar bölmeyi neredeyse doldurur
    const col = SPINE[(h >>> 8) % SPINE.length];
    const shade = ((h >>> 12) % 3) * 0.06;
    const band = (h >>> 16) % 4;             // bazı sırtlarda yazı bandı
    return `<button type="button" class="sp${band === 0 ? " band" : ""}" data-id="${r.id}" style="--w:${w}px;--h:${tall}%;--c:${col};--s:${shade}"
      aria-label="${esc(r.artist)} – ${esc(r.title)}" title="${esc(r.artist)} – ${esc(r.title)}"></button>`;
  }

  function build(data, albums) {
    byId = new Map(data.map((r) => [r.id, r]));
    const groups = new Map();
    for (const r of data) {
      if (!groups.has(r.album)) groups.set(r.album, { album: r.album, year: r.year || 9999, producer: !!r.producer, rows: [] });
      groups.get(r.album).rows.push(r);
    }
    const list = [...groups.values()].sort((a, b) => a.producer - b.producer || a.year - b.year || a.album.localeCompare(b.album, "tr"));
    // her bölme bir albüm; az plak varsa plaklar sol duvara yaslanır
    root.innerHTML = list.map((g) => {
      const n = g.rows.length;
      const lean = n >= 22 ? 0 : Math.min(16, (22 - n) * 0.9);
      return `<div class="cubby${g.producer ? " prod" : ""}" style="--lean:${lean.toFixed(1)}deg">
        <div class="rack">${g.rows.map(spine).join("")}</div>
        <span class="plate"><b>${esc(g.album)}</b>${g.year < 9999 ? `<i>${g.year}</i>` : ""}</span>
      </div>`;
    }).join("");
    document.getElementById("shelfNote").textContent = `${list.length} göz · ${data.length} plak`;
  }

  // öne gelen plak
  const stage = document.getElementById("shelfStage");
  function open(r, fromEl) {
    const c = covers[`${r.artist}|${r.title}`];
    const h = hash(`${r.artist}|${r.title}`);
    const col = SPINE[(h >>> 8) % SPINE.length];
    const sleeve = c?.cover
      ? `<img src="${esc(c.cover)}" alt="${esc(r.artist)} – ${esc(c.album || r.title)} kapağı" loading="eager" referrerpolicy="no-referrer">`
      : `<div class="blank" style="--c:${col}"><b>${esc(r.artist)}</b><span>${esc(r.title)}</span></div>`;
    stage.innerHTML = `
      <div class="pull" role="dialog" aria-modal="true" aria-label="${esc(r.artist)} – ${esc(r.title)}">
        <div class="jacket-wrap"><div class="disc" aria-hidden="true">${c?.cover ? `<img src="${esc(c.cover)}" alt="" referrerpolicy="no-referrer">` : ""}</div><div class="jacket">${sleeve}</div></div>
        <div class="pull-info">
          <p class="k">orijinal plak</p>
          <h3>${esc(r.title)}</h3>
          <p class="a">${esc(r.artist)}${r.origYear ? " · " + r.origYear : ""}</p>
          ${c?.album && c.album !== r.title ? `<p class="m">albüm: ${esc(c.album)}</p>` : ""}
          <p class="k">sagopa'da</p>
          <p class="t">${esc(r.track)} <span>· ${esc(r.album)}${r.year ? " · " + r.year : ""}</span></p>
          <div class="pull-act">
            <button type="button" class="pull-play" data-load="${r.id}">pikaplara koy</button>
            ${c?.link ? `<a href="${esc(c.link)}" target="_blank" rel="noopener">deezer'da aç</a>` : ""}
          </div>
          ${c?.cover ? `<p class="src">kapak: deezer</p>` : `<p class="src">kapak bulunamadı</p>`}
        </div>
        <button type="button" class="pull-x" aria-label="kapat">×</button>
      </div>`;
    // sırtın yerinden öne doğru açılsın
    if (fromEl) {
      const a = fromEl.getBoundingClientRect(), s = stage.getBoundingClientRect();
      stage.style.setProperty("--ox", `${a.left + a.width / 2 - s.left}px`);
      stage.style.setProperty("--oy", `${a.top + a.height / 2 - s.top}px`);
    }
    root.querySelectorAll(".sp.out").forEach((el) => el.classList.remove("out"));
    fromEl?.classList.add("out");
    stage.hidden = false;
    requestAnimationFrame(() => stage.classList.add("on"));
    stage.querySelector(".pull-x").focus({ preventScroll: true });
  }
  function close() {
    stage.classList.remove("on");
    root.querySelectorAll(".sp.out").forEach((el) => el.classList.remove("out"));
    setTimeout(() => { if (!stage.classList.contains("on")) { stage.hidden = true; stage.innerHTML = ""; } }, 260);
  }

  root.addEventListener("click", (e) => {
    const b = e.target.closest(".sp");
    if (b) open(byId.get(+b.dataset.id), b);
  });
  stage.addEventListener("click", (e) => {
    if (e.target === stage || e.target.closest(".pull-x")) return close();
    const p = e.target.closest("[data-load]");
    if (p && typeof loadRecord === "function") {
      const r = typeof recordById === "function" ? recordById(+p.dataset.load) : null;
      close();
      if (r) loadRecord(r);
    }
  });
  document.getElementById("shelfMore")?.addEventListener("click", () => document.getElementById("shelfWood").classList.add("open"));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && stage.classList.contains("on")) close(); });

  Promise.all([
    fetch("data/samples.json").then((r) => r.json()),
    fetch("data/covers.json").then((r) => (r.ok ? r.json() : {})).catch(() => ({})),
  ]).then(([d, c]) => { covers = c || {}; build(d); });
})();
