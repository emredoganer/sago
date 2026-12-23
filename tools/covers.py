# Orijinal plakların kapaklarını Deezer'ın açık arama API'sinde bulur ve data/covers.json'a yazar.
# Görseller indirilmez; sitede Deezer'ın sunucusundan bağlantıyla yüklenir.
# Sanatçı ve şarkı adı eşleşmeyen sonuç alınmaz (yanlış kapak göstermektense kapaksız bırakır).
import json, re, sys, time, unicodedata, urllib.parse, urllib.request, difflib

data_path = sys.argv[1] if len(sys.argv) > 1 else "data/samples.json"
out_path = sys.argv[2] if len(sys.argv) > 2 else "data/covers.json"
d = json.load(open(data_path))
try:
    out = json.load(open(out_path))
except FileNotFoundError:
    out = {}

def norm(s):
    s = unicodedata.normalize("NFKD", s or "").encode("ascii", "ignore").decode().lower()
    s = re.sub(r"\(.*?\)|\[.*?\]", " ", s)
    return re.sub(r"[^a-z0-9]+", " ", s).strip()

def main_artist(a):
    a = re.split(r"\s+(?:&|feat\.?|ft\.?|and|with|x|vs\.?)\s+|,\s*", a or "", flags=re.I)[0]
    return re.sub(r"\(.*?\)", "", a).strip()

def get(q):
    url = "https://api.deezer.com/search?" + urllib.parse.urlencode({"q": q, "limit": 8})
    for _ in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "iki-pikap/0.1"}), timeout=20) as r:
                j = json.load(r)
            if j.get("error"):
                time.sleep(2); continue
            return j.get("data", [])
        except Exception:
            time.sleep(2)
    return []

def pick(hits, artist, title):
    a, t = norm(main_artist(artist)), norm(title)
    best, score = None, 0
    for h in hits:
        ha, ht = norm(h["artist"]["name"]), norm(h.get("title_short") or h["title"])
        sa = difflib.SequenceMatcher(None, a, ha).ratio()
        if a and (a in ha or ha in a): sa = max(sa, 0.95)
        st = difflib.SequenceMatcher(None, t, ht).ratio()
        if t and (t in ht or ht in t): st = max(st, 0.9)
        s = sa * 0.55 + st * 0.45
        if sa >= 0.8 and st >= 0.7 and s > score:
            best, score = h, s
    return best

SKIP = {"film dialogue", "ses efekti"}
keys = {}
for r in d:
    if r.get("type") in SKIP or not r.get("artist") or r["artist"] == "?" or not r.get("title"):
        continue
    keys.setdefault(f'{r["artist"]}|{r["title"]}', (r["artist"], r["title"]))

todo = [k for k in keys if k not in out]
print("eşsiz orijinal", len(keys), "aranacak", len(todo), flush=True)
for i, k in enumerate(todo):
    artist, title = keys[k]
    a = main_artist(artist)
    h = pick(get(f'artist:"{a}" track:"{title}"'), artist, title)
    if not h:
        time.sleep(0.15)
        h = pick(get(f"{a} {title}"), artist, title)
    if h and h.get("album", {}).get("cover_big"):
        al = h["album"]
        out[k] = {"cover": al["cover_big"], "album": al.get("title"), "link": h.get("link")}
    else:
        out[k] = None
    if i % 25 == 0:
        json.dump(out, open(out_path, "w"), ensure_ascii=False, indent=1)
        print(i, len(todo), flush=True)
    time.sleep(0.15)
json.dump(out, open(out_path, "w"), ensure_ascii=False, indent=1)
print("bulunan", sum(1 for v in out.values() if v), "/", len(out))
