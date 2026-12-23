# Orijinal sanatçıların ülkesini ve türlerini MusicBrainz'den çeker (saniyede 1 istek).
import json, sys, time, os, re, urllib.request, urllib.parse
data_path, out_path = sys.argv[1], sys.argv[2]
d = json.load(open(data_path))
cache = json.load(open(out_path)) if os.path.exists(out_path) else {}
UA = {"User-Agent": "sample-archive/0.1 (fan project)"}
def get(url):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=30) as r: return json.load(r)
def main_artist(a):
    # "A & B", "A feat. B", "A, B" → ilk sanatçı; film müzikleri için olduğu gibi bırak
    a = re.split(r"\s+(?:&|feat\.?|ft\.?|and|with|x|vs\.?)\s+|,\s*", a, flags=re.I)[0]
    return re.sub(r"\(.*?\)", "", a).strip()
artists = sorted({main_artist(x["artist"]) for x in d if x.get("artist") and x["artist"] != "?"})
for i, a in enumerate(artists):
    if a in cache: continue
    rec = {"query": a}
    try:
        q = urllib.parse.quote(f'artist:"{a}"')
        res = get(f"https://musicbrainz.org/ws/2/artist/?query={q}&limit=3&fmt=json")
        cands = [c for c in res.get("artists", []) if int(c.get("score", 0)) >= 90]
        if cands:
            c = cands[0]
            time.sleep(1.1)
            full = get(f"https://musicbrainz.org/ws/2/artist/{c['id']}?inc=genres+tags&fmt=json")
            area = full.get("area") or {}
            codes = area.get("iso-3166-1-codes") or []
            rec.update(mbid=c["id"], name=full.get("name"), country=full.get("country") or (codes[0] if codes else None),
                       area=area.get("name"), type=full.get("type"),
                       genres=[g["name"] for g in sorted(full.get("genres", []), key=lambda g: -g.get("count", 0))][:4],
                       tags=[t["name"] for t in sorted(full.get("tags", []), key=lambda t: -t.get("count", 0))][:4])
    except Exception as e:
        rec["error"] = str(e)[:120]
    cache[a] = rec
    if i % 20 == 0:
        json.dump(cache, open(out_path, "w"), ensure_ascii=False, indent=1); print(i, len(artists), flush=True)
    time.sleep(1.1)
json.dump(cache, open(out_path, "w"), ensure_ascii=False, indent=1)
print("done", len(artists), "with country", sum(1 for v in cache.values() if v.get("country")))
