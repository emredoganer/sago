# iki pikap

[![iki pikap: solda Sagopa Kajmer parçası, sağda orijinali, ortada crossfader](docs/ekran.jpg)](https://emredoganer.github.io/sago/)

**Sagopa Kajmer'in parçalarında saklı orijinaller, iki pikapta yan yana.**

→ **https://emredoganer.github.io/sago/**

Sagopa Kajmer'in parçalarında ve prodüktörlüğünü yaptığı parçalarda kullanılan sample'ları albüm albüm, kaynaklarıyla toplayan gayriresmî bir hayran arşivi. Sol pikapta Sagopa'nın parçası, sağ pikapta orijinali çalar; crossfader ile ikisi arasında geçilir.

> Bu site Sagopa Kajmer, Melankolia ya da herhangi bir plak şirketiyle bağlantılı değildir. Şarkı sözü, ses dosyası ya da kapak görseli barındırmaz. Parçalar resmî YouTube oynatıcısıyla dinlenir; raftaki kapaklar Deezer'dan bağlantıyla yüklenir.

## Neler var

- **İki pikap:** Plağı sürükleyerek sarabilir, 33/45 devir ve pitch ile hızı değiştirebilir, crossfader ile iki parçayı karıştırabilirsiniz.
- **Kasa:** Albümler plak kılıfı olarak dizili. Parça, yorumcu, sanatçı ya da şarkı adıyla arama yapılabilir. Her kaydın `#id` linki kopyalanıp X'te paylaşılabilir.
- **Sesin coğrafyası:** Sample'ların hangi ülkelerden ve türlerden geldiği haritada görünür. Ülke ve tür birlikte seçilince ikisine birden uyanlar kalır.
- **Raf:** Her bölme bir albüm, her sırt o albümde sample'lanan bir plak. Sırta tıklayınca plak orijinal kapağıyla öne gelir, oradan pikaplara konabilir.
- **Gece manzarası:** Footer'daki gökyüzünde her yıldız bir ülkeyi gösterir, çizgiler aynı kıtadaki ülkeleri birleştirir. Aydaki plak tutulup çevrilince scratch sesi çıkar.

## Veri

| Dosya | İçerik |
| --- | --- |
| `data/samples.json` | Sitenin okuduğu liste |
| `data/covers.json` | Orijinal plakların Deezer'daki kapak adresleri |
| `data/raw-samples.json` | Tüm alanlarıyla ham araştırma verisi |
| `data/discography.json` | Yayın tarihleriyle diskografi |
| `data/albums.json` | Wikipedia diskografisinde olup henüz sample'ı bilinmeyen albümler; kasada boş kılıf olarak görünür |
| `data/musicbrainz-artists.json` | MusicBrainz'den sanatçı ülkesi ve türleri |
| `data/country-overrides.json` | MusicBrainz'de bulunmayan ya da yanlış eşleşen sanatçıların elle girilen ülkeleri |

`performer` parçayı seslendiren kişiyi, `alsoOn` aynı parçanın geçtiği diğer yayınları gösterir. `origYear` yalnızca kaynakta yılı belli olan orijinallerde doludur.

`samples.json` içindeki bir kayıt:

```json
{
  "album": "Single (1998)", "year": 1998,
  "track": "İnkâr Boşuna (Yaşam Denen Komedi)",
  "performer": "Silahsız Kuvvet Feat. Ceza",
  "alsoOn": "Sözlerim Silahım (2001)",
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
- Nefretli Şirin – Sample Serisi (YouTube)
- YouTube'daki sample derleme videoları
- eski forum listeleri

X'te gördüğün bir sample için kasada parça ya da yorumcu adını ara, kaydı aç, **linki kopyala** ile `#id` bağlantısını yanıta yapıştır.

Ülke ve tür bilgisi MusicBrainz'den geliyor. MusicBrainz'de bulunamayan sanatçıların ülkesi Wikipedia ve sanatçı sayfalarından elle eklendi; bu kayıtlarda `countrySource: "elle"` yazar.

YouTube linkleri `tools/resolve.py` ve `tools/pick.py` ile otomatik eşleştirildi. Spotify linkleri arama linkidir. Bu yüzden yanlış eşleşme olabilir; görürseniz bildirin.

## Katkı

Proje açık kaynak; herkes katkı yapabilir. Kod bilmeden de olur:

- Sitede albümü açıp **sample öner** düğmesine basın; form doldurulmuş bir issue açar. Ya da doğrudan [issue açın](https://github.com/emredoganer/sago/issues/new/choose). Kaynağı olmayan öneriler eklenmez.
- Kod ya da veri değiştirmek isterseniz fork'layıp pull request gönderin.
- Fikirler ve sorular için [Discussions](https://github.com/emredoganer/sago/discussions).

Ayrıntılar [CONTRIBUTING.md](CONTRIBUTING.md) dosyasında; herkesin uyduğu kurallar [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) dosyasında.

## Araçlar

`tools/` klasöründeki betikler veriyi yeniden üretmek için. Python 3 yeterli, ek paket gerekmiyor; YouTube araması için ayrıca `yt-dlp` lazım.

- `geo.py`: MusicBrainz'den sanatçıların ülkesini ve türünü çeker. Sunucuyu yormamak için istekler arasında 1,5 saniye bekler.
- `enrich.py`: Bu bilgileri `samples.json` dosyasına yazar.
- `covers.py`: Orijinal plakların kapaklarını Deezer'da bulur; sanatçı ve şarkı adı tutmayan sonucu almaz.
- `notes.py`: `raw-samples.json` notlarındaki yorumcu ve diğer yayın bilgilerini `samples.json` dosyasına taşır.
- `resolve.py`, `pick.py`, `official.py`, `fill_embed.py`: Parçaları YouTube videolarıyla eşleştirir ve videoların sitede oynatılıp oynatılamadığını kontrol eder.

## Lisans

- Kod: [MIT](LICENSE)
- Derlenmiş veri (`data/`): [CC BY 4.0](data/LICENSE.md). Kaynak göstererek dilediğiniz gibi kullanabilirsiniz.

Şarkılar, kayıtlar ve kapaklar sahiplerine aittir; repoda bulunmazlar.

## Teşekkür

Bu arşiv, sample'ları yıllardır kulaktan bulup paylaşan hayranların emeğine dayanıyor.

Derleyen: [Emre Doğaner](https://github.com/emredoganer)
