// footer manzarası: sol altta arkası dönük bir figür ufka, dünyanın müziklerine bakar.
// arazide albüm adlarından imgeler (tek, ahmak ıslatan, saydam odalar, kağıt kesikleri),
// gökyüzünde sample alınan ülkeler gerçek konumlarında yıldız olarak durur; ay bir plaktır.
window.Footer = (() => {
  const W = 1400, H = 620;
  const trName = new Intl.DisplayNames(["tr"], { type: "region" });
  const flag = (cc) => String.fromCodePoint(...[...cc].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
  const rnd = (seed) => () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);

  function stars(seed, n) {
    const r = rnd(seed);
    let s = "";
    for (let i = 0; i < n; i++) {
      const x = r() * W, y = r() * 360, o = 0.15 + r() * 0.45, rad = r() < 0.08 ? 1.3 : 0.7;
      s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rad}" fill="#ecebe7" opacity="${o.toFixed(2)}"/>`;
    }
    return s;
  }

  function moonRecord(cx, cy, r) {
    let g = "";
    for (let k = r * 0.38; k < r - 2; k += 2.2) g += `<circle cx="${cx}" cy="${cy}" r="${k.toFixed(1)}" fill="none" stroke="#fff" stroke-opacity="${(0.04 + ((k * 3.7) % 1) * 0.05).toFixed(3)}" stroke-width=".6"/>`;
    return `
    <g class="fs-moon"><title>gece yarısı plağı</title>
      <circle cx="${cx}" cy="${cy}" r="${r + 26}" fill="url(#fs-moonglow)"/>
      <g class="fs-moon-spin" style="transform-origin:${cx}px ${cy}px">
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="#101012"/>
        ${g}
        <circle cx="${cx}" cy="${cy}" r="${r * 0.34}" fill="#c98a3a"/>
        <circle cx="${cx}" cy="${cy}" r="${r * 0.34}" fill="url(#fs-labelshade)"/>
        <rect x="${cx + r * 0.12}" y="${cy - 2}" width="${r * 0.14}" height="1.4" fill="#000" opacity=".35"/>
        <circle cx="${cx}" cy="${cy}" r="2.6" fill="#0b0b0c"/>
      </g>
      <path d="M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx} ${cy - r}" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="2"/>
    </g>`;
  }

  function drizzle(x0, y0, w, h) {
    const r = rnd(7);
    let s = "";
    for (let i = 0; i < 34; i++) {
      const x = x0 + r() * w, y = y0 + r() * 20, len = 10 + r() * 14;
      s += `<line class="fs-drop" style="animation-delay:-${(r() * 1.6).toFixed(2)}s" x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x - 3).toFixed(1)}" y2="${(y + len).toFixed(1)}"/>`;
    }
    return `<g class="fs-rain" style="--fall:${h}px">${s}</g>`;
  }

  function papers() {
    const r = rnd(21);
    let s = "";
    for (let i = 0; i < 9; i++) {
      const x = 380 + r() * 760, y = 250 + r() * 200, a = r() * 360, sz = 5 + r() * 6, d = 14 + r() * 14;
      s += `<g class="fs-paper" style="animation-duration:${d.toFixed(1)}s;animation-delay:-${(r() * d).toFixed(1)}s">
        <path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(0)})" d="M0 0 L${sz} ${sz * 0.2} L${sz * 0.8} ${sz * 1.1} L${-sz * 0.15} ${sz * 0.85} Z" fill="#d9d4c7" opacity=".55"/>
      </g>`;
    }
    return `<g><title>kağıt kesikleri</title>${s}</g>`;
  }

  function tree(x, y) {
    // yapraksız, tek başına bir ağaç
    const br = [
      [x, y - 70, x - 38, y - 112], [x - 20, y - 92, x - 46, y - 104], [x, y - 88, x + 40, y - 128], [x + 22, y - 110, x + 52, y - 116],
      [x, y - 104, x - 16, y - 150], [x - 8, y - 132, x - 30, y - 150], [x + 1, y - 108, x + 14, y - 158], [x + 9, y - 140, x + 30, y - 160],
    ];
    return `<g class="fs-tree"><title>tek</title>
      <path d="M${x - 4} ${y} C${x - 3} ${y - 40} ${x - 6} ${y - 70} ${x - 2} ${y - 110} L${x + 3} ${y - 110} C${x + 6} ${y - 70} ${x + 4} ${y - 40} ${x + 6} ${y} Z" fill="#08080a"/>
      ${br.map(([a, b, c, d], i) => `<path d="M${a} ${b} Q${(a + c) / 2 + (i % 2 ? 6 : -6)} ${(b + d) / 2} ${c} ${d}" stroke="#08080a" stroke-width="${i < 4 ? 3 : 2}" fill="none" stroke-linecap="round"/>`).join("")}
    </g>`;
  }

  function glassRooms(x, y) {
    const rooms = [[0, 0, 34, 26], [40, -8, 26, 34], [72, 4, 30, 22]];
    return `<g class="fs-rooms"><title>saydam odalar</title>
      ${rooms.map(([dx, dy, w, h], i) => `
        <rect x="${x + dx}" y="${y + dy - h}" width="${w}" height="${h}" fill="${i === 1 ? "rgba(255,181,71,.16)" : "rgba(236,235,231,.035)"}" stroke="rgba(236,235,231,.22)" stroke-width=".8"/>
        <line x1="${x + dx + w / 2}" y1="${y + dy - h}" x2="${x + dx + w / 2}" y2="${y + dy}" stroke="rgba(236,235,231,.12)" stroke-width=".6"/>`).join("")}
      <rect x="${x + 48}" y="${y - 30}" width="9" height="12" fill="#ffb547" opacity=".7" class="fs-window"/>
    </g>`;
  }

  // konser fotoğrafından çıkarılmış siluet (140×328 birim); sağa, ufka bakar
  const SIL = "M54 12 L64 12 L74 17 L72 24 L75 28 L75 41 L78 45 L78 48 L73 50 L73 54 L75 54 L76 51 L87 51 L94 57 L94 60 L96 62 L102 64 L113 72 L113 75 L111 75 L102 71 L101 69 L98 69 L97 67 L93 67 L90 75 L89 109 L87 119 L85 121 L80 121 L72 118 L74 143 L69 164 L70 177 L68 180 L67 190 L71 202 L75 229 L75 240 L66 254 L66 256 L69 256 L68 296 L68 320 L74 320 L74 328 L35 328 L35 224 L33 216 L31 214 L31 201 L26 196 L23 188 L18 186 L17 172 L18 75 L23 64 L28 59 L30 59 L32 55 L41 50 L42 37 L39 30 L40 25 L44 21 L44 18 L48 16 L48 14 Z M73 60 L70 62 L61 62 L59 65 L59 72 L63 78 L63 81 L67 88 L71 91 L74 95 L77 95 L81 75 L80 67 L75 62 L75 60 Z M52 256 L49 300 L49 320 L51 320 L54 320 Z";
  function figure(x, y, s = 0.78) {
    const t = `translate(${x - 70 * s} ${y - 328 * s}) scale(${s})`;
    return `<g class="fs-figure"><title>ufka bakan</title>
      <path transform="${t}" d="${SIL}" fill-rule="evenodd" fill="none" stroke="#ffb547" stroke-opacity=".28" stroke-width="2.4"/>
      <path transform="${t}" d="${SIL}" fill-rule="evenodd" fill="#030304"/>
    </g>`;
  }

  async function constellation(byCountry) {
    // ülkelerin coğrafi merkezleri gök kubbeye yansıtılır; her yıldız en yakın iki komşusuna bağlanır
    try {
      const world = await fetch("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json").then((r) => r.json());
      const feats = topojson.feature(world, world.objects.countries).features;
      const pts = [];
      for (const [cc, n] of byCountry) {
        const f = feats.find((f) => +f.id === ISO_NUM[cc]);
        if (!f) continue;
        const [lon, lat] = d3.geoCentroid(f);
        pts.push({ cc, n, x: 120 + ((lon + 180) / 360) * (W - 360), y: 50 + ((75 - lat) / 135) * 290 });
      }
      const max = Math.max(1, ...pts.map((p) => p.n));
      const links = new Set();
      for (const p of pts) {
        pts.filter((q) => q !== p).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y)).slice(0, 2)
          .forEach((q) => links.add([p.cc, q.cc].sort().join("-")));
      }
      const at = Object.fromEntries(pts.map((p) => [p.cc, p]));
      return [...links].map((k) => { const [a, b] = k.split("-").map((c) => at[c]); return `<line x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" class="fs-link"/>`; }).join("") +
        pts.sort((a, b) => b.n - a.n).map((p, i) => {
          const s = 1.6 + Math.sqrt(p.n / max) * 4.4;
          const name = trName.of(p.cc).toLocaleLowerCase("tr");
          return `<g class="fs-star" style="animation-delay:-${(i * 0.7) % 4}s"><title>${flag(p.cc)} ${name} · ${p.n} sample</title>
            <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${(s * 3).toFixed(1)}" fill="url(#fs-starglow)"/>
            <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${s.toFixed(1)}" fill="#ffe2b0"/>
            <text x="${(p.x + s + 6).toFixed(1)}" y="${(p.y + 4).toFixed(1)}" class="fs-star-label${i < 4 ? " on" : ""}">${flag(p.cc)} ${name}</text>
          </g>`;
        }).join("");
    } catch {
      return ""; // harita yüklenemezse gökyüzü yalnız yıldızlarla kalır
    }
  }

  async function build(data) {
    const box = document.getElementById("wordmark");
    if (!box) return;
    const rows = data.filter((r) => !r.producer);
    const byCountry = new Map();
    for (const r of rows) if (r.country) byCountry.set(r.country, (byCountry.get(r.country) || 0) + 1);
    document.getElementById("footStats").textContent =
      `${rows.length} sample · ${rows.filter((r) => r.verified).length} doğrulanmış${byCountry.size ? ` · ${byCountry.size} ülke` : ""}`;

    const sky = await constellation(byCountry);
    box.innerHTML = `
<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="ufka bakan bir figür; gökyüzünde sample alınan ülkeler">
  <defs>
    <linearGradient id="fs-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#08080a"/><stop offset=".62" stop-color="#121014"/><stop offset=".78" stop-color="#1f1812"/><stop offset="1" stop-color="#0b0b0c"/>
    </linearGradient>
    <radialGradient id="fs-horizon" cx=".66" cy=".7" r=".5">
      <stop offset="0" stop-color="#ffb547" stop-opacity=".16"/><stop offset="1" stop-color="#ffb547" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="fs-moonglow"><stop offset=".6" stop-color="#ffb547" stop-opacity=".1"/><stop offset="1" stop-color="#ffb547" stop-opacity="0"/></radialGradient>
    <radialGradient id="fs-labelshade" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient>
    <radialGradient id="fs-starglow"><stop offset="0" stop-color="#ffb547" stop-opacity=".45"/><stop offset="1" stop-color="#ffb547" stop-opacity="0"/></radialGradient>
    <linearGradient id="fs-road" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#26252a"/><stop offset="1" stop-color="#26252a" stop-opacity="0"/></linearGradient>
    <linearGradient id="fs-fade" x1="0" y1="0" x2="0" y2="1"><stop offset=".8" stop-color="#0b0b0c" stop-opacity="0"/><stop offset="1" stop-color="#0b0b0c"/></linearGradient>
  </defs>

  <rect width="${W}" height="${H}" fill="url(#fs-sky)"/>
  <rect width="${W}" height="${H}" fill="url(#fs-horizon)"/>
  <g class="fs-bgstars">${stars(3, 160)}</g>
  ${moonRecord(1240, 104, 58)}
  <g class="fs-constellation">${sky}</g>
  <text x="24" y="30" class="fs-caption">gökyüzü: sample alınan ülkeler, haritadaki yerlerinde</text>

  <path d="M0 430 Q180 402 400 420 T820 410 T1180 402 T1400 412 L1400 ${H} L0 ${H} Z" fill="#131216"/>
  ${glassRooms(612, 418)}
  <path d="M0 482 Q260 446 540 472 T1020 452 T1400 470 L1400 ${H} L0 ${H} Z" fill="#0f0f12"/>
  ${tree(1090, 458)}
  <g class="fs-cloud"><title>ahmak ıslatan</title>
    <g fill="#1b1a1e"><circle cx="1060" cy="250" r="26"/><circle cx="1092" cy="238" r="32"/><circle cx="1126" cy="250" r="24"/><rect x="1040" y="250" width="104" height="22" rx="11"/></g>
    ${drizzle(1046, 270, 96, 150)}
  </g>
  ${papers()}
  <path d="M250 ${H} Q430 560 600 532 Q760 500 860 452 Q900 432 918 424 L924 424 Q906 436 872 458 Q780 512 640 550 Q480 590 330 ${H} Z" fill="url(#fs-road)"/>
  <path d="M0 556 Q300 520 640 544 T1400 528 L1400 ${H} L0 ${H} Z" fill="#0a0a0c"/>
  <path d="M40 ${H} Q60 566 150 558 Q236 556 270 ${H} Z" fill="#060607"/>
  ${figure(150, 566)}
  <rect width="${W}" height="${H}" fill="url(#fs-fade)" pointer-events="none"/>
</svg>`;
  }

  return { build };
})();
