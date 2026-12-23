// iki pikap: A pikabında sagopa parçası, B pikabında orijinal. veri data/samples.json'dan gelir.
const REPO = "https://github.com/emredoganer/sagopa-samples";

const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fold = (s) => (s || "").toLocaleLowerCase("tr").replace(/ı/g, "i").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const fmt = (t) => { t = Math.max(0, Math.floor(t || 0)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`; };
const hue = (s) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 360; };
const labelColor = (s) => `hsl(${hue(s)} 38% 58%)`;
const sleeveColor = (s) => `hsl(${hue(s)} 30% 62%)`;

const spotify = (q) => "https://open.spotify.com/search/" + encodeURIComponent(q);
const ytSearch = (q) => "https://www.youtube.com/results?search_query=" + encodeURIComponent(q);
const ytm = (id) => "https://music.youtube.com/watch?v=" + id;
const yt = (id) => "https://www.youtube.com/watch?v=" + id;
const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return "kaynak"; } };

$("#issueLink").href = REPO + "/issues/new";

let DATA = [];
let current = null;
let openAlbum = null;

/* ---------- pikaplar ---------- */

const decks = {};
for (const key of ["a", "b"]) {
  const el = $(`.deck[data-deck="${key}"]`);
  decks[key] = {
    key, el,
    vinyl: $(".vinyl", el),
    platter: $(".platter", el),
    labelText: $(".label-text", el),
    title: $(".t-title", el),
    sub: $(".t-sub", el),
    time: $(".t-time", el),
    play: $(".play", el),
    cue: $(".cue", el),
    ext: $(".ext", el),
    player: null, ready: false, id: null,
    angle: 0, playing: false, scratching: false,
  };
}

let apiReady = false;
const pending = [];
window.onYouTubeIframeAPIReady = () => { apiReady = true; pending.splice(0).forEach((f) => f()); };
const whenApi = (f) => (apiReady ? f() : pending.push(f));

function loadDeck(d, id) {
  d.id = id;
  d.el.classList.toggle("loaded", !!id);
  d.play.disabled = d.cue.disabled = !id;
  setPlaying(d, false);
  if (!id) { if (d.player) d.player.stopVideo?.(); return; }
  whenApi(() => {
    if (d.player && d.ready) { d.player.cueVideoById(id); applyFader(); return; }
    if (d.player) return;
    d.player = new YT.Player(`yt-${d.key}`, {
      width: 200, height: 200, videoId: id,
      host: "https://www.youtube-nocookie.com",
      playerVars: { playsinline: 1, rel: 0, modestbranding: 1 },
      events: {
        onReady: () => { d.ready = true; if (d.id && d.id !== id) d.player.cueVideoById(d.id); applyFader(); },
        onStateChange: (e) => setPlaying(d, e.data === YT.PlayerState.PLAYING),
      },
    });
  });
}

function setPlaying(d, on) {
  d.playing = on;
  d.el.classList.toggle("playing", on);
  d.play.classList.toggle("on", on);
  d.play.textContent = on ? "durdur" : "başlat";
}

function toggle(d) {
  if (!d.ready || !d.id) return;
  d.playing ? d.player.pauseVideo() : d.player.playVideo();
}

for (const d of Object.values(decks)) {
  d.play.addEventListener("click", () => toggle(d));
  d.cue.addEventListener("click", () => { if (d.ready) d.player.seekTo(0, true); });
  d.platter.addEventListener("keydown", (e) => {
    if (e.key === " " || e.key === "Enter") { e.preventDefault(); toggle(d); }
    if (d.ready && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
      e.preventDefault();
      d.player.seekTo(d.player.getCurrentTime() + (e.key === "ArrowLeft" ? -5 : 5), true);
    }
  });
}

// plak dönüşü: 33⅓ devir = saniyede ~200°. çalarken döner, elle tutunca durur.
let last = performance.now();
function tick(now) {
  const dt = (now - last) / 1000;
  last = now;
  for (const d of Object.values(decks)) {
    if (d.playing && !d.scratching) d.angle += dt * 200;
    d.vinyl.style.transform = `rotate(${d.angle}deg)`;
    if (d.ready && d.id) d.time.textContent = fmt(d.player.getCurrentTime?.());
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

// scratch: plağı sürükleyince parça ileri/geri sarılır (bir tam tur ≈ 1.8 sn).
for (const d of Object.values(decks)) {
  let prev = null, wasPlaying = false, acc = 0, lastSeek = 0;
  const angleAt = (e) => {
    const r = d.platter.getBoundingClientRect();
    return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI;
  };
  d.platter.addEventListener("pointerdown", (e) => {
    if (!d.ready || !d.id) return;
    d.platter.setPointerCapture(e.pointerId);
    d.scratching = true;
    d.platter.classList.add("scratching");
    wasPlaying = d.playing;
    prev = angleAt(e);
    acc = 0;
  });
  d.platter.addEventListener("pointermove", (e) => {
    if (!d.scratching) return;
    const a = angleAt(e);
    let delta = a - prev;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    prev = a;
    d.angle += delta;
    acc += delta;
    const now = performance.now();
    if (now - lastSeek > 90 && Math.abs(acc) > 2) {
      d.player.seekTo(Math.max(0, d.player.getCurrentTime() + (acc / 360) * 1.8), true);
      acc = 0;
      lastSeek = now;
    }
  });
  const end = () => {
    if (!d.scratching) return;
    d.scratching = false;
    d.platter.classList.remove("scratching");
    if (wasPlaying) d.player.playVideo();
  };
  d.platter.addEventListener("pointerup", end);
  d.platter.addEventListener("pointercancel", end);
}

// crossfader: eşit güç eğrisi
const fader = $("#xfader");
function applyFader() {
  const x = fader.value / 100;
  const a = Math.round(Math.cos(x * Math.PI / 2) * 100);
  const b = Math.round(Math.sin(x * Math.PI / 2) * 100);
  if (decks.a.ready) decks.a.player.setVolume(a);
  if (decks.b.ready) decks.b.player.setVolume(b);
}
fader.addEventListener("input", applyFader);

$("#playBoth").addEventListener("click", () => {
  const ds = Object.values(decks).filter((d) => d.ready && d.id);
  const anyPlaying = ds.some((d) => d.playing);
  ds.forEach((d) => (anyPlaying ? d.player.pauseVideo() : d.player.playVideo()));
});

/* ---------- parça yükleme ---------- */

function linkSet(id, query) {
  const l = [];
  if (id) l.push(`<a href="${yt(id)}" target="_blank" rel="noopener">youtube</a>`, `<a href="${ytm(id)}" target="_blank" rel="noopener">youtube music</a>`);
  else l.push(`<a href="${esc(ytSearch(query))}" target="_blank" rel="noopener">youtube'da ara</a>`);
  l.push(`<a href="${esc(spotify(query))}" target="_blank" rel="noopener">spotify</a>`);
  return l.join("");
}

function loadRecord(r, { scroll = true } = {}) {
  current = r;
  const qA = `Sagopa Kajmer ${r.track}`;
  const qB = `${r.artist} ${r.title}`;

  const A = decks.a, B = decks.b;
  A.title.textContent = r.track;
  A.sub.textContent = `${r.album}${r.year ? " · " + r.year : ""}`;
  A.labelText.textContent = r.track;
  A.vinyl.style.setProperty("--label", labelColor(r.album));
  A.ext.innerHTML = linkSet(r.sagopaYt, qA);

  B.title.textContent = r.title;
  B.sub.textContent = r.artist + (r.origYear ? " · " + r.origYear : "");
  B.labelText.textContent = r.title;
  B.vinyl.style.setProperty("--label", labelColor(r.artist + r.title));
  B.ext.innerHTML = linkSet(r.origYt, qB);

  loadDeck(A, r.sagopaYt);
  loadDeck(B, r.origYt);
  $("#playBoth").disabled = !(r.sagopaYt || r.origYt);

  $(".lcd-album").textContent = r.album;
  $(".lcd-track").textContent = `${r.track} ← ${r.artist} – ${r.title}`;
  const flag = $(".lcd-flag");
  flag.textContent = r.verified ? "● doğrulandı" : "○ iddia, tek kaynak";
  flag.className = "lcd-flag" + (r.verified ? " ok" : "");

  const issue = `${REPO}/issues/new?title=${encodeURIComponent("Düzeltme: " + r.track)}&body=${encodeURIComponent(`Kayıt #${r.id}\n${r.track} ← ${r.artist} – ${r.title}\n\nNe yanlış / eksik (link ekleyin):\n`)}`;
  $("#sources").innerHTML =
    `<span class="lbl">kaynaklar</span>` +
    r.sources.map((u) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(host(u))}</a>`).join("") +
    `<a href="${esc(issue)}" target="_blank" rel="noopener">yanlış mı? bildir</a>`;

  document.querySelectorAll(".trow").forEach((el) => el.classList.toggle("active", +el.dataset.id === r.id));
  history.replaceState(null, "", "#" + r.id);
  if (scroll) document.querySelector(".console").scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ---------- kasa ---------- */

const q = $("#q"), onlyVerified = $("#onlyVerified"), withProducer = $("#withProducer");

function visible() {
  const s = fold(q.value.trim());
  return DATA.filter((r) =>
    (!onlyVerified.checked || r.verified) &&
    (withProducer.checked || !r.producer) &&
    (!s || fold(`${r.track} ${r.artist} ${r.title} ${r.album}`).includes(s)));
}

function albumsOf(rows) {
  const m = new Map();
  for (const r of rows) {
    if (!m.has(r.album)) m.set(r.album, { name: r.album, year: r.year, rows: [] });
    const a = m.get(r.album);
    a.rows.push(r);
    if (a.year == null) a.year = r.year;
  }
  return [...m.values()].sort((a, b) => (a.year ?? 9999) - (b.year ?? 9999) || a.name.localeCompare(b.name, "tr"));
}

function render() {
  const rows = visible();
  const albums = albumsOf(rows);
  const base = DATA.filter((r) => withProducer.checked || !r.producer);
  $("#stats").textContent = `${base.length} sample · ${base.filter((r) => r.verified).length} doğrulanmış`;

  if (!albums.some((a) => a.name === openAlbum)) openAlbum = albums[0]?.name ?? null;

  $("#sleeves").innerHTML = albums.map((a) => `
    <button type="button" class="sleeve" role="tab" aria-selected="${a.name === openAlbum}" data-album="${esc(a.name)}" style="--sleeve:${sleeveColor(a.name)}">
      <span class="s-year">${a.year ?? "—"}</span>
      <span class="s-name">${esc(a.name)}</span>
      <span class="s-count">${a.rows.length} sample</span>
    </button>`).join("");

  const album = albums.find((a) => a.name === openAlbum);
  $("#tracks").innerHTML = album
    ? `<div class="tracks-head"><h3>${esc(album.name)}</h3><span>${album.year ?? ""} · ${album.rows.length} sample</span></div>` +
      album.rows.map((r) => `
        <button type="button" class="trow ${current?.id === r.id ? "active" : ""}" data-id="${r.id}">
          <span class="r-track">${esc(r.track)}</span>
          <span class="r-orig">${esc(r.artist)} – ${esc(r.title)}</span>
          <span class="tag ${r.verified ? "ok" : ""}">${r.verified ? "doğrulandı" : "iddia"}</span>
        </button>`).join("")
    : `<p class="empty">bu aramayla eşleşen sample yok.</p>`;
}

$("#sleeves").addEventListener("click", (e) => {
  const b = e.target.closest(".sleeve");
  if (!b) return;
  openAlbum = b.dataset.album;
  render();
});
$("#tracks").addEventListener("click", (e) => {
  const b = e.target.closest(".trow");
  if (b) loadRecord(DATA[b.dataset.id]);
});
let deb;
q.addEventListener("input", () => { clearTimeout(deb); deb = setTimeout(render, 120); });
onlyVerified.addEventListener("change", render);
withProducer.addEventListener("change", render);

fetch("data/samples.json")
  .then((r) => r.json())
  .then((d) => {
    DATA = d;
    const fromHash = DATA[+location.hash.slice(1)];
    if (fromHash) { openAlbum = fromHash.album; if (fromHash.producer) withProducer.checked = true; }
    render();
    if (fromHash) loadRecord(fromHash, { scroll: false });
  })
  .catch(() => { $("#tracks").innerHTML = `<p class="empty">veri yüklenemedi.</p>`; });
