# raw-samples.json notlarındaki Performer / Also on alanlarını samples.json'a taşır.
# type ve origYear yalnızca mevcut kayıttaki açık etiket veya doğrulanmış kaynakla doldurulur.
import json, re, sys

raw_path = sys.argv[1] if len(sys.argv) > 1 else "data/raw-samples.json"
data_path = sys.argv[2] if len(sys.argv) > 2 else "data/samples.json"
raw = json.load(open(raw_path))
data = json.load(open(data_path))
if len(raw) != len(data):
    raise SystemExit(f"kayıt sayısı uyuşmuyor: raw {len(raw)} / samples {len(data)}")

def note_field(notes, key):
    m = re.search(rf"{re.escape(key)}:\s*([^|]*)", notes or "")
    if not m:
        return None
    val = " ".join(m.group(1).split())
    return val or None

# type / origYear: tahmin yok. yıl yalnızca Wikipedia'da tek ve açık tarih varsa yazılır.
# 140 Cherry Falls yılı kaynaklarda 1999/2000 diye ayrışıyor → yıl boş.
# 156 parça adı kayıttaki başlıkla birebir örtüşmüyor → yıl boş.
CURATED = {
    140: {"type": "film müziği"},
    145: {"type": "film müziği", "origYear": 2002},  # https://en.wikipedia.org/wiki/À_la_folie..._pas_du_tout
    146: {"type": "oyun müziği", "origYear": 2001},  # https://en.wikipedia.org/wiki/Silent_Hill_2
    153: {"origYear": 1988},  # https://en.wikipedia.org/wiki/Descanso_Dominical
    156: {"type": "film müziği"},
    244: {"origYear": 1976},  # https://en.wikipedia.org/wiki/The_Last_Encore
}

filled_perf = filled_also = 0
for i, (src, rec) in enumerate(zip(raw, data)):
    if rec.get("id") != i:
        raise SystemExit(f"id sırası bozulmuş: index {i} id {rec.get('id')}")
    notes = src.get("notes") or ""
    perf = note_field(notes, "Performer")
    also = note_field(notes, "Also on")
    if perf:
        rec["performer"] = perf
        filled_perf += 1
    else:
        rec.pop("performer", None)
    if also:
        rec["alsoOn"] = also
        filled_also += 1
    else:
        rec.pop("alsoOn", None)
    extra = CURATED.get(i)
    if extra:
        if extra.get("type") and not rec.get("type"):
            rec["type"] = extra["type"]
        if extra.get("origYear") and not rec.get("origYear"):
            rec["origYear"] = extra["origYear"]

json.dump(data, open(data_path, "w"), ensure_ascii=False, separators=(",", ":"))
print(f"performer {filled_perf} · alsoOn {filled_also} · type {sum(1 for r in data if r.get('type'))} · origYear {sum(1 for r in data if r.get('origYear'))}")
