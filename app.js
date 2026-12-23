// sample defteri: veriyi data/samples.json'dan okur, albüm albüm listeler.
const REPO = "https://github.com/emredoganer/sagopa-samples";

const els = {
  q: document.getElementById("q"),
  onlyVerified: document.getElementById("onlyVerified"),
  withProducer: document.getElementById("withProducer"),
  toc: document.getElementById("toc"),
  albums: document.getElementById("albums"),
  stats: document.getElementById("stats"),
};
document.getElementById("issueLink").href = REPO + "/issues/new";

let DATA = [];

const fold = (s) =>
  (s || "")
    .toLocaleLowerCase("tr")
    .replace(/ı/g, "i")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

const slug = (s) => fold(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const ytId = (u) => (String(u || "").match(/(?:v=|youtu\.be\/)([\w-]{11})/) || [])[1] || null;
const ytSearch = (q) => "https://www.youtube.com/results?search_query=" + encodeURIComponent(q);
const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return "kaynak"; } };

function groupAlbums(rows) {
  const map = new Map();
  for (const r of rows) {
    if (!map.has(r.album)) map.set(r.album, { name: r.album, year: r.year, producer: r.producer, rows: [] });
    const a = map.get(r.album);
    a.rows.push(r);
    if (a.year == null && r.year != null) a.year = r.year;
    if (!r.producer) a.producer = false;
  }
  return [...map.values()].sort((a, b) => (a.year ?? 9999) - (b.year ?? 9999) || a.name.localeCompare(b.name, "tr"));
}

function filtered() {
  const q = fold(els.q.value.trim());
  return DATA.filter((r) => {
    if (els.onlyVerified.checked && !r.verified) return false;
    if (!els.withProducer.checked && r.producer) return false;
    if (!q) return true;
    return fold([r.track, r.artist, r.title, r.album].join(" ")).includes(q);
  });
}

function rowHtml(r) {
  const yr = r.origYear ? ` <span class="yr">(${esc(r.origYear)})</span>` : "";
  return `<li class="row" data-id="${r.id}">
    <button type="button" aria-expanded="false">
      <span class="track">${esc(r.track)}</span>
      <span class="badge ${r.verified ? "ok" : ""}">${r.verified ? "doğrulandı" : "iddia"}</span>
      <span class="orig"><span class="arrow">←</span>${esc(r.artist)} – ${esc(r.title)}${yr}</span>
    </button>
    <div class="detail"></div>
  </li>`;
}

function player(label, id) {
  return `<figure class="player"><figcaption>${esc(label)}</figcaption>
    <div class="frame"><button type="button" class="load" data-yt="${esc(id)}">▶ yükle ve dinle</button></div></figure>`;
}

function detailHtml(r) {
  const origId = r.ytOriginal || ytId(r.originalUrl);
  const cmpId = ytId(r.video);
  const links = [];
  links.push(`<a href="${esc(origId ? "https://www.youtube.com/watch?v=" + origId : ytSearch(r.artist + " " + r.title))}" target="_blank" rel="noopener">orijinali youtube'da ${origId ? "aç" : "ara"}</a>`);
  links.push(`<a href="${esc(ytSearch("Sagopa Kajmer " + r.track))}" target="_blank" rel="noopener">sagopa parçasını ara</a>`);
  if (r.type) links.push(`<span>tür: ${esc(r.type)}</span>`);
  r.sources.forEach((u, i) => links.push(`<a href="${esc(u)}" target="_blank" rel="noopener">kaynak ${i + 1} · ${esc(host(u))}</a>`));
  const issue = `${REPO}/issues/new?title=${encodeURIComponent("Düzeltme: " + r.track)}&body=${encodeURIComponent(`Kayıt #${r.id}\n${r.track} ← ${r.artist} – ${r.title}\n\nNe yanlış / eksik:\n`)}`;
  links.push(`<a href="${esc(issue)}" target="_blank" rel="noopener">yanlış mı?</a>`);

  const players = [];
  if (origId) players.push(player("orijinal", origId));
  if (cmpId) players.push(player("karşılaştırma videosu (hayran serisi)", cmpId));

  return `<div class="links">${links.join("")}</div>
    ${players.length ? `<div class="players">${players.join("")}</div>` : ""}
    ${cmpId && !origId ? `<p class="note">karşılaştırma videosu birden fazla parçayı ele alan bir bölüm; ilgili kısım videonun içinde.</p>` : ""}`;
}

function render() {
  const rows = filtered();
  const albums = groupAlbums(rows);
  const own = albums.filter((a) => !a.producer);
  const prod = albums.filter((a) => a.producer);

  const total = DATA.filter((r) => els.withProducer.checked || !r.producer);
  els.stats.textContent = `${total.length} kayıt · ${total.filter((r) => r.verified).length} doğrulanmış · ${groupAlbums(total).length} albüm`;

  const tocItem = (a) =>
    `<li><a href="#${slug(a.name)}"><span class="toc-year">${a.year ?? "—"}</span><span class="toc-name">${esc(a.name)}</span><span class="toc-count">${a.rows.length}</span></a></li>`;
  els.toc.innerHTML =
    own.map(tocItem).join("") +
    (prod.length ? `<li class="toc-sep">sagopa'nın prodüktör olduğu albümler</li>` + prod.map(tocItem).join("") : "");

  const albumHtml = (a) => `<section class="album" id="${slug(a.name)}">
      <div class="album-head"><span class="year">${a.year ?? "—"}</span><h2>${esc(a.name)}</h2>
      <span class="count">${a.rows.length} sample · ${a.rows.filter((r) => r.verified).length} doğrulanmış</span></div>
      <ul class="rows">${a.rows.map(rowHtml).join("")}</ul></section>`;

  els.albums.innerHTML = rows.length
    ? own.map(albumHtml).join("") +
      (prod.length ? `<h2 class="group-title">sagopa'nın prodüktör olduğu albümler</h2>` + prod.map(albumHtml).join("") : "")
    : `<p class="empty">bu aramayla eşleşen bir sample yok.</p>`;
}

els.albums.addEventListener("click", (e) => {
  const load = e.target.closest(".load");
  if (load) {
    load.parentElement.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(load.dataset.yt)}?autoplay=1" title="youtube oynatıcı" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe>`;
    return;
  }
  const btn = e.target.closest(".row > button");
  if (!btn) return;
  const li = btn.parentElement;
  const open = li.classList.toggle("open");
  btn.setAttribute("aria-expanded", open);
  const detail = li.querySelector(".detail");
  if (open && !detail.innerHTML) detail.innerHTML = detailHtml(DATA[li.dataset.id]);
});

let t;
els.q.addEventListener("input", () => { clearTimeout(t); t = setTimeout(render, 120); });
els.onlyVerified.addEventListener("change", render);
els.withProducer.addEventListener("change", render);

fetch("data/samples.json")
  .then((r) => r.json())
  .then((d) => { DATA = d; render(); })
  .catch(() => { els.albums.innerHTML = `<p class="empty">veri yüklenemedi.</p>`; });
