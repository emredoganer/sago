# MusicBrainz sonuçlarını kayıtlara ekler: country (ISO alfa-2) ve genres (geniş tür aileleri, Türkçe).
import json, re, sys
data_path, mb_path = sys.argv[1], sys.argv[2]
d = json.load(open(data_path)); mb = json.load(open(mb_path))
FAM = [  # (aile, anahtar sözcükler) — sıra önemli: ilk eşleşen kazanır
  ("film, dizi & oyun", ["soundtrack", "film score", "score", "video game", "game music", "cinematic"]),
  ("klasik", ["classical", "baroque", "romantic", "opera", "orchestral", "chamber", "piano", "contemporary classical", "minimalism", "neoclassical"]),
  ("new age & ambient", ["new age", "ambient", "meditation", "downtempo", "chillout", "relaxation"]),
  ("hip hop", ["hip hop", "hip-hop", "rap", "boom bap", "turntablism", "trip hop"]),
  ("caz", ["jazz", "bossa", "swing", "bebop"]),
  ("soul & funk", ["soul", "funk", "r&b", "rhythm and blues", "disco", "motown"]),
  ("metal", ["metal"]),
  ("rock", ["rock", "punk", "grunge", "shoegaze", "post-rock", "psychedelic"]),
  ("elektronik", ["electronic", "techno", "house", "trance", "idm", "synth", "electro", "industrial", "breakbeat", "drum and bass"]),
  ("arap & orta doğu", ["arabic", "arab", "middle eastern", "rai", "khaleeji", "lebanese", "egyptian"]),
  ("türk müziği", ["turkish", "arabesk", "anatolian", "türk", "fasıl"]),
  ("hint & güney asya", ["indian", "bollywood", "filmi", "hindustani", "qawwali", "ghazal", "carnatic", "sitar"]),
  ("folk & dünya", ["folk", "world", "celtic", "flamenco", "fado", "chanson", "latin", "tango", "african", "desert blues", "mande", "balkan", "greek", "klezmer", "irish"]),
  ("pop", ["pop", "schlager", "europop", "ballad", "easy listening", "singer-songwriter"]),
  ("blues", ["blues"]),
]
def fam(words):
    out = []
    for w in words:
        w = w.lower()
        for name, keys in FAM:
            if any(k in w for k in keys):
                if name not in out: out.append(name)
                break
    return out[:2]
def main_artist(a):
    a = re.split(r"\s+(?:&|feat\.?|ft\.?|and|with|x|vs\.?)\s+|,\s*", a, flags=re.I)[0]
    return re.sub(r"\(.*?\)", "", a).strip()
fixed = 0
for x in d:
    x.pop("country", None); x.pop("genres", None)
    a = x.get("artist") or ""
    # film/oyun müziği ya da film/dizi diyaloğu: adlar sanatçı yerine yazılmış olabilir
    if re.search(r"soundtrack|ost\b|film müzi|\((film|dizi)\b", a + " " + (x.get("title") or ""), re.I):
        x["genres"] = ["film, dizi & oyun"]
    m = mb.get(main_artist(a)) or {}
    if m.get("country") and len(m["country"]) == 2 and m["country"] != "XW":
        x["country"] = m["country"]
    g = fam((m.get("genres") or []) + (m.get("tags") or []))
    if g:
        x["genres"] = list(dict.fromkeys((x.get("genres") or []) + g))[:2]
    if x.get("country") or x.get("genres"): fixed += 1
json.dump(d, open(data_path, "w"), ensure_ascii=False, separators=(",", ":"))
from collections import Counter
print("enriched", fixed, "/", len(d), "country", sum(1 for x in d if x.get("country")), "genre", sum(1 for x in d if x.get("genres")))
print(Counter(x.get("country") for x in d if x.get("country")).most_common(25))
print(Counter(g for x in d for g in x.get("genres", [])).most_common())
