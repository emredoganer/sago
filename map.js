// dünya haritası ve tür dağılımı. app.js'teki DATA ve setFacet() ile çalışır.
// ISO alfa-2 → ISO sayısal (world-atlas kimlikleri) yalnızca veride geçen ülkeler için.
const ISO_NUM = {
  TR: 792, US: 840, GB: 826, FR: 250, DE: 276, IT: 380, IN: 356, EG: 818, LB: 422, GR: 300, IE: 372, ES: 724,
  JP: 392, CA: 124, AU: 36, ML: 466, AR: 32, BR: 76, RU: 643, IR: 364, NL: 528, SE: 752, NO: 578, PL: 616,
  AT: 40, BE: 56, CH: 756, DK: 208, FI: 246, PT: 620, IL: 376, SY: 760, MA: 504, DZ: 12, TN: 788, PK: 586,
  AF: 4, AZ: 31, AM: 51, GE: 268, HU: 348, CZ: 203, RO: 642, BG: 100, RS: 688, UA: 804, MX: 484, CU: 192,
  JM: 388, NZ: 554, CN: 156, KR: 410, SA: 682, IQ: 368, KZ: 398, UZ: 860, BA: 70, HR: 191, SI: 705, MK: 807,
  AL: 8, CY: 196, IS: 352, LU: 442, ZA: 710, NG: 566, SN: 686, KE: 404, ET: 231, CL: 152, CO: 170, PE: 604,
  BH: 48, GF: 254, HK: 344,
  VE: 862, EE: 233, LV: 428, LT: 440, BY: 112, MD: 498, SK: 703, JO: 400, KW: 414, AE: 784, QA: 634, OM: 512,
  YE: 887, SD: 729, LY: 434, GH: 288, CM: 120, CD: 180, AO: 24, MZ: 508, MG: 450, BD: 50, LK: 144, NP: 524,
  TH: 764, VN: 704, ID: 360, PH: 608, MY: 458, MN: 496, KG: 417, TJ: 762, TM: 795, PS: 275,
};
const trName = new Intl.DisplayNames(["tr"], { type: "region" });
// Intl adı çok uzun kalanlar
const NAME_FIX = { HK: "Hong Kong" };
const nameOf = (a2) => NAME_FIX[a2] || trName.of(a2);
window.regionName = nameOf; // kasa etiketi ve footer da aynı adı kullansın
// dar ekranda ülke etiketlerinde kısa ad
const SHORT = { US: "ABD", AE: "BAE", BA: "Bosna-Hersek", CD: "Kongo DC" };

// Atlasta Fransız Guyanası Fransa'nın parçası olarak geliyor; üstüne gelince "Fransa" yazmasın diye ayrı,
// verisiz bir ülke olarak ayrılır (yıldız konumu da Avrupa'da kalır).
function splitOverseas(features) {
  const fr = features.find((f) => +f.id === 250);
  if (!fr || fr.geometry.type !== "MultiPolygon") return features;
  const away = (poly) => poly[0].every(([lon]) => lon < -20);
  const overseas = fr.geometry.coordinates.filter(away);
  if (!overseas.length) return features;
  fr.geometry = { type: "MultiPolygon", coordinates: fr.geometry.coordinates.filter((p) => !away(p)) };
  features.push({ type: "Feature", id: "254", properties: { name: "French Guiana" }, geometry: { type: "MultiPolygon", coordinates: overseas } });
  return features;
}

// 110m atlasında olmayan küçük ülkeler (Bahreyn gibi) 50m'den eklenir; harita ve footer aynı listeyi kullanır.
async function loadAtlasFeatures() {
  const world = await fetch("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json").then((r) => r.json());
  const features = splitOverseas(topojson.feature(world, world.objects.countries).features);
  const have = new Set(features.map((f) => +f.id));
  const missing = Object.values(ISO_NUM).filter((n) => !have.has(n));
  if (!missing.length) return features;
  try {
    const world50 = await fetch("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-50m.json").then((r) => r.json());
    for (const f of topojson.feature(world50, world50.objects.countries).features) {
      if (missing.includes(+f.id)) features.push(f);
    }
  } catch { /* 50m gelmezse harita 110m ile devam eder */ }
  return features;
}

