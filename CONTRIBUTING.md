# Katkı

iki pikap açık kaynak bir hayran arşivi; ne kadar çok kulak, o kadar iyi arşiv. Katkılarınız kod için [MIT](LICENSE), veri için [CC BY 4.0](data/LICENSE.md) lisansıyla yayınlanır. Katkı vermenin iki yolu var.

## 1. Issue açmak (önerilen)

Kod bilmeniz gerekmez. [Yeni issue](https://github.com/emredoganer/sago/issues/new/choose) sayfasında iki şablon var:

- **Yeni sample:** Arşivde olmayan bir sample.
- **Düzeltme:** Yanlış eşleşme, açılmayan video, yanlış ülke ya da tür.

## 2. Pull request göndermek

1. Repoyu fork'layın ve bir dal açın.
2. Veri için `data/samples.json` dosyasını düzenleyin; kayıt yapısı README'de.
3. Siteyi yerelde açıp değişikliği kontrol edin: `python3 -m http.server 8765`
4. PR şablonundaki maddeleri işaretleyip gönderin.

`main` dalı korumalı: değişiklikler PR ile girer ve derleyen genellikle birkaç gün içinde inceler. İlk kez katkı veriyorsanız [good first issue](https://github.com/emredoganer/sago/labels/good%20first%20issue) etiketli işlere bakabilirsiniz.

## Kurallar

- **Kaynak şart.** Her kaydın en az bir kaynak linki olmalı. İki bağımsız kaynağı olan kayıt `doğrulandı`, tek kaynaklı kayıt `iddia` olarak işaretlenir.
- **Ses, söz ve görsel yok.** Repoya ses dosyası, şarkı sözü ya da kapak görseli eklenmez. Dinleme resmî YouTube oynatıcısıyla yapılır. Raftaki kapaklar repoya kopyalanmaz, Deezer'dan bağlantıyla yüklenir.
- **YouTube:** Mümkünse sanatçının resmî kanalındaki ya da "Topic" kanalındaki videoyu seçin. Video sitede oynatılabilir olmalı.
- **Saygı:** Tartışmalarda kişilere değil, kayıtlara odaklanın. Hakaret, nefret söylemi ve taciz içeren mesajlar silinir.
