# Arama sonuçlarından en uygun videoyu seçer ve data/samples.json'a yazar.
import json, re, sys, unicodedata
data_path, cache_path = sys.argv[1], sys.argv[2]
d = json.load(open(data_path)); cache = json.load(open(cache_path))
def n(s):
    s = (s or "").lower().replace("ı", "i")
    s = unicodedata.normalize("NFKD", s); s = "".join(c for c in s if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9 ]", " ", s)
def toks(s): return {w for w in n(s).split() if len(w) > 2}
BAD = ("sample", "remix", "cover", "karaoke", "slowed", "reverb", "8d", "nightcore", "lyrics", "sozleri", "beat", "instrumental")
def pick(q, title, artist, sagopa):
    hits = cache.get(q) or []
    tt, at = toks(title), toks(artist)
    best, bs = None, 0
    for i, h in enumerate(hits):
        ht, hc = n(h["title"]), n(h["channel"])
        if not tt: continue
        over = len(tt & toks(ht)) / len(tt)
        if over < 0.6: continue
        s = over * 2 - i * 0.15
        if any(b in ht.split() for b in BAD): s -= 1.5
        if not sagopa and "sagopa" in ht: s -= 3
        if "topic" in hc: s += 1
        if at and (at & toks(hc) or at & toks(ht)): s += 1
        elif not sagopa: s -= 0.5
        if s > bs: best, bs = h, s
    return best["id"] if best and bs >= 1.2 else None
for x in d:
    clean = re.sub(r"\(.*?\)", "", x["track"]).strip()
    x["sagopaYt"] = pick("Sagopa Kajmer " + x["track"], clean, "sagopa kajmer silahsiz kuvvet", True)
    x["origYt"] = x.get("ytOriginal") or (pick(f"{x['artist']} {x['title']}", re.sub(r"\(.*?\)", "", x["title"]), x["artist"], False) if x["artist"] != "?" else None)
    x.pop("ytOriginal", None); x.pop("video", None); x.pop("originalUrl", None)
json.dump(d, open(data_path, "w"), ensure_ascii=False, separators=(",", ":"))
print("sagopa", sum(bool(x["sagopaYt"]) for x in d), "orig", sum(bool(x["origYt"]) for x in d), "both", sum(bool(x["sagopaYt"] and x["origYt"]) for x in d), "of", len(d))