window.Atlas = (() => {
  let svg, path, features, tip, lastKey = null;

  function counts(rows) {
    const c = new Map(), g = new Map();
    for (const r of rows) {
      if (r.country) c.set(r.country, (c.get(r.country) || 0) + 1);
      for (const x of r.genres || []) g.set(x, (g.get(x) || 0) + 1);
    }
    return { c, g };
  }

  async function init() {
    const box = document.getElementById("map");
    try {
      features = (await loadAtlasFeatures()).filter((f) => f.id !== "010" && +f.id !== 10);
    } catch {
      box.innerHTML = `<p class="empty">harita yüklenemedi.</p>`;
      return;
    }
    const W = 960, H = 470;
    const proj = d3.geoNaturalEarth1().fitExtent([[6, 6], [W - 6, H - 6]], { type: "Sphere" });
    path = d3.geoPath(proj);
    svg = d3.select(box).append("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("class", "map-svg").attr("role", "img")
      .attr("aria-label", "sample alınan ülkeler haritası");
    svg.append("path").attr("d", path({ type: "Sphere" })).attr("class", "sphere");
    svg.append("path").attr("d", path(d3.geoGraticule10())).attr("class", "graticule");
    svg.append("g").selectAll("path").data(features).join("path")
      .attr("class", "country").attr("d", path)
      .on("pointermove", (e, f) => showTip(e, f))
      .on("pointerleave", () => tip.classList.remove("on"))
      .on("click", (e, f) => { const a2 = numToA2(f.id); if (a2 && (f.__n || window.FACET?.country === a2)) setFacet({ country: a2 }); });
    // dünya ölçeğinde birkaç piksel kalan ülkeler tıklanabilir bir işaretle gösterilir
    svg.append("g").attr("class", "markers");
    // Türkiye: Sagopa'nın evi, ince çerçeveyle işaretli
    const tr = features.find((f) => +f.id === 792);
    if (tr) svg.append("path").attr("d", path(tr)).attr("class", "home");
    tip = document.getElementById("mapTip");
    update(window.DATA_VISIBLE || [], window.DATA_HITS || window.DATA_VISIBLE || []);
  }

  const numToA2 = (id) => Object.keys(ISO_NUM).find((k) => ISO_NUM[k] === +id);

  function showTip(e, f) {
    const a2 = numToA2(f.id);
    const n = f.__n || 0;
    // dokunmatikte ipucu kutusu parmağın altında kalıp takılıyor; bilgi haritanın altındaki satırda
    if (e.pointerType === "touch") return;
    const name = a2 ? nameOf(a2) : f.properties.name;
    tip.innerHTML = `<b>${name}</b>${n ? `<span>${n} sample</span><em>${(f.__artists || []).slice(0, 3).join(", ")}</em>` : `<span>sample yok</span>`}`;
    const r = document.getElementById("map").getBoundingClientRect();
    tip.style.left = `${e.clientX - r.left + 14}px`;
    tip.style.top = `${e.clientY - r.top + 14}px`;
    tip.classList.add("on");
  }

  const escH = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const flagOf = (cc) => String.fromCodePoint(...[...cc].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));

  // rows: arama/doğrulama süzgecinden geçmiş, ülke/tür seçimi uygulanmamış satırlar
  // hits: seçimin de uygulandığı satırlar
  function update(rows, hits = rows) {
    window.DATA_VISIBLE = rows; window.DATA_HITS = hits;
    const F = window.FACET || {};
    const mapRows = F.genre ? rows.filter((r) => (r.genres || []).includes(F.genre)) : rows;
    const genreRows = F.country ? rows.filter((r) => r.country === F.country) : rows;
    const { c } = counts(mapRows);
    const { g } = counts(genreRows);
    const artistsBy = new Map();
    for (const r of mapRows) if (r.country) {
      const s = artistsBy.get(r.country) || new Set();
      s.add(r.artist);
      artistsBy.set(r.country, s);
    }
    const max = Math.max(1, ...c.values());
    if (svg) {
      svg.selectAll(".country").each(function (f) {
        const a2 = numToA2(f.id);
        f.__n = (a2 && c.get(a2)) || 0;
        f.__artists = a2 && artistsBy.get(a2) ? [...artistsBy.get(a2)] : [];
        const t = f.__n ? 0.22 + 0.78 * Math.sqrt(f.__n / max) : 0;
        const dim = F.country && F.country !== a2;
        this.style.fill = f.__n ? `rgba(255,181,71,${(dim ? t * 0.35 : t).toFixed(3)})` : "";
        this.classList.toggle("has", !!f.__n);
        this.classList.toggle("sel", !!a2 && !!f.__n && F.country === a2);
      });
      const tiny = features.filter((f) => {
        if (!f.__n) return false;
        const b = path.bounds(f);
        return (b[1][0] - b[0][0]) < 2.5 || (b[1][1] - b[0][1]) < 2.5;
      });
      svg.select(".markers").selectAll("circle").data(tiny, (f) => f.id).join("circle")
        .attr("class", (f) => "marker" + (F.country === numToA2(f.id) ? " sel" : ""))
        .attr("cx", (f) => path.centroid(f)[0])
        .attr("cy", (f) => path.centroid(f)[1])
        .attr("r", 3.4)
        .style("fill", (f) => {
          const t = 0.22 + 0.78 * Math.sqrt(f.__n / max);
          const dim = F.country && F.country !== numToA2(f.id);
          return `rgba(255,181,71,${(dim ? t * 0.35 : t).toFixed(3)})`;
        })
        .on("pointermove", (e, f) => showTip(e, f))
        .on("pointerleave", () => tip.classList.remove("on"))
        .on("click", (e, f) => { const a2 = numToA2(f.id); if (a2 && (f.__n || window.FACET?.country === a2)) setFacet({ country: a2 }); });
    }
    const located = rows.filter((r) => r.country).length;
    document.getElementById("mapNote").textContent = `${counts(rows).c.size} ülke · ${located}/${rows.length} sample'ın ülkesi biliniyor`;

    // türler: haritanın altında çipler
    const gs = [...g.entries()].sort((a, b) => b[1] - a[1]).slice(0, 18);
    if (F.genre && !g.has(F.genre)) gs.push([F.genre, 0]);
    document.getElementById("genreBars").innerHTML = gs.length
      ? gs.map(([k, n]) => `<button type="button" class="gchip ${F.genre === k ? "sel" : ""}" data-genre="${escH(k)}" aria-pressed="${F.genre === k}">${escH(k)}<span>${n}</span></button>`).join("")
      : `<span class="muted">tür bilgisi henüz yok</span>`;

    // yan panel: seçim yoksa ülkeler; seçim varsa eşleşen sample'lar.
    // içerik yalnız seçim değişince canlanır (yazarken süzmede değil)
    const side = document.getElementById("countryBars");
    const key = JSON.stringify(F);
    if (key !== lastKey) { side.classList.remove("swap", "open"); void side.offsetWidth; side.classList.add("swap"); lastKey = key; }
    // dar ekranda ilk 12 öğe görünür, gerisi düğmeyle açılır
    const SHOW = 12;
    const more = (i) => (i >= SHOW ? " more" : "");
    const toggle = (n, label) => n > SHOW ? `<button type="button" class="more-toggle" data-more>${label} (${n})</button>` : "";

    // haritanın altındaki satır (dar ekran): seçili ülke ya da yönerge
    const pick = document.getElementById("mapPick");
    if (pick) {
      const n = F.country ? c.get(F.country) || 0 : 0;
      const who = F.country && artistsBy.get(F.country) ? [...artistsBy.get(F.country)].slice(0, 3).join(", ") : "";
      pick.innerHTML = F.country
        ? `<b>${flagOf(F.country)} ${escH(nameOf(F.country))}</b> · <span>${n} sample</span>${who ? ` · ${escH(who)}` : ""}`
        : "haritada bir ülkeye dokun ya da aşağıdan seç";
    }
    if (F.country || F.genre) {
      document.getElementById("sideTitle").textContent = "eşleşen sample'lar";
      document.getElementById("sideCount").textContent = hits.length;
      side.innerHTML = hits.length ? hits.slice(0, 80).map((r, i) => `
        <button type="button" class="hit-row${more(i)}" data-id="${r.id}" title="pikaplara yükle">
          <span class="h-track">${escH(r.track)}</span>
          <span class="h-orig">${r.country ? flagOf(r.country) + " " : ""}${escH(r.artist)} – ${escH(r.title)}</span>
        </button>`).join("") + toggle(Math.min(80, hits.length), "tüm sample'lar") : `<p class="muted">bu seçimde sample yok.</p>`;
    } else {
      document.getElementById("sideTitle").textContent = "ülkeler";
      document.getElementById("sideCount").textContent = c.size || "";
      const bar = (k, n, mx, i) => `
        <button type="button" class="bar${more(i)}" data-country="${k}" style="--p:${(n / mx).toFixed(3)}">
          <span class="bar-name">${flagOf(k)} <span class="nm-full${SHORT[k] ? " has-short" : ""}">${nameOf(k)}</span>${SHORT[k] ? `<span class="nm-short">${SHORT[k]}</span>` : ""}</span><span class="bar-n">${n}</span>
          <span class="bar-track"><span class="bar-fill" style="width:${((n / mx) * 100).toFixed(1)}%"></span></span>
        </button>`;
      const cs = [...c.entries()].sort((a, b) => b[1] - a[1]);
      side.innerHTML = cs.length ? cs.map(([k, n], i) => bar(k, n, cs[0][1], i)).join("") + toggle(cs.length, "tüm ülkeler") : `<p class="muted">ülke bilgisi henüz yok</p>`;
    }
  }

  return { init, update };
})();
