# Her kayıt için orijinal şarkıyı ve Sagopa parçasını YouTube'da arar, ID'leri önbelleğe yazar.
import json, subprocess, sys, os
from concurrent.futures import ThreadPoolExecutor
data_path, cache_path = sys.argv[1], sys.argv[2]
d = json.load(open(data_path))
cache = json.load(open(cache_path)) if os.path.exists(cache_path) else {}
def search(q):
    if q in cache: return
    try:
        out = subprocess.run(["yt-dlp", "--no-update", "--flat-playlist", "--print",
            "%(id)s\t%(title)s\t%(channel)s\t%(duration)s", "ytsearch4:" + q],
            capture_output=True, text=True, timeout=60).stdout
    except Exception:
        return
    hits = []
    for line in out.splitlines():
        p = line.split("\t")
        if len(p) == 4 and len(p[0]) == 11:
            hits.append(dict(id=p[0], title=p[1], channel=p[2], dur=p[3]))
    cache[q] = hits
queries = set()
for x in d:
    a, t = x.get("artist"), x.get("title")
    if a and t and a != "?": queries.add(f"{a} {t}")
    queries.add("Sagopa Kajmer " + x["track"])
queries = sorted(queries)
with ThreadPoolExecutor(6) as ex:
    for i, _ in enumerate(ex.map(search, queries)):
        if i % 50 == 0:
            json.dump(cache, open(cache_path, "w"), ensure_ascii=False)
            print(i, len(queries), flush=True)
json.dump(cache, open(cache_path, "w"), ensure_ascii=False)
print("done", len(cache))
