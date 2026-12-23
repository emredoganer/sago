// iki pikap: A pikabında sagopa parçası, B pikabında orijinal. veri data/samples.json'dan gelir.
const REPO = "https://github.com/emredoganer/sago";

const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fold = (s) => (s || "").toLocaleLowerCase("tr").replace(/ı/g, "i").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const fmt = (t) => { t = Math.max(0, Math.floor(t || 0)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`; };
const hue = (s) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 360; };
const sleeveColor = (s) => `hsl(${hue(s)} 30% 62%)`;

const spotify = (q) => "https://open.spotify.com/search/" + encodeURIComponent(q);
const ytSearch = (q) => "https://www.youtube.com/results?search_query=" + encodeURIComponent(q);
const ytm = (id) => "https://music.youtube.com/watch?v=" + id;
const yt = (id) => "https://www.youtube.com/watch?v=" + id;
const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return "kaynak"; } };
const typeLabel = (t) => ({ "film dialogue": "film diyaloğu", "film müziği": "film müziği", "oyun müziği": "oyun müziği" }[t] || t || "");
const alsoOnText = (s) => (s || "").split(";").map((x) => x.trim()).filter(Boolean).join(" · ");
const perfOf = (r) => (r.performer && r.performer !== "Sagopa Kajmer" ? r.performer : "");
const recordById = (id) => DATA.find((r) => r.id === id) || null;
function recordFromHash() {
  const h = location.hash.slice(1);
  return /^\d+$/.test(h) ? recordById(+h) : null;
}
function recordUrl(r) {
  return location.href.split("#")[0] + "#" + r.id;
}
function shareText(r) {
  return `${r.track} ← ${r.artist} – ${r.title}`;
}

$("#issueLink").href = REPO + "/issues/new";
document.querySelectorAll(".repo-link").forEach((l) => (l.href = REPO));

let DATA = [];
let current = null;
let openAlbum = null;

/* ---------- pikaplar ---------- */

const decks = {};
for (const key of ["a", "b"]) {
  const el = $(`.deck[data-deck="${key}"]`);
  $(".deck-art", el).innerHTML = DeckSVG.build("d" + key, key.toUpperCase());
  decks[key] = {
    key, el,
    spin: $(".spin", el),
    arm: $(".arm", el),
    hit: $(".platter-hit", el),
    labelDisc: $(".label-disc", el),
    inkNoise: $(".ink-noise", el),
    inkNoise2: $(".ink-noise2", el),
    inkColor: $(".ink-color", el),
    inkColor2: $(".ink-color2", el),
    start: $(".start", el),
    cueBtn: $(".cue", el),
    rpmBtns: [...el.querySelectorAll(".rpm")],
    thumb: $(".pitch-thumb", el),
    title: $(".t-title", el),
    sub: $(".t-sub", el),
    time: $(".t-time", el),
    ext: $(".ext", el),
    player: null, ready: false, id: null,
    angle: 0, vel: 0, playing: false, scratching: false,
    rpm: 33, pitch: 0, armAngle: 0,
  };
}

let apiReady = false;
const pending = [];
window.onYouTubeIframeAPIReady = () => { apiReady = true; pending.splice(0).forEach((f) => f()); };
const whenApi = (f) => (apiReady ? f() : pending.push(f));

function loadDeck(d, id) {
  d.id = id;
  d.el.querySelector(".monitor-empty").textContent = id ? "yükleniyor" : "bu parçanın videosu bulunamadı · aşağıdaki linklerden ara";
  d.el.classList.toggle("loaded", !!id);
  setPlaying(d, false);
  if (!id) { d.player?.stopVideo?.(); return; }
  whenApi(() => {
    if (d.player && d.ready) { d.player.cueVideoById(id); applyRate(d); applyFader(); return; }
    if (d.player) return;
    d.player = new YT.Player(`yt-${d.key}`, {
      width: 200, height: 200, videoId: id,
      host: "https://www.youtube-nocookie.com",
      playerVars: { playsinline: 1, rel: 0, modestbranding: 1 },
      events: {
        onReady: () => { d.ready = true; if (d.id && d.id !== id) d.player.cueVideoById(d.id); applyRate(d); applyFader(); },
        onStateChange: (e) => setPlaying(d, e.data === YT.PlayerState.PLAYING),
        // gömülmeye kapalı ya da kaldırılmış video: pikabı boşalt, linki göster
        onError: () => {
          d.el.classList.remove("loaded");
          d.id = null;
          setPlaying(d, false);
          d.el.querySelector(".monitor-empty").textContent = "bu video burada çalmıyor";
        },
      },
    });
  });
}

function setPlaying(d, on) {
  d.playing = on;
  d.el.classList.toggle("playing", on);
}

function toggle(d) {
  if (!d.ready || !d.id) return;
  d.playing ? d.player.pauseVideo() : d.player.playVideo();
}

// 33/45 ve pitch, YouTube'un hız ayarına bağlanır (desteklediği en yakın hıza yuvarlanır).
function applyRate(d) {
  d.rpmBtns.forEach((b) => b.classList.toggle("on", +b.dataset.rpm === d.rpm));
  const rate = (d.rpm === 45 ? 45 / 33.333 : 1) * (1 + d.pitch / 100);
  if (d.ready) {
    const avail = d.player.getAvailablePlaybackRates?.() || [1];
    const lo = Math.min(...avail), hi = Math.max(...avail);
    d.player.setPlaybackRate(Math.min(hi, Math.max(lo, Math.round(rate * 20) / 20)));
  }
}

function setPitch(d, v) {
  d.pitch = Math.max(-8, Math.min(8, Math.round(v * 2) / 2));
  d.thumb.setAttribute("transform", `translate(0 ${(-d.pitch / 8) * 92})`);
  d.thumb.setAttribute("aria-valuenow", d.pitch);
  applyRate(d);
}

const press = (g, f) => {
  g.addEventListener("click", f);
  g.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); f(); } });
};

// svg içinde imleç konumu (viewBox birimleri)
function svgPoint(svg, e) {
  const pt = svg.createSVGPoint();
  pt.x = e.clientX; pt.y = e.clientY;
  return pt.matrixTransform(svg.getScreenCTM().inverse());
}

for (const d of Object.values(decks)) {
  press(d.start, () => toggle(d));
  press(d.cueBtn, () => {
    if (!d.ready) return;
    d.cueBtn.classList.add("down");
    d.player.seekTo(0, true);
    setTimeout(() => d.cueBtn.classList.remove("down"), 450);
  });
  d.rpmBtns.forEach((b) => press(b, () => { d.rpm = +b.dataset.rpm; applyRate(d); }));

  // pitch sürgüsü
  const svg = $(".deck-svg", d.el);
  d.thumb.addEventListener("pointerdown", (e) => {
    d.thumb.setPointerCapture(e.pointerId);
    const move = (ev) => setPitch(d, ((328 - svgPoint(svg, ev).y) / 92) * 8);
    const up = () => { d.thumb.removeEventListener("pointermove", move); d.thumb.removeEventListener("pointerup", up); };
    d.thumb.addEventListener("pointermove", move);
    d.thumb.addEventListener("pointerup", up);
  });
  d.thumb.addEventListener("dblclick", () => setPitch(d, 0));
  d.thumb.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp") { e.preventDefault(); setPitch(d, d.pitch + 0.5); }
    if (e.key === "ArrowDown") { e.preventDefault(); setPitch(d, d.pitch - 0.5); }
  });

  // scratch: plağı sürükleyince parça ileri/geri sarılır (bir tur ≈ 1.8 sn).
  let prev = null, wasPlaying = false, acc = 0, lastSeek = 0;
  const angleAt = (e) => { const p = svgPoint(svg, e); return Math.atan2(p.y - 240, p.x - 250) * 180 / Math.PI; };
  d.hit.addEventListener("pointerdown", (e) => {
    if (!d.ready || !d.id) return;
    d.hit.setPointerCapture(e.pointerId);
    d.scratching = true;
    d.el.classList.add("scratching");
    wasPlaying = d.playing;
    prev = angleAt(e);
    acc = 0;
    d.vel = 0;
  });
  d.hit.addEventListener("pointermove", (e) => {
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
    d.el.classList.remove("scratching");
    if (wasPlaying) d.player.playVideo();
  };
  d.hit.addEventListener("pointerup", end);
  d.hit.addEventListener("pointercancel", end);
}

// her karede: tabla ataletle hızlanır/yavaşlar, ton kolu parça ilerledikçe içe kayar.
let last = performance.now();
function tick(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  for (const d of Object.values(decks)) {
    const target = d.playing ? (d.rpm === 45 ? 270 : 200) * (1 + d.pitch / 100) : 0;
    if (!d.scratching) {
      d.vel += (target - d.vel) * Math.min(1, dt * (d.playing ? 2.2 : 1.4));
      d.angle += d.vel * dt;
      if (!d.playing && Math.abs(d.vel) < 0.05) d.vel = 0; // durunca tabla tam dursun
    }
    // yalnızca değişince yaz: boşta her karede stil yazmak sayfayı sürekli yeniden çizdiriyordu
    const rot = d.angle.toFixed(2);
    if (rot !== d.rot) { d.rot = rot; d.spin.style.transform = `rotate(${rot}deg)`; }

    let arm = 0;
    if (d.id) {
      const t = d.ready ? d.player.getCurrentTime?.() || 0 : 0;
      const dur = d.ready ? d.player.getDuration?.() || 0 : 0;
      arm = 31 + (dur ? Math.min(1, t / dur) : 0) * 21;
      const txt = fmt(t);
      if (txt !== d.timeTxt) { d.timeTxt = txt; d.time.textContent = txt; }
    }
    if (Math.abs(arm - d.armAngle) > 0.05) {
      d.armAngle = arm;
      d.arm.style.transform = `rotate(${arm.toFixed(2)}deg)`;
    }
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

// ses göstergeleri (12 segment)
const meters = {};
for (const ch of ["a", "b"]) {
  const bar = document.querySelector(`.meter[data-ch="${ch}"] .meter-bar`);
  bar.innerHTML = "<i></i>".repeat(12);
  meters[ch] = [...bar.children];
}
let vuT = 0;
function vu(now) {
  if (now - vuT > 70) {
    vuT = now;
    const x = fader.value / 100;
    const gain = { a: Math.cos(x * Math.PI / 2), b: Math.sin(x * Math.PI / 2) };
    for (const ch of ["a", "b"]) {
      const d = decks[ch];
      const lvl = d.playing ? gain[ch] * (0.62 + Math.random() * 0.38) : 0;
      const n = Math.round(lvl * 12);
      meters[ch].forEach((seg, i) => {
        const c = i < n ? (i >= 10 ? "on hot" : i >= 8 ? "on warm" : "on") : "";
        if (seg.className !== c) seg.className = c;
      });
    }
  }
  requestAnimationFrame(vu);
}

// crossfader: eşit güç eğrisi
const fader = $("#xfader");
function applyFader() {
  const x = fader.value / 100;
  if (decks.a.ready) decks.a.player.setVolume(Math.round(Math.cos(x * Math.PI / 2) * 100));
  if (decks.b.ready) decks.b.player.setVolume(Math.round(Math.sin(x * Math.PI / 2) * 100));
}
fader.addEventListener("input", applyFader);
requestAnimationFrame(vu);

$("#playBoth").addEventListener("click", () => {
  const ds = Object.values(decks).filter((d) => d.ready && d.id);
  const anyPlaying = ds.some((d) => d.playing);
  ds.forEach((d) => (anyPlaying ? d.player.pauseVideo() : d.player.playVideo()));
});
Object.values(decks).forEach((d) => { setPitch(d, 0); });

/* ---------- parça yükleme ---------- */

function linkSet(id, query, extra = "") {
  const l = [];
  if (id) l.push(`<a href="${yt(id)}" target="_blank" rel="noopener">youtube</a>`, `<a href="${ytm(id)}" target="_blank" rel="noopener">youtube music</a>`);
  else l.push(`<a href="${esc(ytSearch(query))}" target="_blank" rel="noopener">youtube'da ara</a>`);
  l.push(`<a href="${esc(spotify(query))}" target="_blank" rel="noopener">spotify</a>`);
  return l.join("") + extra;
}

// etiket: başlığa göre tohumlanmış soyut desen (gerçek plaklardaki gibi yazısız)
function setLabel(d, seedText, paper, ink, accent) {
  const h = hue(seedText);
  d.labelDisc.setAttribute("fill", paper);
  d.inkNoise.setAttribute("seed", (h % 97) + 1);
  d.inkNoise.setAttribute("baseFrequency", (0.022 + (h % 7) * 0.004).toFixed(3));
  d.inkNoise2.setAttribute("seed", (h % 53) + 3);
  const rgb = (c) => c.map((v) => (v / 255).toFixed(3));
  const [ir, ig, ib] = rgb(ink), [ar, ag, ab] = rgb(accent);
  d.inkColor.setAttribute("values", `0 0 0 0 ${ir}  0 0 0 0 ${ig}  0 0 0 0 ${ib}  3.4 0 0 0 -1.55`);
  d.inkColor2.setAttribute("values", `0 0 0 0 ${ar}  0 0 0 0 ${ag}  0 0 0 0 ${ab}  0 0 0 4 -1.7`);
}
// albüme göre kâğıt ve mürekkep renkleri: sakin, baskı hissi veren tonlar
function palette(s) {
  const h = hue(s);
  const papers = ["#e8e2d3", "#ddd6c6", "#efe9dc", "#d9d2c0", "#e4ddd0"];
  const inks = [[24, 24, 26], [38, 30, 28], [22, 30, 38], [40, 26, 24]];
  const accents = [[42, 120, 160], [176, 70, 48], [196, 150, 60], [70, 110, 80], [120, 70, 130]];
  return [papers[h % papers.length], inks[(h >> 3) % inks.length], accents[(h >> 5) % accents.length]];
}

function loadRecord(r, { scroll = true, hash = true } = {}) {
  current = r;
  const qA = `Sagopa Kajmer ${r.track}`;
  const qB = `${r.artist} ${r.title}`;

  const A = decks.a, B = decks.b;
  A.title.textContent = r.track;
  A.sub.textContent = [r.album, r.year, perfOf(r)].filter(Boolean).join(" · ");
  setLabel(A, r.album + r.track, ...palette(r.album));
  A.ext.innerHTML = linkSet(r.sagopaYt, qA,
    (r.instYt ? `<a href="${yt(r.instYt)}" target="_blank" rel="noopener">enstrümantal</a>` : "") +
    (r.official ? `<span class="official">resmî kanal</span>` : ""));

  B.title.textContent = r.title;
  B.sub.textContent = [r.artist, r.origYear, typeLabel(r.type)].filter(Boolean).join(" · ");
  setLabel(B, r.artist + r.title, ...palette(r.artist));
  B.ext.innerHTML = linkSet(r.origYt, qB);

  loadDeck(A, r.sagopaYt);
  loadDeck(B, r.origYt);
  $("#playBoth").disabled = !(r.sagopaYt || r.origYt);

  $("#lcdAlbum").textContent = `${r.album}${r.year ? " · " + r.year : ""}`;
  $("#lcdA").textContent = r.track;
  $("#lcdB").textContent = r.title;
  $("#lcdBArtist").textContent = [r.artist, r.origYear, typeLabel(r.type)].filter(Boolean).join(" · ");
  const meta = [perfOf(r), r.alsoOn ? "ayrıca: " + alsoOnText(r.alsoOn) : ""].filter(Boolean);
  $("#lcdMetaRow").hidden = !meta.length;
  $("#lcdMeta").textContent = meta.join(" · ");

  const issue = `${REPO}/issues/new?template=duzeltme.yml&title=${encodeURIComponent("[düzeltme] " + r.track)}&record=${encodeURIComponent(`#${r.id} · ${r.track} ← ${r.artist} – ${r.title}`)}`;
  $("#sources").innerHTML =
    `<span class="lbl">kaynaklar</span>` +
    r.sources.map((u, i) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(host(u))}${r.sources.filter((v) => host(v) === host(u)).length > 1 ? ` ${r.sources.slice(0, i + 1).filter((v) => host(v) === host(u)).length}` : ""}</a>`).join("") +
    `<a href="${esc(issue)}" target="_blank" rel="noopener">yanlış mı? bildir</a>`;

  const url = recordUrl(r);
  $("#shareRow").hidden = false;
  $("#copyLink").dataset.id = r.id;
  $("#shareX").href = "https://x.com/intent/tweet?text=" + encodeURIComponent(shareText(r)) + "&url=" + encodeURIComponent(url);
  $("#shareStatus").textContent = "";

  document.querySelectorAll(".trow").forEach((el) => el.classList.toggle("active", +el.dataset.id === r.id));
  if (hash) history.replaceState(null, "", "#" + r.id);
  if (scroll) document.querySelector(".console").scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ---------- kasa ---------- */

const q = $("#q"), onlyVerified = $("#onlyVerified"), withProducer = $("#withProducer"), typeFilter = $("#typeFilter");

// harita/tür seçimi
window.FACET = {};
const trRegion = new Intl.DisplayNames(["tr"], { type: "region" });
function setFacet(f) {
  // her anahtar (ülke, tür) kendi başına açılıp kapanır; ikisi birlikte süzer
  const F = { ...window.FACET };
  for (const [k, v] of Object.entries(f)) F[k] === v ? delete F[k] : (F[k] = v);
  window.FACET = F;
  openAlbum = null;
  render();
}
window.setFacet = setFacet;
function clearFacet(k) {
  const F = { ...window.FACET };
  k === "all" ? Object.keys(F).forEach((x) => delete F[x]) : delete F[k];
  window.FACET = F;
  openAlbum = null;
  render();
}
const flagOf = (cc) => String.fromCodePoint(...[...cc].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
function chipsHtml() {
  const F = window.FACET, out = [];
  if (F.country) out.push(`<span class="chip">${flagOf(F.country)} ${esc((window.regionName ? window.regionName(F.country) : trRegion.of(F.country)).toLocaleLowerCase("tr"))}<button type="button" data-clear="country" aria-label="ülke filtresini kaldır">×</button></span>`);
  if (F.genre) out.push(`<span class="chip">${esc(F.genre)}<button type="button" data-clear="genre" aria-label="tür filtresini kaldır">×</button></span>`);
  if (out.length > 1) out.push(`<button type="button" class="chip-clear" data-clear="all">hepsini temizle</button>`);
  return out.join("");
}
document.addEventListener("click", (e) => {
  const c = e.target.closest("[data-clear]");
  if (c) return clearFacet(c.dataset.clear);
  const copy = e.target.closest("[data-copy]");
  if (copy) {
    e.preventDefault();
    e.stopPropagation();
    return copyRecordLink(+copy.dataset.copy, copy);
  }
  // dar ekranda gizli kalan ülke/sample satırlarını aç
  const more = e.target.closest("[data-more]");
  if (more) { more.parentElement.classList.add("open"); more.remove(); return; }
  const h = e.target.closest(".hit-row");
  if (h) return loadRecord(recordById(+h.dataset.id));
  const b = e.target.closest(".bar, .gchip");
  if (!b) return;
  if (b.dataset.country) setFacet({ country: b.dataset.country });
  if (b.dataset.genre) setFacet({ genre: b.dataset.genre });
});

function visible(useFacet = true) {
  const s = fold(q.value.trim());
  const F = window.FACET;
  return DATA.filter((r) =>
    (!useFacet || !F.country || r.country === F.country) &&
    (!useFacet || !F.genre || (r.genres || []).includes(F.genre)) &&
    (!onlyVerified.checked || r.verified) &&
    (withProducer.checked || !r.producer) &&
    (!typeFilter.value || r.type === typeFilter.value) &&
    (!s || fold(`${r.track} ${r.performer || ""} ${r.artist} ${r.title} ${r.album} ${r.alsoOn || ""} ${r.origYear || ""} ${typeLabel(r.type)}`).includes(s)));
}

// Wikipedia diskografisinde olup henüz sample'ı bilinmeyen albümler (data/albums.json)
let EXTRA_ALBUMS = [];
const filtering = () => q.value.trim() || onlyVerified.checked || typeFilter.value || Object.keys(window.FACET || {}).length;

function albumsOf(rows) {
  const m = new Map();
  if (!filtering()) for (const x of EXTRA_ALBUMS) m.set(x.name, { name: x.name, year: x.year, type: x.type, rows: [] });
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
  window.Atlas?.update(visible(false), rows);
  const ch = chipsHtml();
  if (ch !== $("#atlasChips").innerHTML) $("#atlasChips").innerHTML = $("#crateChips").innerHTML = ch;
  const albums = albumsOf(rows);
  const base = DATA.filter((r) => withProducer.checked || !r.producer);
  $("#stats").textContent = `${base.length} sample · ${base.filter((r) => r.verified).length} doğrulanmış`;

  if (!albums.some((a) => a.name === openAlbum)) openAlbum = albums[0]?.name ?? null;

  $("#sleeves").innerHTML = albums.map((a) => `
    <button type="button" class="sleeve${a.rows.length ? "" : " empty-sleeve"}" role="tab" aria-selected="${a.name === openAlbum}" data-album="${esc(a.name)}" style="--sleeve:${sleeveColor(a.name)}">
      <span class="s-year">${a.year ?? "—"}</span>
      <span class="s-name">${esc(a.name)}</span>
      <span class="s-count">${a.rows.length} sample</span>
    </button>`).join("");

  const album = albums.find((a) => a.name === openAlbum);
  $("#tracks").innerHTML = album && !album.rows.length
    ? `<div class="tracks-head"><h3>${esc(album.name)}</h3><span>${album.year ?? ""} · ${esc(album.type || "")}</span></div>
       <div class="no-samples">
         <p class="ns-title">bu albümde henüz bilinen bir sample yok.</p>
         <p class="ns-text">bir şey duyduysan sen ekle: kaynağıyla birlikte bize ilet ya da doğrudan pull request aç.</p>
         <div class="ns-actions">
           <button type="button" class="btn primary" data-suggest="${esc(album.name)}">sample öner</button>
           <a class="btn" href="${REPO}/edit/main/data/samples.json" target="_blank" rel="noopener">pull request aç</a>
         </div>
       </div>`
    : album
    ? `<div class="tracks-head"><h3>${esc(album.name)}</h3><span>${album.year ?? ""} · ${album.rows.length} sample</span><button type="button" class="suggest-link" data-suggest="${esc(album.name)}">eksik sample mı var?</button></div>` +
      album.rows.map((r) => `
        <div class="trow ${current?.id === r.id ? "active" : ""}" role="button" tabindex="0" data-id="${r.id}">
          <span class="r-track">${esc(r.track)}${perfOf(r) ? `<span class="r-perf">${esc(perfOf(r))}</span>` : ""}</span>
          <span class="r-orig">${esc(r.artist)} – ${esc(r.title)}${r.origYear || r.type ? `<span class="r-meta">${[r.origYear, typeLabel(r.type)].filter(Boolean).join(" · ")}</span>` : ""}</span>
          <span class="r-side">
            <span class="tag ${r.verified ? "ok" : ""}">${r.verified ? "doğrulandı" : "iddia"}</span>
            <button type="button" class="row-copy" data-copy="${r.id}" data-label="link" aria-label="linki kopyala">link</button>
          </span>
        </div>`).join("")
    : `<p class="empty">bu aramayla eşleşen sample yok.</p>`;
}

$("#sleeves").addEventListener("click", (e) => {
  const b = e.target.closest(".sleeve");
  if (!b) return;
  openAlbum = b.dataset.album;
  render();
});
$("#tracks").addEventListener("click", (e) => {
  if (e.target.closest("[data-copy]")) return;
  const b = e.target.closest(".trow");
  if (b) loadRecord(recordById(+b.dataset.id));
});
$("#tracks").addEventListener("keydown", (e) => {
  if (e.key !== "Enter" && e.key !== " ") return;
  const b = e.target.closest(".trow");
  if (!b || e.target.closest("[data-copy]")) return;
  e.preventDefault();
  loadRecord(recordById(+b.dataset.id));
});
let deb;
q.addEventListener("input", () => { clearTimeout(deb); deb = setTimeout(render, 120); });
onlyVerified.addEventListener("change", render);
withProducer.addEventListener("change", render);
typeFilter.addEventListener("change", render);
function fillTypes() {
  const types = [...new Set(DATA.map((r) => r.type).filter(Boolean))].sort((a, b) => typeLabel(a).localeCompare(typeLabel(b), "tr"));
  typeFilter.innerHTML = `<option value="">hepsi</option>` + types.map((t) => `<option value="${esc(t)}">${esc(typeLabel(t))}</option>`).join("");
}

const copyTimers = new WeakMap();
async function copyRecordLink(id, btn) {
  const r = recordById(id);
  if (!r) return;
  const url = recordUrl(r);
  let ok = false;
  try {
    await navigator.clipboard.writeText(url);
    ok = true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = url;
    document.body.appendChild(ta);
    ta.select();
    ok = document.execCommand("copy");
    ta.remove();
  }
  const msg = ok ? "kopyalandı" : "kopyalanamadı";
  const status = $("#shareStatus");
  if (status && current?.id === id) status.textContent = msg;
  if (btn) {
    const label = btn.dataset.label || btn.textContent;
    btn.dataset.label = label;
    btn.textContent = msg;
    clearTimeout(copyTimers.get(btn));
    copyTimers.set(btn, setTimeout(() => {
      btn.textContent = label;
      if (status && current?.id === id) status.textContent = "";
    }, 1400));
  }
}
$("#copyLink").addEventListener("click", () => copyRecordLink(+$("#copyLink").dataset.id, $("#copyLink")));

Promise.all([
  fetch("data/samples.json").then((r) => r.json()),
  fetch("data/albums.json").then((r) => (r.ok ? r.json() : [])).catch(() => []),
])
  .then(([d, extra]) => {
    DATA = d;
    EXTRA_ALBUMS = extra.filter((x) => !d.some((r) => r.album === x.name));
    const fromHash = recordFromHash();
    const start = fromHash || DATA[0];
    openAlbum = start.album;
    if (start.producer) withProducer.checked = true;
    fillTypes();
    render();
    window.Atlas?.init();
    window.Footer?.build(DATA);
    loadRecord(start, { scroll: false, hash: !!fromHash });
  })
  .catch(() => { $("#tracks").innerHTML = `<p class="empty">veri yüklenemedi.</p>`; });

window.addEventListener("hashchange", () => {
  const r = recordFromHash();
  if (!r) return;
  openAlbum = r.album;
  if (r.producer) withProducer.checked = true;
  render();
  loadRecord(r);
});

// ---------- sample öner ----------
// FORM_ENDPOINT boşsa öneri, doldurulmuş bir GitHub issue olarak açılır.
// Formspree gibi bir servisin adresi yazılırsa öneri doğrudan derleyene gider.
const FORM_ENDPOINT = "";
const dlg = $("#suggest");
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-suggest]");
  if (!b) return;
  dlg.querySelector("form").reset();
  dlg.querySelector("[name=album]").value = b.dataset.suggest;
  dlg.querySelector(".sg-status").textContent = "";
  dlg.showModal();
});
dlg.querySelector("[data-close]").addEventListener("click", () => dlg.close());
dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
dlg.querySelector("form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(e.target));
  if (f.website) return; // bot tuzağı
  const st = dlg.querySelector(".sg-status");
  if (FORM_ENDPOINT) {
    st.textContent = "gönderiliyor…";
    try {
      const r = await fetch(FORM_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(f) });
      if (!r.ok) throw new Error(r.status);
      st.textContent = "teşekkürler, ulaştı. kontrol edip ekleyeceğim.";
      e.target.reset();
      return;
    } catch { st.textContent = "gönderilemedi; github üzerinden açılıyor…"; }
  }
  const u = new URL(`${REPO}/issues/new`);
  u.searchParams.set("template", "yeni-sample.yml");
  u.searchParams.set("title", `[sample] ${f.track || f.album} ← ${f.original}`);
  u.searchParams.set("sagopa", `${f.album} — ${f.track}`);
  u.searchParams.set("original", f.original);
  u.searchParams.set("sources", f.sources);
  if (f.note) u.searchParams.set("timestamps", f.note);
  window.open(u, "_blank", "noopener");
  dlg.close();
});
