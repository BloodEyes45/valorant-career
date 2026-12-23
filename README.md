# Valorant Career · 3.0 Beta

[Tarayıcıda oyna](https://bloodeyes45.github.io/valorant-career/)

Türkçe espor menajerlik simülasyonu. Bağımsız bir hayran projesidir. Riot Games tarafından desteklenmez. Takım adları, markalar ve görseller ilgili hak sahiplerine aittir.

## Oynanış

- Ana menüden oyuncu veya menajer kariyerine başla. Mevcut kadroyu incele ya da Türkiye elemelerinde kendi kulübünü kur.
- Harita atölyesinde iki nokta seçerek görüşü sına. Duvar çiz, siper yüksekliğini ayarla, kapı, halat ve portal ekle. Harita değişiklikleri aynı tarayıcıdaki kariyerlerde geçerlidir.
- Menajer panelinden transfer dönemlerini, transfer geçmişini, sosyal akışı, tesisleri ve turnuva eşleşmelerini incele. Oyuncu profilinden IGL talebini yanıtla.
- Son Maçlar bölümünde aynı oturumda oynanan son detaylı seriyi aç. Bir oyuncuya tıklayarak konumunu işaretle ve istatistiklerini filtrele. Isı haritaları, görüş, KAST ve ekonomi için tekrar ekranını kullan.
- Kayıtlar tarayıcıya özeldir. Başka bir adrese veya yerel dosyaya geçmeden önce kaydını Ayarlar üzerinden dışa aktar.

## Kapsam

13 harita var. Corrode ve Summit şematik prototiplerdir. Yükseklikler, pencereler ve engeller yaklaşık değerlerdir. Puan, finans, kişilik, haber ve kadro bilgileri oyun amaçlıdır. Bazı portreler eksiktir. Tekrar görüşü, sabit göz yüksekliğinden görüş ışınlarını gösterir. Günlük ilerleme maç gününde durur. Turnuva formatları ve etap süreleri kısmen simüle edilir.

Takvim referansı [VCT EMEA 2027](https://valorantesports.com/tr-TR/news/vct-emea-2027-the-season-explained) ve [VCT etkinlikleri](https://valorantesports.com/tr-TR/event/117286294141178231). Görsel kaynakları src/js/media.js ve src/js/photos.js içinde listelenir.

## Geliştirme

GitHub deposunda güncel kaynaklar src/ altında. Kök index.html web sürümüdür. Görseller önceki sürümün v2.4.html içindeki veri paketinden okunur. source.zip önceki 2.4 arşividir.

Node.js ile src/ içinde sırasıyla çalıştır.

```sh
node restore-assets.cjs
node package-release.cjs
node build-web.cjs
node audit-v3.cjs
node smoke.cjs
```

dist/index.html çevrimdışı bağımsız sürümdür. GitHub Pages için dist/web.html dosyasını kökteki index.html olarak kullan ve v2.4.html dosyasını koru. Yerel proje klasöründe assets zaten varsa ilk adımı atla.
