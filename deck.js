// Ayrıntılı pikap çizimi (SVG). Her pikap kendi id önekiyle üretilir.
// Koordinatlar: viewBox 0 0 640 480. Tabla merkezi (250,240), ton kolu pivotu (548,108).
window.DeckSVG = (() => {
  const PLATTER = { x: 250, y: 240 };
  const PIVOT = { x: 548, y: 108 };

  function grooves() {
    // kanallar: ince halkalar, şarkı araları için birkaç düz bant
    const gaps = [96, 121, 139, 158, 171];
    let out = "";
    for (let r = 62; r <= 183; r += 1.35) {
      const gap = gaps.some((g) => Math.abs(r - g) < 1.4);
      const o = gap ? 0 : 0.05 + ((r * 7.3) % 1) * 0.07;
      if (o) out += `<circle cx="${PLATTER.x}" cy="${PLATTER.y}" r="${r.toFixed(2)}" fill="none" stroke="#fff" stroke-opacity="${o.toFixed(3)}" stroke-width=".55"/>`;
    }
    // kurşun giriş ve çıkış kanalları
    out += `<circle cx="${PLATTER.x}" cy="${PLATTER.y}" r="184.5" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width=".8"/>`;
    out += `<circle cx="${PLATTER.x}" cy="${PLATTER.y}" r="61" fill="none" stroke="#fff" stroke-opacity=".1" stroke-width=".8"/>`;
    return out;
  }

  function ticks(cx, cy, r1, r2, n, from, to, sw = 1, op = 0.5) {
    let s = "";
    for (let i = 0; i <= n; i++) {
      const a = ((from + ((to - from) * i) / n) * Math.PI) / 180;
      s += `<line x1="${(cx + r1 * Math.cos(a)).toFixed(2)}" y1="${(cy + r1 * Math.sin(a)).toFixed(2)}" x2="${(cx + r2 * Math.cos(a)).toFixed(2)}" y2="${(cy + r2 * Math.sin(a)).toFixed(2)}" stroke="#d8d8dc" stroke-opacity="${op}" stroke-width="${sw}"/>`;
    }
    return s;
  }

  function knurl(cx, cy, r, n) {
    let s = "";
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      s += `<line x1="${(cx + (r - 3) * Math.cos(a)).toFixed(2)}" y1="${(cy + (r - 3) * Math.sin(a)).toFixed(2)}" x2="${(cx + r * Math.cos(a)).toFixed(2)}" y2="${(cy + r * Math.sin(a)).toFixed(2)}" stroke="#000" stroke-opacity=".45" stroke-width="1"/>`;
    }
    return s;
  }

  function pitchScale() {
    let s = "";
    for (let i = 0; i <= 16; i++) {
      const y = 236 + i * 11.5;
      const major = i % 4 === 0;
      s += `<line x1="${major ? 571 : 575}" y1="${y}" x2="581" y2="${y}" stroke="#d8d8dc" stroke-opacity="${major ? 0.7 : 0.35}" stroke-width="1"/>`;
    }
    const labels = [["+8", 236], ["+4", 282], ["0", 328], ["-4", 374], ["-8", 420]];
    s += labels.map(([t, y]) => `<text x="566" y="${y + 3}" text-anchor="end" class="svg-tiny">${t}</text>`).join("");
    return s;
  }

  function build(p, side) {
    const P = PLATTER, V = PIVOT;
    return `
<svg class="deck-svg" viewBox="0 0 640 480" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${side} pikabı">
  <defs>
    <linearGradient id="${p}-plinth" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#232326"/><stop offset="1" stop-color="#141416"/>
    </linearGradient>
    <filter id="${p}-noise" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .05 0"/>
      <feComposite in2="SourceGraphic" operator="in"/>
    </filter>
    <linearGradient id="${p}-metal" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f1f1f3"/><stop offset=".45" stop-color="#a9a9ae"/><stop offset=".55" stop-color="#c9c9cd"/><stop offset="1" stop-color="#6e6e74"/>
    </linearGradient>
    <linearGradient id="${p}-metal-v" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ededf0"/><stop offset=".5" stop-color="#a5a5aa"/><stop offset="1" stop-color="#5f5f65"/>
    </linearGradient>
    <linearGradient id="${p}-tube" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#5c5c62"/><stop offset=".35" stop-color="#f4f4f6"/><stop offset=".6" stop-color="#b5b5ba"/><stop offset="1" stop-color="#55555b"/>
    </linearGradient>
    <radialGradient id="${p}-cap" cx=".35" cy=".3" r=".8">
      <stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#b9b9be"/><stop offset="1" stop-color="#5a5a60"/>
    </radialGradient>
    <radialGradient id="${p}-brushed" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#d6d6da"/><stop offset=".7" stop-color="#b3b3b8"/><stop offset="1" stop-color="#8a8a90"/>
    </radialGradient>
    <radialGradient id="${p}-vinyl" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#151517"/><stop offset=".9" stop-color="#0c0c0d"/><stop offset="1" stop-color="#19191b"/>
    </radialGradient>
    <linearGradient id="${p}-sheen" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="${p}-led" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#fff2c9"/><stop offset=".4" stop-color="#ffb547"/><stop offset="1" stop-color="#ffb547" stop-opacity="0"/>
    </radialGradient>
    <path id="${p}-labelpath" d="M ${P.x - 49} ${P.y} a 49 49 0 1 1 98 0 a 49 49 0 1 1 -98 0"/>
    <clipPath id="${p}-labelclip"><circle cx="${P.x}" cy="${P.y}" r="57.5"/></clipPath>
    <filter id="${p}-ink" x="${P.x - 58}" y="${P.y - 58}" width="116" height="116" filterUnits="userSpaceOnUse">
      <feTurbulence class="ink-noise" type="fractalNoise" baseFrequency=".032" numOctaves="4" seed="3"/>
      <feColorMatrix class="ink-color" type="matrix" values="0 0 0 0 .1  0 0 0 0 .1  0 0 0 0 .1  5 0 0 0 -2.4"/>
    </filter>
    <filter id="${p}-ink2" x="${P.x - 58}" y="${P.y - 58}" width="116" height="116" filterUnits="userSpaceOnUse">
      <feTurbulence class="ink-noise2" type="turbulence" baseFrequency=".06 .018" numOctaves="2" seed="9"/>
      <feColorMatrix class="ink-color2" type="matrix" values="0 0 0 0 .2  0 0 0 0 .4  0 0 0 0 .6  0 0 0 6 -2.2"/>
    </filter>
    <filter id="${p}-shadow" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="3" dy="6" stdDeviation="4" flood-color="#000" flood-opacity=".55"/>
    </filter>
  </defs>

  <!-- gövde -->
  <rect x="2" y="2" width="636" height="476" rx="26" fill="url(#${p}-plinth)" stroke="#2e2e32"/>
  <rect x="2" y="2" width="636" height="476" rx="26" filter="url(#${p}-noise)" fill="#fff"/>
  <rect x="3" y="3" width="634" height="474" rx="25" fill="none" stroke="#fff" stroke-opacity=".05"/>
  ${[[18, 18], [622, 18], [18, 462], [622, 462]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2" fill="url(#${p}-cap)"/><line x1="${x - 2}" y1="${y}" x2="${x + 2}" y2="${y}" stroke="#444" stroke-width=".8"/>`).join("")}

  <!-- tabla yuvası ve strobe halkası -->
  <circle cx="${P.x}" cy="${P.y}" r="216" fill="#0c0c0d"/>
  <circle cx="${P.x}" cy="${P.y}" r="214" fill="none" stroke="#fff" stroke-opacity=".04"/>
  <g class="spin" data-part="platter">
    <circle cx="${P.x}" cy="${P.y}" r="208" fill="url(#${p}-brushed)"/>
    <circle cx="${P.x}" cy="${P.y}" r="203.5" fill="none" stroke="#3c3c41" stroke-width="2.6" stroke-dasharray="2.2 3.1"/>
    <circle cx="${P.x}" cy="${P.y}" r="199" fill="none" stroke="#3c3c41" stroke-width="2.6" stroke-dasharray="2.2 3.3"/>
    <circle cx="${P.x}" cy="${P.y}" r="194.5" fill="none" stroke="#3c3c41" stroke-width="2.6" stroke-dasharray="2.2 3.5"/>
    <circle cx="${P.x}" cy="${P.y}" r="191" fill="#1b1b1d"/>
    <!-- plak -->
    <circle cx="${P.x}" cy="${P.y}" r="187" fill="url(#${p}-vinyl)"/>
    ${grooves()}
    <!-- etiket: yazısız, soyut mürekkep deseni; kenarda küçük baskı -->
    <circle cx="${P.x}" cy="${P.y}" r="58" class="label-disc" fill="#e6e0d2"/>
    <rect x="${P.x - 58}" y="${P.y - 58}" width="116" height="116" filter="url(#${p}-ink)" clip-path="url(#${p}-labelclip)"/>
    <rect x="${P.x - 58}" y="${P.y - 58}" width="116" height="116" filter="url(#${p}-ink2)" clip-path="url(#${p}-labelclip)" opacity=".55"/>
    <circle cx="${P.x}" cy="${P.y}" r="58" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="1.2"/>
    <circle cx="${P.x}" cy="${P.y}" r="54.5" fill="none" stroke="#000" stroke-opacity=".08"/>
    <text class="svg-label-small" transform="rotate(-62 ${P.x} ${P.y})"><textPath href="#${p}-labelpath" startOffset="0">${side === "A" ? "a" : "b"}   33⅓</textPath></text>
    <rect x="${P.x + 41}" y="${P.y - 4}" width="1.2" height="8" fill="#000" fill-opacity=".45"/>
    <rect x="${P.x + 43.5}" y="${P.y - 4}" width="1.2" height="8" fill="#000" fill-opacity=".45"/>
    <circle cx="${P.x}" cy="${P.y}" r="10" fill="none" stroke="#000" stroke-opacity=".12"/>
  </g>
  <!-- sabit ışık yansıması -->
  <path d="M ${P.x} ${P.y} L ${P.x + 187 * Math.cos(-1.05)} ${P.y + 187 * Math.sin(-1.05)} A 187 187 0 0 1 ${P.x + 187 * Math.cos(-0.72)} ${P.y + 187 * Math.sin(-0.72)} Z" fill="url(#${p}-sheen)" pointer-events="none"/>
  <path d="M ${P.x} ${P.y} L ${P.x + 187 * Math.cos(2.09)} ${P.y + 187 * Math.sin(2.09)} A 187 187 0 0 1 ${P.x + 187 * Math.cos(2.42)} ${P.y + 187 * Math.sin(2.42)} Z" fill="url(#${p}-sheen)" opacity=".8" pointer-events="none"/>
  <!-- mil -->
  <circle cx="${P.x}" cy="${P.y}" r="7" fill="#2a2a2d"/>
  <circle cx="${P.x}" cy="${P.y}" r="5" fill="url(#${p}-cap)"/>
  <circle class="platter-hit" cx="${P.x}" cy="${P.y}" r="208" fill="transparent"/>

  <!-- güç düğmesi ve hedef ışığı -->
  <g class="power">
    <circle cx="40" cy="438" r="25" fill="#0d0d0e"/>
    <circle cx="40" cy="438" r="21" fill="url(#${p}-metal)" filter="url(#${p}-shadow)"/>
    ${knurl(40, 438, 21, 48)}
    <circle cx="40" cy="438" r="14" fill="url(#${p}-brushed)"/>
    <line class="power-ind" x1="40" y1="438" x2="40" y2="426" stroke="#1a1a1c" stroke-width="2.4" stroke-linecap="round"/>
    <text x="40" y="408" text-anchor="middle" class="svg-tiny">güç</text>
  </g>
  <g class="target">
    <rect x="22" y="22" width="30" height="30" rx="7" fill="#0d0d0e"/>
    <circle cx="37" cy="37" r="9" fill="url(#${p}-metal-v)"/>
    <circle class="target-led" cx="37" cy="37" r="4.2" fill="#3b2f1d"/>
  </g>

  <!-- start / stop -->
  <g class="ctl start" role="button" tabindex="0" aria-label="başlat / durdur">
    <rect x="78" y="412" width="92" height="54" rx="9" fill="#0d0d0e"/>
    <rect x="81" y="414" width="86" height="48" rx="7" fill="url(#${p}-metal-v)" filter="url(#${p}-shadow)"/>
    <rect x="84" y="416" width="80" height="20" rx="5" fill="#fff" fill-opacity=".18"/>
    <text x="124" y="445" text-anchor="middle" class="svg-btn">start · stop</text>
    <circle class="run-led" cx="157" cy="425" r="3" fill="#3b2f1d"/>
  </g>

  <!-- 33 / 45 -->
  <g class="ctl rpm" data-rpm="33" role="button" tabindex="0" aria-label="33 devir">
    <rect x="182" y="436" width="46" height="26" rx="6" fill="#0d0d0e"/>
    <rect x="184" y="437" width="42" height="22" rx="5" fill="url(#${p}-metal-v)"/>
    <text x="205" y="452" text-anchor="middle" class="svg-btn">33</text>
    <rect class="rpm-led" x="197" y="430" width="16" height="2.4" rx="1.2" fill="#3b2f1d"/>
  </g>
  <g class="ctl rpm" data-rpm="45" role="button" tabindex="0" aria-label="45 devir">
    <rect x="234" y="436" width="46" height="26" rx="6" fill="#0d0d0e"/>
    <rect x="236" y="437" width="42" height="22" rx="5" fill="url(#${p}-metal-v)"/>
    <text x="257" y="452" text-anchor="middle" class="svg-btn">45</text>
    <rect class="rpm-led" x="249" y="430" width="16" height="2.4" rx="1.2" fill="#3b2f1d"/>
  </g>

  <!-- pitch -->
  <g class="pitch">
    <text x="596" y="220" text-anchor="middle" class="svg-tiny">pitch</text>
    ${pitchScale()}
    <rect x="590" y="228" width="12" height="200" rx="6" fill="#050506"/>
    <rect x="594.5" y="232" width="3" height="192" rx="1.5" fill="#000"/>
    <line x1="586" y1="328" x2="606" y2="328" stroke="#ffb547" stroke-opacity=".5" stroke-width="1"/>
    <g class="pitch-thumb" role="slider" tabindex="0" aria-label="pitch" aria-valuemin="-8" aria-valuemax="8" aria-valuenow="0">
      <rect x="578" y="314" width="36" height="28" rx="4" fill="url(#${p}-metal-v)" filter="url(#${p}-shadow)"/>
      ${[319, 323, 327, 331, 335].map((y) => `<line x1="582" y1="${y}" x2="610" y2="${y}" stroke="#000" stroke-opacity=".28" stroke-width="1"/>`).join("")}
      <line x1="578" y1="328" x2="614" y2="328" stroke="#ffb547" stroke-width="1.4"/>
    </g>
  </g>

  <!-- ton kolu tabanı -->
  <g class="arm-base">
    <circle cx="${V.x}" cy="${V.y}" r="46" fill="#0d0d0e"/>
    <circle cx="${V.x}" cy="${V.y}" r="42" fill="url(#${p}-brushed)" filter="url(#${p}-shadow)"/>
    ${ticks(V.x, V.y, 36, 41, 36, 0, 360, 0.8, 0.25)}
    <circle cx="${V.x}" cy="${V.y}" r="31" fill="#1c1c1f"/>
    <circle cx="${V.x}" cy="${V.y}" r="31" fill="none" stroke="#fff" stroke-opacity=".12"/>
    <!-- anti-skate -->
    <circle cx="${V.x + 4}" cy="${V.y + 66}" r="13" fill="#0d0d0e"/>
    <circle cx="${V.x + 4}" cy="${V.y + 66}" r="10" fill="url(#${p}-metal)"/>
    ${ticks(V.x + 4, V.y + 66, 14, 17, 6, 140, 400, 0.8, 0.5)}
    <line x1="${V.x + 4}" y1="${V.y + 66}" x2="${V.x + 10}" y2="${V.y + 59}" stroke="#222" stroke-width="1.6" stroke-linecap="round"/>
    <text x="${V.x + 26}" y="${V.y + 70}" class="svg-tiny">a-s</text>
  </g>

  <!-- kol dayanağı -->
  <g class="rest">
    <rect x="${V.x + 6}" y="352" width="16" height="30" rx="4" fill="#0d0d0e"/>
    <rect x="${V.x + 8}" y="352" width="12" height="24" rx="3" fill="url(#${p}-metal-v)"/>
    <path d="M ${V.x - 2} 352 q 16 -10 32 0" fill="none" stroke="url(#${p}-metal)" stroke-width="3" stroke-linecap="round"/>
  </g>

  <!-- cue kolu -->
  <g class="ctl cue" role="button" tabindex="0" aria-label="başa sar">
    <rect x="${V.x + 34}" y="${V.y + 104}" width="22" height="40" rx="5" fill="#0d0d0e"/>
    <path class="cue-lever" d="M ${V.x + 45} ${V.y + 136} L ${V.x + 45} ${V.y + 112}" stroke="url(#${p}-metal)" stroke-width="5" stroke-linecap="round"/>
    <circle class="cue-knob" cx="${V.x + 45}" cy="${V.y + 110}" r="5.5" fill="url(#${p}-cap)"/>
    <text x="${V.x + 45}" y="${V.y + 158}" text-anchor="middle" class="svg-tiny">cue</text>
  </g>

  <!-- ton kolu: pivot etrafında döner -->
  <g class="arm" filter="url(#${p}-shadow)">
    <!-- karşı ağırlık -->
    <rect x="${V.x - 7}" y="${V.y - 78}" width="14" height="40" rx="3" fill="url(#${p}-tube)"/>
    <rect x="${V.x - 18}" y="${V.y - 92}" width="36" height="34" rx="6" fill="url(#${p}-tube)"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => `<line x1="${V.x - 18}" y1="${V.y - 87 + i * 5}" x2="${V.x + 18}" y2="${V.y - 87 + i * 5}" stroke="#000" stroke-opacity=".22" stroke-width="1"/>`).join("")}
    <rect x="${V.x - 18}" y="${V.y - 66}" width="36" height="8" rx="2" fill="#1c1c1f"/>
    ${ticks(V.x, V.y - 62, 0, 0, 0, 0, 0)}
    <!-- kardan -->
    <circle cx="${V.x}" cy="${V.y}" r="22" fill="url(#${p}-metal)"/>
    <circle cx="${V.x}" cy="${V.y}" r="16" fill="#202023"/>
    <circle cx="${V.x}" cy="${V.y}" r="11" fill="url(#${p}-cap)"/>
    <circle cx="${V.x}" cy="${V.y}" r="3" fill="#2a2a2d"/>
    <!-- kol borusu -->
    <path d="M ${V.x} ${V.y + 12} L ${V.x} ${V.y + 196} Q ${V.x} ${V.y + 226} ${V.x - 18} ${V.y + 246}" fill="none" stroke="#2a2a2e" stroke-width="9" stroke-linecap="round"/>
    <path d="M ${V.x} ${V.y + 12} L ${V.x} ${V.y + 196} Q ${V.x} ${V.y + 226} ${V.x - 18} ${V.y + 246}" fill="none" stroke="url(#${p}-tube)" stroke-width="7" stroke-linecap="round"/>
    <path d="M ${V.x - 1.4} ${V.y + 14} L ${V.x - 1.4} ${V.y + 194}" stroke="#fff" stroke-opacity=".55" stroke-width="1.2"/>
    <!-- yükseklik halkası -->
    <rect x="${V.x - 7}" y="${V.y + 30}" width="14" height="10" rx="2" fill="url(#${p}-metal-v)"/>
    <!-- kafa -->
    <g transform="translate(${V.x - 18} ${V.y + 246}) rotate(40)">
      <rect x="-5" y="-6" width="10" height="10" rx="2" fill="url(#${p}-metal-v)"/>
      <path d="M -9 2 L 9 2 L 11 40 L -11 40 Z" fill="url(#${p}-metal)"/>
      <path d="M 9 8 L 26 4 Q 30 3 30 7 L 11 14" fill="url(#${p}-metal-v)"/>
      <rect x="-8" y="14" width="16" height="20" rx="2" fill="#141416"/>
      <rect x="-8" y="14" width="16" height="6" rx="1.5" fill="#ffb547" fill-opacity=".85"/>
      <path d="M -2 34 L 2 34 L 0 41 Z" fill="#d9d9dc"/>
    </g>
  </g>
</svg>`;
  }

  return { build, PLATTER, PIVOT };
})();
