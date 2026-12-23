// footer: gece. sol altta konser silueti ufka bakar; gökyüzü bir yıldız haritası:
// sample alınan her ülke gerçek konumunda bir yıldız, kıtalar takımyıldız olarak çizilir.
// ay, ışığı oluklarında dönen bir plaktır. yıldıza gel: ülke kartı; tıkla: kasa o ülkeye süzülür.
window.Footer = (() => {
  const W = 1400, H = 620;
  // dar ekranda sahne kırpılır (xMinYMax slice); yıldızlar ve ay görünen genişliğe sığdırılır
  let VIEW = { span: 980, moon: [1236, 176, 74] };
  function layoutFor(boxW) {
    if (boxW >= 700) return { span: 980, moon: [1236, 176, 74], key: "wide" };
    const vw = Math.min(W, boxW * (H / 340)); // 340px yükseklikte görünen svg genişliği
    return { span: Math.max(300, vw - 300), moon: [vw - 92, 150, 56], key: "narrow" };
  }
  const trName = new Intl.DisplayNames(["tr"], { type: "region" });
  const flag = (cc) => String.fromCodePoint(...[...cc].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const rnd = (seed) => () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const f1 = (n) => n.toFixed(1);

  const CONT = {
    avrupa: "GB FR DE IT GR IE ES SE NO PL AT BE CH DK FI PT NL HU CZ RO BG RS UA RU IS LU HR SI MK AL BA EE LV LT BY MD SK CY",
    amerika: "US CA MX CU JM AR BR CL CO PE VE",
    asya: "IN JP CN KR IR PK AF AZ AM GE KZ UZ BD LK NP TH VN ID PH MY MN KG TJ TM IL LB SY SA IQ JO KW AE QA OM YE PS BH",
    afrika: "EG ML MA DZ TN ZA NG SN KE ET SD LY GH CM CD AO MZ MG",
    okyanusya: "AU NZ",
  };
  const contOf = (cc) => Object.keys(CONT).find((k) => CONT[k].split(" ").includes(cc));

  // konser fotoğrafından çıkarılmış siluet (140×328 birim); sağa, ufka bakar
  const SIL = "M54 12 L64 12 L74 17 L72 24 L75 28 L75 41 L78 45 L78 48 L73 50 L73 54 L75 54 L76 51 L87 51 L94 57 L94 60 L96 62 L102 64 L113 72 L113 75 L111 75 L102 71 L101 69 L98 69 L97 67 L93 67 L90 75 L89 109 L87 119 L85 121 L80 121 L72 118 L74 143 L69 164 L70 177 L68 180 L67 190 L71 202 L75 229 L75 240 L66 254 L66 256 L69 256 L68 296 L68 320 L74 320 L74 328 L35 328 L35 224 L33 216 L31 214 L31 201 L26 196 L23 188 L18 186 L17 172 L18 75 L23 64 L28 59 L30 59 L32 55 L41 50 L42 37 L39 30 L40 25 L44 21 L44 18 L48 16 L48 14 Z M73 60 L70 62 L61 62 L59 65 L59 72 L63 78 L63 81 L67 88 L71 91 L74 95 L77 95 L81 75 L80 67 L75 62 L75 60 Z M52 256 L49 300 L49 320 L51 320 L54 320 Z";

  function starfield() {
    const r = rnd(11);
    let s = "";
    for (let i = 0; i < 520; i++) {
      const x = r() * W, y = Math.pow(r(), 1.25) * 430, m = r();
      const rad = m > 0.985 ? 1.4 : m > 0.9 ? 0.95 : 0.55;
      const col = r() < 0.18 ? "#ffe9c9" : r() < 0.3 ? "#cfd9ff" : "#f2f1ec";
      const o = (0.18 + r() * 0.55) * (1 - y / 520) * Math.min(1, y / 110);
      s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${rad}" fill="${col}" opacity="${o.toFixed(2)}"${m > 0.97 ? ` class="tw" style="animation-delay:-${f1(r() * 6)}s"` : ""}/>`;
    }
    return s;
  }

  function moon(cx, cy, r) {
    // önce ay: parlak krem disk. içinde çok soluk bir plak: oluklar, parça araları, etiket, göbek.
    let g = "";
    const gaps = [0.52, 0.63, 0.75, 0.86];
    for (let k = r * 0.4; k < r * 0.93; k += 1.6) {
      if (gaps.some((x) => Math.abs(k / r - x) < 0.012)) continue;
      g += `<circle cx="${cx}" cy="${cy}" r="${f1(k)}" stroke-opacity="${(0.35 + (Math.sin(k * 2.3) * 0.5 + 0.5) * 0.45).toFixed(2)}"/>`;
    }
    return `
  <g class="fs-moon"><title>dolunay, içinde bir plak</title>
    <circle cx="${cx}" cy="${cy}" r="${r * 2.4}" fill="url(#fs-moonhalo)"/>
    <circle cx="${cx}" cy="${cy}" r="${r * 1.18}" fill="url(#fs-moonhalo2)"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#fs-moondisc)"/>
    <text class="fs-mc" x="${cx}" y="${cy + r + 26}" text-anchor="middle">basılı tut, çevir</text>
    <circle class="fs-moon-hit" cx="${cx}" cy="${cy}" r="${r}" fill="transparent"/>
    <g class="fs-record" opacity=".28">
      <g fill="none" stroke="#8d8676" stroke-width=".5">${g}</g>
      <circle cx="${cx}" cy="${cy}" r="${f1(r * 0.93)}" fill="none" stroke="#8d8676" stroke-width="1.1"/>
      <circle cx="${cx}" cy="${cy}" r="${f1(r * 0.36)}" fill="#a49c8a" fill-opacity=".35" stroke="#8d8676" stroke-width=".8"/>
      <circle cx="${cx}" cy="${cy}" r="${f1(r * 0.3)}" fill="none" stroke="#8d8676" stroke-width=".5"/>
      <g class="fs-moon-spin" style="transform-origin:${cx}px ${cy}px">
        <path d="M${f1(cx - r * 0.2)} ${f1(cy - r * 0.08)} a${f1(r * 0.21)} ${f1(r * 0.21)} 0 0 1 ${f1(r * 0.24)} ${f1(-r * 0.12)}" fill="none" stroke="#6f6858" stroke-width="1.6" stroke-linecap="round"/>
      </g>
      <circle cx="${cx}" cy="${cy}" r="2.4" fill="#6f6858"/>
    </g>
  </g>`;
  }

  function relax(pts) {
    // avrupa gibi sık bölgelerde yıldızlar üst üste binmesin
    for (let it = 0; it < 80; it++)
      for (const a of pts) for (const b of pts) {
        if (a === b) continue;
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01, min = 30;
        if (d < min) { const k = (min - d) / d / 2; a.x -= dx * k; a.y -= dy * k; b.x += dx * k; b.y += dy * k; }
      }
  }

  function mst(pts) {
    // en küçük kapsayan ağaç: takımyıldız çizgisi gibi doğal bir şekil verir
    if (pts.length < 2) return [];
    const inT = [pts[0]], rest = pts.slice(1), edges = [];
    while (rest.length) {
      let best = null;
      for (const a of inT) for (const b of rest) {
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (!best || d < best.d) best = { a, b, d };
      }
      edges.push(best); inT.push(best.b); rest.splice(rest.indexOf(best.b), 1);
    }
    return edges;
  }

  async function sky(rows) {
    const by = new Map();
    for (const r of rows) if (r.country) {
      const e = by.get(r.country) || { n: 0, artists: new Map() };
      e.n++; e.artists.set(r.artist, (e.artists.get(r.artist) || 0) + 1);
      by.set(r.country, e);
    }
    let world;
    try { world = await fetch("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json").then((r) => r.json()); }
    catch { return { svg: "", pts: [] }; }
    const feats = topojson.feature(world, world.objects.countries).features;
    const pts = [];
    for (const [cc, e] of by) {
      const f = feats.find((f) => +f.id === ISO_NUM[cc]);
      if (!f) continue;
      const [lon, lat] = d3.geoCentroid(f);
      pts.push({ cc, ...e, cont: contOf(cc), x: 110 + ((lon + 170) / 340) * VIEW.span, y: 74 + ((72 - lat) / 120) * 250 });
    }
    relax(pts);
    const max = Math.max(1, ...pts.map((p) => p.n));
    pts.forEach((p) => (p.s = 1.3 + Math.sqrt(p.n / max) * 3.6));

    let lines = "", names = "";
    for (const k of Object.keys(CONT)) {
      const g = pts.filter((p) => p.cont === k && p.cc !== "TR");
      for (const { a, b, d } of mst(g)) {
        const ux = (b.x - a.x) / d, uy = (b.y - a.y) / d, ga = a.s + 5, gb = b.s + 5;
        if (d < ga + gb + 2) continue;
        lines += `<line x1="${f1(a.x + ux * ga)}" y1="${f1(a.y + uy * ga)}" x2="${f1(b.x - ux * gb)}" y2="${f1(b.y - uy * gb)}"/>`;
      }
      if (g.length >= 2) {
        const cx = g.reduce((s, p) => s + p.x, 0) / g.length, by2 = Math.max(...g.map((p) => p.y));
        names += `<text x="${f1(cx)}" y="${f1(by2 + 30)}" text-anchor="middle">${k}</text>`;
      }
    }

    const stars = pts.sort((a, b) => a.n - b.n).map((p, i) => {
      const spikes = p.n / max > 0.45
        ? `<path d="M${f1(p.x - p.s * 7)} ${f1(p.y)} H${f1(p.x + p.s * 7)} M${f1(p.x)} ${f1(p.y - p.s * 7)} V${f1(p.y + p.s * 7)}" stroke="url(#fs-spike)" stroke-width=".8"/>` : "";
      return `<g class="fs-star${p.cc === "TR" ? " home" : ""}" data-cc="${p.cc}" tabindex="0" role="button" aria-label="${esc(trName.of(p.cc))}, ${p.n} sample" style="animation-delay:-${f1((i * 0.83) % 5)}s">
        <circle class="hit" cx="${f1(p.x)}" cy="${f1(p.y)}" r="${f1(p.s + 12)}" fill="transparent"/>
        <circle cx="${f1(p.x)}" cy="${f1(p.y)}" r="${f1(p.s * 5)}" fill="url(#fs-starglow)"/>
        ${spikes}
        <circle class="core" cx="${f1(p.x)}" cy="${f1(p.y)}" r="${f1(p.s)}" fill="#fffaf0"/>
        <circle class="ring" cx="${f1(p.x)}" cy="${f1(p.y)}" r="${f1(p.s + 9)}" style="transform-origin:${f1(p.x)}px ${f1(p.y)}px"/>
      </g>`;
    }).join("");

    return { svg: `<g class="fs-lines">${lines}</g><g class="fs-cnames">${names}</g><g class="fs-stars">${stars}</g>`, pts };
  }

  function figure(x, y, s = 0.9) {
    const t = `translate(${x - 70 * s} ${y - 328 * s}) scale(${s})`;
    // ayaklar düz kesik bitiyor: kenar ışığı bacaklarda söner, önden bir tümsek ayakları örter
    return `<g class="fs-figure"><title>ufka bakan</title>
      <defs>
        <linearGradient id="fs-legfade" gradientUnits="userSpaceOnUse" x1="0" y1="${y - 120 * s}" x2="0" y2="${y - 20 * s}">
          <stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/>
        </linearGradient>
        <mask id="fs-legmask" maskUnits="userSpaceOnUse" x="${x - 300}" y="${y - 520}" width="600" height="600">
          <rect x="${x - 300}" y="${y - 520}" width="600" height="600" fill="url(#fs-legfade)"/>
        </mask>
      </defs>
      <ellipse cx="${x + 8}" cy="${y - 150 * s}" rx="${150 * s}" ry="${210 * s}" fill="url(#fs-figglow)"/>
      <g mask="url(#fs-legmask)">
        <path transform="${t}" d="${SIL}" fill-rule="evenodd" fill="none" stroke="url(#fs-rim)" stroke-width="7" filter="url(#fs-rimblur)" opacity=".8"/>
        <path transform="${t}" d="${SIL}" fill-rule="evenodd" fill="none" stroke="url(#fs-rim)" stroke-width="3.2"/>
      </g>
      <path transform="${t}" d="${SIL}" fill-rule="evenodd" fill="#030304"/>
      <path d="M${x - 170} ${y + 4} C${x - 110} ${y - 14} ${x - 40} ${y - 20} ${x + 10} ${y - 18} S${x + 120} ${y - 8} ${x + 190} ${y + 2} L${x + 190} ${y + 80} L${x - 170} ${y + 80} Z" fill="#08080a"/>
    </g>`;
  }

  async function build(data) {
    const box = document.getElementById("wordmark");
    if (!box) return;
    VIEW = layoutFor(box.clientWidth || innerWidth);
    if (!build.bound) {
      build.bound = true;
      let t;
      addEventListener("resize", () => {
        clearTimeout(t);
        t = setTimeout(() => {
          const next = layoutFor(box.clientWidth || innerWidth);
          if (next.key === "narrow" ? Math.abs(next.span - VIEW.span) > 40 : next.key !== VIEW.key) build(data);
        }, 200);
      });
    }
    const rows = data.filter((r) => !r.producer);
    const { svg: skySvg, pts } = await sky(rows);
    document.getElementById("footStats").textContent =
      `${rows.length} sample · ${rows.filter((r) => r.verified).length} doğrulanmış${pts.length ? ` · ${pts.length} ülke` : ""}`;

    box.innerHTML = `
<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMinYMax slice">
  <defs>
    <linearGradient id="fs-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0b0b0c"/><stop offset=".22" stop-color="#0b0c10"/><stop offset=".55" stop-color="#0f121a"/>
      <stop offset=".7" stop-color="#1c1712"/><stop offset=".76" stop-color="#2a1d10"/><stop offset="1" stop-color="#0b0b0c"/>
    </linearGradient>
    <radialGradient id="fs-horizon" cx=".72" cy=".72" r=".55"><stop offset="0" stop-color="#ffb547" stop-opacity=".2"/><stop offset="1" stop-color="#ffb547" stop-opacity="0"/></radialGradient>
    <filter id="fs-mwf" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency=".012 .045" numOctaves="5" seed="9"/>
      <feColorMatrix values="0 0 0 0 .86  0 0 0 0 .88  0 0 0 0 .96  0 0 0 1.7 -.78"/>
    </filter>
    <linearGradient id="fs-band" gradientUnits="userSpaceOnUse" x1="560" y1="-60" x2="760" y2="420">
      <stop offset=".25" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".9"/><stop offset=".75" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="fs-topfade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
    <mask id="fs-mwmask"><rect width="${W}" height="440" fill="url(#fs-band)"/><rect width="${W}" height="190" fill="url(#fs-topfade)"/></mask>
    <radialGradient id="fs-moonhalo"><stop offset=".3" stop-color="#f4f1e8" stop-opacity=".16"/><stop offset=".6" stop-color="#f4f1e8" stop-opacity=".05"/><stop offset="1" stop-color="#f4f1e8" stop-opacity="0"/></radialGradient>
    <radialGradient id="fs-moondisc" cx=".46" cy=".44" r=".6"><stop offset="0" stop-color="#f7f5ef"/><stop offset=".85" stop-color="#efece3"/><stop offset="1" stop-color="#e4e0d4"/></radialGradient>
    <radialGradient id="fs-moonhalo2"><stop offset=".82" stop-color="#fbf8ef" stop-opacity=".35"/><stop offset="1" stop-color="#fff6e0" stop-opacity="0"/></radialGradient>
    <radialGradient id="fs-vinyl" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#3a3a40"/><stop offset=".6" stop-color="#1d1d22"/><stop offset="1" stop-color="#111114"/></radialGradient>
    <radialGradient id="fs-sheen" cx="0" cy="0" r="1" gradientUnits="objectBoundingBox"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity=".05"/></radialGradient>
    <radialGradient id="fs-labelshade" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#6b4a1f" stop-opacity=".35"/></radialGradient>
    <radialGradient id="fs-starglow"><stop offset="0" stop-color="#ffe7bd" stop-opacity=".5"/><stop offset=".35" stop-color="#ffb547" stop-opacity=".14"/><stop offset="1" stop-color="#ffb547" stop-opacity="0"/></radialGradient>
    <linearGradient id="fs-spike"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <linearGradient id="fs-rim" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffb547" stop-opacity=".95"/><stop offset="1" stop-color="#ffcf8a" stop-opacity="1"/></linearGradient>
    <radialGradient id="fs-figglow"><stop offset="0" stop-color="#ffb547" stop-opacity=".28"/><stop offset=".45" stop-color="#ff9a3c" stop-opacity=".1"/><stop offset="1" stop-color="#ff9a3c" stop-opacity="0"/></radialGradient>
    <filter id="fs-rimblur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>
    <linearGradient id="fs-meteor" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".9"/></linearGradient>
    <linearGradient id="fs-mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2420" stop-opacity="0"/><stop offset="1" stop-color="#2a2420" stop-opacity=".35"/></linearGradient>
    <linearGradient id="fs-fade" x1="0" y1="0" x2="0" y2="1"><stop offset=".86" stop-color="#0b0b0c" stop-opacity="0"/><stop offset="1" stop-color="#0b0b0c"/></linearGradient>
  </defs>

  <rect width="${W}" height="${H}" fill="url(#fs-sky)"/>
  <rect width="${W}" height="${H}" fill="url(#fs-horizon)"/>
  <g mask="url(#fs-mwmask)" opacity=".24"><rect width="${W}" height="440" filter="url(#fs-mwf)"/></g>
  <g class="fs-field">${starfield()}</g>
  <line class="fs-meteor" x1="0" y1="0" x2="120" y2="0" stroke="url(#fs-meteor)" stroke-width="1.3" stroke-linecap="round"/>
  ${skySvg}
  ${moon(...VIEW.moon)}

  <path d="M0 418 C160 396 300 404 460 414 S760 398 920 404 S1220 392 1400 402 L1400 ${H} L0 ${H} Z" fill="#15151b"/>
  <rect y="380" width="${W}" height="60" fill="url(#fs-mist)"/>
  <path d="M0 462 C220 432 420 452 640 446 S1040 426 1240 444 S1360 448 1400 446 L1400 ${H} L0 ${H} Z" fill="#101015"/>
  <path d="M0 512 C260 484 520 506 760 498 S1180 480 1400 494 L1400 ${H} L0 ${H} Z" fill="#0c0c10"/>
  <path d="M0 560 C140 540 230 538 300 548 C420 562 700 548 980 552 S1300 546 1400 550 L1400 ${H} L0 ${H} Z" fill="#08080a"/>
  ${figure(178, 552)}
  <rect width="${W}" height="${H}" fill="url(#fs-fade)" pointer-events="none"/>
</svg>
<div class="fs-card" aria-hidden="true"></div>`;

    // yıldız kartı
    const card = box.querySelector(".fs-card");
    const byCc = Object.fromEntries(pts.map((p) => [p.cc, p]));
    const show = (g) => {
      const p = byCc[g.dataset.cc];
      const top = [...p.artists].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([a]) => esc(a)).join(" · ");
      card.innerHTML = `<b>${flag(p.cc)} ${esc(trName.of(p.cc).toLocaleLowerCase("tr"))}</b><span>${p.n} sample${p.cont ? ` · ${p.cont}` : ""}</span><em>${top}</em><small>tıkla: kasada göster</small>`;
      card.classList.add("on");
      const br = box.getBoundingClientRect(), sr = g.querySelector(".core").getBoundingClientRect();
      const x = sr.left - br.left + sr.width / 2, y = sr.top - br.top;
      card.style.left = Math.min(Math.max(x, 130), br.width - 130) + "px";
      card.style.top = y - 14 + "px";
    };
    scratchMoon(box);
    box.querySelectorAll(".fs-star").forEach((g) => {
      g.addEventListener("mouseenter", () => show(g));
      g.addEventListener("focus", () => show(g));
      g.addEventListener("mouseleave", () => card.classList.remove("on"));
      g.addEventListener("blur", () => card.classList.remove("on"));
      const go = () => window.setFacet?.({ country: g.dataset.cc });
      g.addEventListener("click", go);
      g.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), go()));
    });
  }

  // mic check kesiti: resmî bir videonun o saniyesi, görünür küçük bir youtube kartında çalar.
  // id boşken tarayıcının konuşma sesi kullanılır.
  const MIC = { id: "IZSKD6DPmf4", start: 0 }; // shorts baştan sona çalar
  let micPlayer = null;
  function playMicClip(box) {
    if (!MIC.id || !window.YT?.Player) return false;
    let card = box.querySelector(".fs-mic");
    if (!card) {
      card = document.createElement("div");
      card.className = "fs-mic";
      card.innerHTML = `<div id="fsMicPlayer"></div><span>sagopa scratch'liyor</span><button class="fs-mic-x" type="button" aria-label="kapat">×</button>`;
      card.querySelector(".fs-mic-x").addEventListener("click", () => { micPlayer?.pauseVideo(); card.classList.remove("on"); });
      box.appendChild(card);
    }
    card.classList.add("on");
    const go = () => { micPlayer.seekTo(MIC.start, true); micPlayer.setVolume(100); micPlayer.playVideo(); };
    if (micPlayer) go();
    else micPlayer = new YT.Player("fsMicPlayer", { host: "https://www.youtube-nocookie.com", width: 200, height: 200, videoId: MIC.id,
      playerVars: { start: Math.floor(MIC.start), controls: 0, playsinline: 1, rel: 0 }, events: { onReady: go, onStateChange: (e) => { if (e.data === 0) card.classList.remove("on"); } } });
    return true;
  }

  // ay-plak: tut ve çevir. scratch sesi sentezlenir; yeterince çevrilince "dj mic check".
  function scratchMoon(box) {
    const moonG = box.querySelector(".fs-moon"), rec = moonG.querySelector(".fs-record"), hint = moonG.querySelector(".fs-mc");
    const disc = moonG.querySelector(".fs-moon-hit");
    const cx = +disc.getAttribute("cx"), cy = +disc.getAttribute("cy");
    let rot = 0, last = null, lastT = 0, down = false, travel = 0, cooldown = 0;
    let ac, osc, noise, bp, gain;

    function audio() {
      if (ac) return;
      ac = new (window.AudioContext || window.webkitAudioContext)();
      gain = ac.createGain(); gain.gain.value = 0;
      bp = ac.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 3.5;
      osc = ac.createOscillator(); osc.type = "sawtooth"; osc.frequency.value = 200;
      const nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = nb.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      noise = ac.createBufferSource(); noise.buffer = nb; noise.loop = true;
      const ng = ac.createGain(); ng.gain.value = 0.35;
      osc.connect(bp); noise.connect(ng).connect(bp); bp.connect(gain).connect(ac.destination);
      osc.start(); noise.start();
    }
    const angle = (e) => {
      const b = disc.getBoundingClientRect();
      return Math.atan2(e.clientY - (b.top + b.height / 2), e.clientX - (b.left + b.width / 2));
    };
    function micCheck() {
      const now = performance.now();
      if (now < cooldown) return;
      cooldown = now + 7000;
      hint.textContent = "dj mic check";
      moonG.classList.add("mc");
      setTimeout(() => { moonG.classList.remove("mc"); hint.textContent = "basılı tut, çevir"; }, 2400);
      if (playMicClip(box)) return;
      const clip = new Audio("assets/mic-check.mp3");
      clip.play().catch(() => {
        if (!("speechSynthesis" in window)) return;
        const say = (t, rate, pitch) => { const u = new SpeechSynthesisUtterance(t); u.lang = "en-US"; u.rate = rate; u.pitch = pitch; speechSynthesis.speak(u); };
        speechSynthesis.cancel();
        say("D J", 1.6, 0.6); say("D J", 1.6, 0.6); say("mic check", 1.05, 0.5);
      });
    }
    function move(e) {
      const a = angle(e), t = performance.now();
      if (last != null) {
        let da = a - last;
        if (da > Math.PI) da -= 2 * Math.PI;
        if (da < -Math.PI) da += 2 * Math.PI;
        const dt = Math.max(8, t - lastT), v = da / dt * 1000; // rad/s
        rot += (da * 180) / Math.PI * (down ? 1 : 0.25);
        rec.setAttribute("transform", `rotate(${rot.toFixed(2)} ${cx} ${cy})`);
        if (down && ac) {
          const s = Math.min(1, Math.abs(v) / 14);
          const at = ac.currentTime;
          osc.frequency.setTargetAtTime(140 + s * 620, at, 0.012);
          bp.frequency.setTargetAtTime(500 + s * 2600, at, 0.012);
          gain.gain.setTargetAtTime(s * 0.22, at, 0.01);
          gain.gain.setTargetAtTime(0, at + 0.06, 0.03);
          travel += Math.abs(da);
          if (travel > Math.PI * 5) { travel = 0; micCheck(); }
        }
      }
      last = a; lastT = t;
    }
    disc.addEventListener("pointerenter", () => moonG.classList.add("hover"));
    disc.addEventListener("pointerleave", () => { moonG.classList.remove("hover"); if (!down) last = null; });
    disc.addEventListener("pointermove", move);
    disc.addEventListener("pointerdown", (e) => {
      down = true; audio(); ac.resume(); try { disc.setPointerCapture(e.pointerId); } catch {}
      moonG.classList.add("grab"); last = angle(e); lastT = performance.now();
    });
    const up = () => { down = false; moonG.classList.remove("grab"); travel = 0; gain && gain.gain.setTargetAtTime(0, ac.currentTime, 0.02); };
    disc.addEventListener("pointerup", up);
    disc.addEventListener("pointercancel", up);
  }

  return { build };
})();
