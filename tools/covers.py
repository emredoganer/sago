# Albümleri MusicBrainz release-group'larıyla eşleştirir; Cover Art Archive'da kapağı olanların URL'sini yazar.
# Görseller indirilmez: site, coverartarchive.org adresini doğrudan gösterir.
import json, re, sys, time, unicodedata, urllib.request, urllib.parse
data_path, out_path = sys.argv[1], sys.argv[2]
UA = {"User-Agent": "sample-archive/0.1 (fan project)"}
def get(url, method="GET"):
    req = urllib.request.Request(url, headers=UA, method=method)
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.status if method == "HEAD" else json.load(r)
def n(s):
    s = (s or "").lower().replace("ı", "i")
    s = unicodedata.normalize("NFKD", s); s = "".join(c for c in s if not unicodedata.combining(c))
    return " ".join(re.sub(r"[^a-z0-9 ]", " ", s).split())
d = json.load(open(data_path))
albums = sorted({x["album"] for x in d if x.get("album")})
# Sagopa'nın ve takma adlarının release-group listesi
rgs = []
for name in ["Sagopa Kajmer", "Silahsız Kuvvet", "Kuvvetmira", "Kolera", "Ceza", "Fuat", "Dr. Fuchs", "Abluka Alarm", "Asya Sentez", "Dumanyak", "Sahtiyan"]:
    res = get("https://musicbrainz.org/ws/2/artist/?query=" + urllib.parse.quote(f'artist:"{name}"') + "&limit=1&fmt=json")
    time.sleep(1.1)
    a = (res.get("artists") or [None])[0]
    if not a or int(a.get("score", 0)) < 95: continue
    off = 0
    while True:
        page = get(f"https://musicbrainz.org/ws/2/release-group?artist={a['id']}&limit=100&offset={off}&fmt=json")
        time.sleep(1.1)
        for g in page.get("release-groups", []):
            rgs.append(dict(id=g["id"], title=g["title"], artist=name))
        off += 100
        if off >= page.get("release-group-count", 0): break
print("release groups", len(rgs))
out = {}
for alb in albums:
    # "Ceza - Med-Cezir" → sanatçı + başlık; "Pesimist EP 6 (Ahmak Islatan)" → parantez dışı
    m = re.match(r"^(.+?) - (.+)$", alb)
    art, title = (m.group(1), m.group(2)) if m else ("Sagopa Kajmer", alb)
    t = n(re.sub(r"\(.*?\)", "", title))
    if not t or t in ("single", "bilinmiyor", "albumu eslesmemis", "albumu belirsiz single"): continue
    cands = [g for g in rgs if n(g["title"]) == t and (not m or n(g["artist"]) in n(art) or n(art) in n(g["artist"]))]
    if not cands:
        cands = [g for g in rgs if t and (n(g["title"]).startswith(t) or t.startswith(n(g["title"]))) and len(n(g["title"])) > 4]
    for g in cands[:3]:
        url = f"https://coverartarchive.org/release-group/{g['id']}/front-500"
        try:
            st = get(url, "HEAD")
        except Exception:
            st = 0
        time.sleep(0.4)
        if st in (200, 307, 302):
            out[alb] = dict(cover=url, mb=f"https://musicbrainz.org/release-group/{g['id']}", matched=g["title"])
            print("ok", alb, "->", g["title"]); break
    else:
        print("--", alb)
json.dump(out, open(out_path, "w"), ensure_ascii=False, indent=1)
print("covers", len(out), "of", len(albums))
