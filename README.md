# iki pikap

[![iki pikap: solda Sagopa Kajmer parçası, sağda orijinali, ortada crossfader](docs/ekran.jpg)](https://emredoganer.github.io/sago/)

**Sagopa Kajmer'in parçalarında saklı orijinaller, iki pikapta yan yana.**

→ **https://emredoganer.github.io/sago/**

Sagopa Kajmer'in parçalarında ve prodüktörlüğünü yaptığı parçalarda kullanılan sample'ları albüm albüm, kaynaklarıyla toplayan gayriresmî bir hayran arşivi. Sol pikapta Sagopa'nın parçası, sağ pikapta orijinali çalar; crossfader ile ikisi arasında geçilir.

> Bu site Sagopa Kajmer, Melankolia ya da herhangi bir plak şirketiyle bağlantılı değildir. Şarkı sözü, ses dosyası ya da kapak görseli barındırmaz. Parçalar resmî YouTube oynatıcısıyla dinlenir.

## Neler var

- **İki pikap:** Plağı sürükleyerek sarabilir, 33/45 devir ve pitch ile hızı değiştirebilir, crossfader ile iki parçayı karıştırabilirsiniz.
- **Kasa:** Albümler plak kılıfı olarak dizili. Parça, sanatçı ya da şarkı adıyla arama yapılabilir.
- **Sesin coğrafyası:** Sample'ların hangi ülkelerden ve türlerden geldiği haritada görünür. Ülke ve tür birlikte seçilince ikisine birden uyanlar kalır.
- **Gece manzarası:** Footer'daki gökyüzünde her yıldız bir ülkeyi gösterir, çizgiler aynı kıtadaki ülkeleri birleştirir. Aydaki plak tutulup çevrilince scratch sesi çıkar.

## Veri

| Dosya | İçerik |
| --- | --- |
| `data/samples.json` | Sitenin okuduğu liste |
| `data/raw-samples.json` | Tüm alanlarıyla ham araştırma verisi |
| `data/discography.json` | Yayın tarihleriyle diskografi |
| `data/albums.json` | Wikipedia diskografisinde olup henüz sample'ı bilinmeyen albümler; kasada boş kılıf olarak görünür |
| `data/musicbrainz-artists.json` | MusicBrainz'den sanatçı ülkesi ve türleri |
| `data/country-overrides.json` | MusicBrainz'de bulunmayan ya da yanlış eşleşen sanatçıların elle girilen ülkeleri |

`samples.json` içindeki bir kayıt:

```json
{
  "album": "Single (1998)", "year": 1998,
  "track": "İnkâr Boşuna (Yaşam Denen Komedi)",
  "artist": "Haggard", "title": "Cantus Firmus In A-Minor", "origYear": 1997,
  "verified": true, "producer": false,
  "sources": ["https://eksisozluk.com/entry/…", "https://www.whosampled.com/sample/…"],
  "sagopaYt": "cAWTbDztpGE", "origYt": "4caPGY01ozI",
  "country": "DE"
}
```

### Nasıl doğrulanıyor?

Her kayıt iki etiketten birini taşır:

- **doğrulandı:** En az iki bağımsız kaynak aynı eşleşmeyi veriyor.
- **iddia:** Tek bir kaynağa ya da birbirini tekrar eden hayran listelerine dayanıyor; yanlış olabilir.

Başlıca kaynaklar:

- Ekşi Sözlük'teki [sagopa kajmer'in kullandığı samplelar](https://eksisozluk.com/sagopa-kajmerin-kullandigi-samplelar--5115222) başlığı
- WhoSampled
- YouTube'daki sample derleme videoları
- eski forum listeleri

Ülke ve tür bilgisi MusicBrainz'den geliyor. MusicBrainz'de bulunamayan sanatçıların ülkesi Wikipedia ve sanatçı sayfalarından elle eklendi; bu kayıtlarda `countrySource: "elle"` yazar.

YouTube linkleri `tools/resolve.py` ve `tools/pick.py` ile otomatik eşleştirildi. Spotify linkleri arama linkidir. Bu yüzden yanlış eşleşme olabilir; görürseniz bildirin.

## Katkı

Proje açık kaynak; herkes katkı yapabilir. Kod bilmeden de olur:

- Sitede albümü açıp **sample öner** düğmesine basın; form doldurulmuş bir issue açar. Ya da doğrudan [issue açın](https://github.com/emredoganer/sago/issues/new/choose). Kaynağı olmayan öneriler eklenmez.
- Kod ya da veri değiştirmek isterseniz fork'layıp pull request gönderin.
- Fikirler ve sorular için [Discussions](https://github.com/emredoganer/sago/discussions).

Ayrıntılar [CONTRIBUTING.md](CONTRIBUTING.md) dosyasında; herkesin uyduğu kurallar [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) dosyasında.

## Yerelde çalıştırma

Derleme adımı yok; site düz HTML, CSS ve JavaScript'ten oluşuyor. Proje klasöründe şunu çalıştırın:

```bash
python3 -m http.server 8765
```

Ardından http://localhost:8765 adresini açın. `main` dalına gelen her değişiklik birkaç dakika içinde GitHub Pages'te yayına girer.

### Araçlar

`tools/` klasöründeki betikler veriyi yeniden üretmek için. Python 3 yeterli, ek paket gerekmiyor; YouTube araması için ayrıca `yt-dlp` lazım.

- `geo.py`: MusicBrainz'den sanatçıların ülkesini ve türünü çeker. Sunucuyu yormamak için istekler arasında 1,5 saniye bekler.
- `enrich.py`: Bu bilgileri `samples.json` dosyasına yazar.
- `resolve.py`, `pick.py`, `official.py`, `fill_embed.py`: Parçaları YouTube videolarıyla eşleştirir ve videoların sitede oynatılıp oynatılamadığını kontrol eder.

### Ay-plak

Footer'daki ayın içindeki plak tutulup çevrilince tarayıcı bir scratch sesi üretir. Plak yeterince çevrilince küçük, görünür bir oynatıcı açılır ve bir scratch videosunun ilk birkaç saniyesi çalar. Video açılamazsa `assets/mic-check.mp3` dosyası çalınır; bu dosya henüz yok, hakkı sizde olan bir ses dosyasını bu adla ekleyebilirsiniz.

## Lisans

- Kod: [MIT](LICENSE)
- Derlenmiş veri (`data/`): [CC BY 4.0](data/LICENSE.md). Kaynak göstererek dilediğiniz gibi kullanabilirsiniz.

Şarkılar, kayıtlar ve kapaklar sahiplerine aittir; repoda bulunmazlar.

## Teşekkür

Bu arşiv, sample'ları yıllardır kulaktan bulup paylaşan hayranların emeğine dayanıyor.

Derleyen: [Emre Doğaner](https://github.com/emredoganer)
