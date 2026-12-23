# 1) Sagopa parçası bulunamayan kayıtları daha geniş aramalarla yeniden dener.
# 2) Tüm video ID'lerinin gömülebilir olduğunu YouTube oEmbed ile kontrol eder; gömülemeyenleri bir sonraki adayla değiştirir.
import json, re, subprocess, sys, unicodedata, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor
data_path, cache_path = sys.argv[1], sys.argv[2]
d = json.load(open(data_path)); cache = json.load(open(cache_path))
def n(s):
    s = (s or "").lower().replace("ı", "i")
    s = unicodedata.normalize("NFKD", s); s = "".join(c for c in s if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9 ]", " ", s)
def toks(s): return {w for w in n(s).split() if len(w) > 2}
def search(q, k=8):
    if q in cache and len(cache[q]) >= k: return cache[q]
    out = subprocess.run(["yt-dlp", "--no-update", "--flat-playlist", "--print", "%(id)s\t%(title)s\t%(channel)s\t%(duration)s", f"ytsearch{k}:{q}"],
                         capture_output=True, text=True, timeout=90).stdout
    hits = [dict(id=p[0], title=p[1], channel=p[2], dur=p[3]) for p in (l.split("\t") for l in out.splitlines()) if len(p) == 4 and len(p[0]) == 11]
    cache[q] = hits
    return hits
ok_cache = {}
def embeddable(vid):
    if vid in ok_cache: return ok_cache[vid]
    try:
        urllib.request.urlopen(f"https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v={vid}&format=json", timeout=20).read()
        ok_cache[vid] = True
    except urllib.error.HTTPError:
        ok_cache[vid] = False
    except Exception:
        ok_cache[vid] = True  # ağ hatasında dokunma
    return ok_cache[vid]
BAD = {"sample", "serisi", "remix", "cover", "karaoke", "slowed", "reverb", "8d", "nightcore", "lyrics", "sozleri", "beat", "instrumental", "enstrumantal"}
def candidates(x):
    clean = re.sub(r"\(.*?\)", "", x["track"]).strip()
    tt = toks(clean)
    seen, out = set(), []
    for q in (f"Sagopa Kajmer {x['track']}", f"Sagopa Kajmer - {clean}", f"\"{clean}\" Sagopa Kajmer", f"{clean} Sagopa Kajmer Topic"):
        for i, h in enumerate(search(q)):
            if h["id"] in seen: continue
            seen.add(h["id"])
            ht = toks(h["title"]) | toks(h["channel"])
            if not tt or len(tt & toks(h["title"])) / len(tt) < 0.7: continue
            if BAD & set(n(h["title"]).split()): continue
            s = 2 - i * 0.1 + (1 if "topic" in n(h["channel"]) else 0) + (1 if "sagopa" in n(h["channel"]) else 0) + (0.5 if "sagopa" in n(h["title"]) else 0)
            out.append((s, h))
    return [h for s, h in sorted(out, key=lambda t: -t[0])]
missing = [x for x in d if not x.get("sagopaYt") and not x.get("producer")]
def fill(x):
    for h in candidates(x):
        if embeddable(h["id"]):
            x["sagopaYt"] = h["id"]; return f"+ {x['track']} => {h['title']} / {h['channel']}"
    return f"- {x['track']}"
with ThreadPoolExecutor(4) as ex:
    for line in ex.map(fill, missing): print(line)
# gömülebilirlik denetimi
ids = {x[k] for x in d for k in ("sagopaYt", "origYt") if x.get(k)}
with ThreadPoolExecutor(8) as ex: list(ex.map(embeddable, ids))
bad = [i for i in ids if not ok_cache[i]]
print("embed-off videos:", len(bad))
for x in d:
    for k in ("sagopaYt", "origYt"):
        if x.get(k) in bad:
            x[k] = None
            if k == "sagopaYt":
                print(fill(x), "(gömülemeyenin yerine)")
            x.pop("official", None) if k == "sagopaYt" and not x.get(k) else None
json.dump(d, open(data_path, "w"), ensure_ascii=False, separators=(",", ":"))
json.dump(cache, open(cache_path, "w"), ensure_ascii=False)
print("sagopa", sum(bool(x.get("sagopaYt")) for x in d), "orig", sum(bool(x.get("origYt")) for x in d), "of", len(d))
