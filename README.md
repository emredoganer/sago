# sample defteri

Sagopa Kajmer şarkılarında kullanılan sample'ların albüm albüm, kaynaklı, gayriresmî hayran arşivi.

Site düz HTML/CSS/JS'tir; derleme adımı yoktur. GitHub Pages doğrudan `main` dalının kökünden yayınlar.

## Veri

- `data/samples.json` — sitenin okuduğu sadeleştirilmiş liste.
- `data/raw-samples.json` — tüm alanlarıyla ham araştırma verisi.
- `data/discography.json` — yayın tarihleriyle diskografi.

Her kayıt `doğrulandı` (en az iki bağımsız kaynak) ya da `iddia` (tek hayran kaynağı) olarak işaretlidir. Kaynakların çoğu Ekşi Sözlük'teki "sagopa kajmer'in kullandığı samplelar" başlığı, Nefretli Şirin'in YouTube serisi, WhoSampled ve eski forum listeleridir.

## Katkı

Yanlış ya da eksik bir sample için issue açın; kaynağını (link) eklemeyi unutmayın.

## Yerelde çalıştırma

```bash
python3 -m http.server 8765
```

Bu site Sagopa Kajmer ya da plak şirketleriyle bağlantılı değildir. Şarkı sözü, kapak ya da ses dosyası barındırmaz.
