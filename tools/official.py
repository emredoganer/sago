# Sagopa'nın resmî kanalındaki videoları parça adlarıyla eşleştirip sagopaYt'yi bunlarla değiştirir.
import json, re, sys, unicodedata
data_path, chan_path = sys.argv[1], sys.argv[2]
def n(s):
    s = (s or "").lower().replace("ı", "i")
    s = unicodedata.normalize("NFKD", s); s = "".join(c for c in s if not unicodedata.combining(c))
    return " ".join(re.sub(r"[^a-z0-9 ]", " ", s).split())
def core(title):
    t = re.sub(r"\(.*?\)|\[.*?\]", " ", title)
    t = re.split(r"\s[-–]\s", t, maxsplit=1)[-1] if re.search(r"\s[-–]\s", t) else t
    t = re.split(r"\b(feat|ft)\b\.?", t, flags=re.I)[0]
    return n(t)
vids = []
for line in open(chan_path):
    p = line.rstrip("\n").split("\t")
    if len(p) == 2: vids.append((p[0], p[1], core(p[1])))
d = json.load(open(data_path))
hit = 0
for x in d:
    if x.get("producer"): continue
    tc = core(x["track"])
    if len(tc) < 3 or tc in ("intro", "outro", "giris", "final"): continue
    m = [v for v in vids if v[2] == tc] or [v for v in vids if len(tc) > 8 and (v[2].startswith(tc) or tc.startswith(v[2]) and len(v[2]) > 8)]
    if not m: continue
    tag = lambda v: n(v[1])
    inst = [v for v in m if "enstrumantal" in tag(v) or "instrumental" in tag(v)]
    vocal = [v for v in m if v not in inst and not any(w in tag(v) for w in ("teaser", "fragman", "live", "canli", "remix", " mix"))]
    if vocal:
        vocal.sort(key=lambda v: ("edit" in tag(v), len(v[1])))
        x["sagopaYt"] = vocal[0][0]; x["official"] = True; hit += 1
    if inst:
        x["instYt"] = inst[0][0]
    print(f"{x['track']}  =>  vokal:{vocal[0][1] if vocal else '-'}  |  enst:{inst[0][1] if inst else '-'}")
json.dump(d, open(data_path, "w"), ensure_ascii=False, separators=(",", ":"))
print("official vocal:", hit, "instrumental:", sum(1 for x in d if x.get("instYt")))
