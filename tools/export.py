import json,re,sys
S='/private/tmp/claude-501/s/767903598273/scratchpad/'
d=json.load(open(S+'sagopa-samples.json'))
def yid(u):
    m=re.search(r'(?:v=|youtu\.be/)([\w-]{11})',u or '')
    return m.group(1) if m else None
out=[]
for i,x in enumerate(d):
    notes=x.get('notes') or ''
    album=x.get('album') or 'Albümü eşleşmemiş'
    if album=='Bilinmiyor / single': album='Albümü belirsiz / single'
    src=[u for u in (x.get('source_url'),x.get('source_url_2')) if u]
    out.append(dict(
        id=i, album=album, year=x.get('album_year'),
        track=x['track'], artist=x.get('original_artist') or '?', title=x.get('original_title') or '?',
        origYear=x.get('original_year'), type=x.get('type') if x.get('type')!='unspecified' else None,
        verified=x['confidence']=='verified',
        producer='producer' in notes.lower(),
        performer=(re.search(r'Performer:\s*([^|]*)', notes).group(1).strip() or None) if re.search(r'Performer:\s*([^|]*)', notes) else None,
        alsoOn=(re.search(r'Also on:\s*([^|]*)', notes).group(1).strip() or None) if re.search(r'Also on:\s*([^|]*)', notes) else None,
        ytOriginal=yid(x.get('original_url')), originalUrl=x.get('original_url'),
        video=x.get('source_video'), sources=src))
json.dump(out,open(sys.argv[1],'w'),ensure_ascii=False,separators=(',',':'))
print(len(out), sum(o['producer'] for o in out), sum(bool(o['ytOriginal']) for o in out), sum(bool(o['video']) for o in out))
