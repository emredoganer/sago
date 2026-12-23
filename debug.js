// Mobil kaydırma hatasını yakalamak için geçici kayıt paneli. Yalnızca adres ?debug=1 içerirse yüklenir.
// Kaydeder: kaydırma sıçramaları, dokunma başlangıç/bitişi ve hedefi, ekran boyutu, odak,
// sayfa yüksekliği değişimi ve sayfayı kaydıran kod çağrıları (çağıran satırla birlikte).
(() => {
  const t0 = performance.now();
  const log = [];
  const ts = () => ((performance.now() - t0) / 1000).toFixed(2);
  const name = (el) => {
    if (!el || !el.tagName) return String(el);
    let s = el.tagName.toLowerCase();
    if (el.id) s += "#" + el.id;
    const c = typeof el.className === "string" ? el.className : el.className?.baseVal;
    if (c) s += "." + c.trim().split(/\s+/).slice(0, 2).join(".");
    const sec = el.closest?.("section, footer, header");
    if (sec && sec !== el) s += " @" + (sec.id || sec.tagName.toLowerCase());
    return s;
  };
  const caller = () => (new Error().stack || "").split("\n").slice(3, 5).map((l) => l.trim().replace(/^at /, "").replace(location.origin, "")).join(" < ");

  const box = document.createElement("div");
  box.style.cssText = "position:fixed;left:6px;right:6px;bottom:6px;z-index:99999;max-height:42vh;overflow:hidden;" +
    "background:rgba(0,0,0,.82);color:#9f9;font:10px/1.35 ui-monospace,Menlo,monospace;padding:6px 8px;border-radius:8px;" +
    "pointer-events:none;white-space:pre-wrap;word-break:break-all";
  const head = document.createElement("div");
  head.style.cssText = "color:#ffb547;margin-bottom:4px";
  const body = document.createElement("div");
  const copy = document.createElement("button");
  copy.textContent = "kaydı kopyala";
  copy.style.cssText = "position:fixed;right:8px;top:8px;z-index:100000;font:11px ui-monospace,monospace;" +
    "background:#ffb547;color:#000;border:0;border-radius:6px;padding:5px 8px";
  copy.onclick = () => navigator.clipboard?.writeText(head.textContent + "\n" + log.join("\n") + "\n" + navigator.userAgent)
    .then(() => (copy.textContent = "kopyalandı"), () => (copy.textContent = "kopyalanamadı"));
  box.append(head, body);
  addEventListener("DOMContentLoaded", () => document.body.append(box, copy));

  const add = (msg) => {
    log.push(`${ts()} ${msg}`);
    if (log.length > 400) log.shift();
    body.textContent = log.slice(-22).join("\n");
  };

  // kod tarafından yapılan kaydırma ve odak çağrıları
  for (const [obj, fn] of [[window, "scrollTo"], [window, "scrollBy"], [window, "scroll"], [Element.prototype, "scrollIntoView"],
    [Element.prototype, "scrollTo"], [Element.prototype, "scrollBy"], [HTMLElement.prototype, "focus"], [SVGElement.prototype, "focus"]]) {
    const orig = obj[fn];
    if (!orig) continue;
    obj[fn] = function (...a) {
      add(`CALL ${fn} ${this === window ? "window" : name(this)} ← ${caller()}`);
      return orig.apply(this, a);
    };
  }

  // dokunma
  let touching = false;
  addEventListener("touchstart", (e) => { touching = true; add(`touchstart y=${Math.round(e.touches[0].clientY)} ${name(e.target)}`); }, { passive: true, capture: true });
  addEventListener("touchend", (e) => { touching = false; add(`touchend ${name(e.target)} sy=${Math.round(scrollY)}`); }, { passive: true, capture: true });
  addEventListener("touchcancel", (e) => { touching = false; add(`touchcancel ${name(e.target)}`); }, { passive: true, capture: true });
  addEventListener("pointercancel", (e) => add(`pointercancel ${e.pointerType} ${name(e.target)}`), true);

  // ekran, odak, adres
  const vv = window.visualViewport;
  addEventListener("resize", () => add(`resize ${innerWidth}x${innerHeight}${vv ? ` vv=${Math.round(vv.width)}x${Math.round(vv.height)} scale=${vv.scale.toFixed(2)}` : ""}`));
  vv?.addEventListener("resize", () => add(`vv-resize ${Math.round(vv.width)}x${Math.round(vv.height)} scale=${vv.scale.toFixed(2)} off=${Math.round(vv.offsetTop)}`));
  addEventListener("focusin", (e) => add(`focusin ${name(e.target)}`), true);
  addEventListener("hashchange", () => add(`hashchange ${location.hash}`));
  addEventListener("pageshow", (e) => add(`pageshow persisted=${e.persisted}`));
  addEventListener("error", (e) => add(`ERROR ${e.message} ${e.filename?.split("/").pop()}:${e.lineno}`));

  // her karede: kaydırma sıçraması ve sayfa yüksekliği
  let lastY = scrollY, lastH = 0, lastW = 0, quiet = 0, lastT = performance.now(), slow = 0, frames = 0, fpsT = performance.now(), fps = 0;
  const frame = (now) => {
    const gap = now - lastT; lastT = now; frames++;
    if (now - fpsT > 1000) { fps = Math.round(frames * 1000 / (now - fpsT)); frames = 0; fpsT = now; }
    if (gap > 60 && document.visibilityState === "visible") { slow++; add(`yavaş kare ${Math.round(gap)}ms sy=${Math.round(scrollY)}`); }
    const y = scrollY, de = document.documentElement, h = de.scrollHeight, w = de.scrollWidth;
    const dy = y - lastY;
    if (Math.abs(dy) > 200) add(`JUMP ${Math.round(lastY)}→${Math.round(y)} (${dy > 0 ? "+" : ""}${Math.round(dy)}, ${Math.round(gap)}ms) ${touching ? "parmak ekranda" : "parmak yok"}`);
    if (lastH && Math.abs(h - lastH) > 2) add(`height ${lastH}→${h}`);
    if (lastW && w !== lastW) add(`scrollWidth ${lastW}→${w} (ekran ${innerWidth})`);
    if (dy !== 0) quiet = 0;
    else if (++quiet === 30 && !touching) add(`dur sy=${Math.round(y)}/${h - innerHeight} ${name(document.elementFromPoint(innerWidth / 2, innerHeight / 2))}`);
    lastY = y; lastH = h; lastW = w;
    head.textContent = `debug · ${fps}fps · yavaş ${slow} · sy=${Math.round(y)} / ${h - innerHeight} · ${innerWidth}x${innerHeight} · sw=${w}`;
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  add(`başladı ${innerWidth}x${innerHeight} dpr=${devicePixelRatio}`);
})();
