// dünya haritası ve tür dağılımı. app.js'teki DATA ve setFacet() ile çalışır.
// ISO alfa-2 → ISO sayısal (world-atlas kimlikleri) yalnızca veride geçen ülkeler için.
const ISO_NUM = {
  TR: 792, US: 840, GB: 826, FR: 250, DE: 276, IT: 380, IN: 356, EG: 818, LB: 422, GR: 300, IE: 372, ES: 724,
  JP: 392, CA: 124, AU: 36, ML: 466, AR: 32, BR: 76, RU: 643, IR: 364, NL: 528, SE: 752, NO: 578, PL: 616,
  AT: 40, BE: 56, CH: 756, DK: 208, FI: 246, PT: 620, IL: 376, SY: 760, MA: 504, DZ: 12, TN: 788, PK: 586,
  AF: 4, AZ: 31, AM: 51, GE: 268, HU: 348, CZ: 203, RO: 642, BG: 100, RS: 688, UA: 804, MX: 484, CU: 192,
  JM: 388, NZ: 554, CN: 156, KR: 410, SA: 682, IQ: 368, KZ: 398, UZ: 860, BA: 70, HR: 191, SI: 705, MK: 807,
  AL: 8, CY: 196, IS: 352, LU: 442, ZA: 710, NG: 566, SN: 686, KE: 404, ET: 231, CL: 152, CO: 170, PE: 604,
  VE: 862, EE: 233, LV: 428, LT: 440, BY: 112, MD: 498, SK: 703, JO: 400, KW: 414, AE: 784, QA: 634, OM: 512,
  YE: 887, SD: 729, LY: 434, GH: 288, CM: 120, CD: 180, AO: 24, MZ: 508, MG: 450, BD: 50, LK: 144, NP: 524,
  TH: 764, VN: 704, ID: 360, PH: 608, MY: 458, MN: 496, KG: 417, TJ: 762, TM: 795, PS: 275,
};
const trName = new Intl.DisplayNames(["tr"], { type: "region" });

window.Atlas = (() => {
  let svg, path, features, tip;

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
      const world = await fetch("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json").then((r) => r.json());
      features = topojson.feature(world, world.objects.countries).features.filter((f) => f.id !== "010");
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
      .on("click", (e, f) => { const a2 = numToA2(f.id); if (a2 && f.__n) setFacet({ country: a2 }); });
    // Türkiye: Sagopa'nın evi, ince çerçeveyle işaretli
    const tr = features.find((f) => +f.id === 792);
    if (tr) svg.append("path").attr("d", path(tr)).attr("class", "home");
    tip = document.getElementById("mapTip");
    update(window.DATA_VISIBLE || []);
  }

  const numToA2 = (id) => Object.keys(ISO_NUM).find((k) => ISO_NUM[k] === +id);

  function showTip(e, f) {
    const a2 = numToA2(f.id);
    const n = f.__n || 0;
    const name = a2 ? trName.of(a2) : f.properties.name;
    tip.innerHTML = `<b>${name}</b>${n ? `<span>${n} sample</span><em>${(f.__artists || []).slice(0, 3).join(", ")}</em>` : `<span>sample yok</span>`}`;
    const r = document.getElementById("map").getBoundingClientRect();
    tip.style.left = `${e.clientX - r.left + 14}px`;
    tip.style.top = `${e.clientY - r.top + 14}px`;
    tip.classList.add("on");
  }

  function update(rows) {
    window.DATA_VISIBLE = rows;
    const { c, g } = counts(rows);
    const artistsBy = new Map();
    for (const r of rows) if (r.country) {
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
        this.style.fill = f.__n ? `rgba(255,181,71,${t.toFixed(3)})` : "";
        this.classList.toggle("has", !!f.__n);
        this.classList.toggle("sel", !!a2 && !!f.__n && window.FACET?.country === a2);
      });
    }
    const located = rows.filter((r) => r.country).length;
    document.getElementById("mapNote").textContent =
      `${c.size} ülke · ${located}/${rows.length} sample'ın ülkesi biliniyor`;

    const bar = (k, n, mx, kind, label) => `
      <button type="button" class="bar ${window.FACET?.[kind] === k ? "sel" : ""}" data-${kind}="${k}">
        <span class="bar-name">${label}</span><span class="bar-n">${n}</span>
        <span class="bar-track"><span class="bar-fill" style="width:${((n / mx) * 100).toFixed(1)}%"></span></span>
      </button>`;
    const cs = [...c.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);
    document.getElementById("countryBars").innerHTML = cs.map(([k, n]) => bar(k, n, cs[0][1], "country", trName.of(k))).join("");
    const gs = [...g.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);
    document.getElementById("genreBars").innerHTML = gs.length ? gs.map(([k, n]) => bar(k, n, gs[0][1], "genre", k)).join("") : `<p class="empty">—</p>`;
  }

  return { init, update };
})();
