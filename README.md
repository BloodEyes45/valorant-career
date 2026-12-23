# Valorant Career · 2.4

Türkçe espor menajerlik oyunu. Bağımsız bir hayran projesidir. Riot Games tarafından desteklenmez. Takımlar, oyuncu adları, markalar ve görseller ilgili hak sahiplerine aittir.

## Çalıştırma

Tarayıcıda index.html dosyasını aç. Tek dosyalık dağıtımı kullanıyorsan önce dosyayı indir. Kaynak arşivini kullanıyorsan tüm klasörleri aynı dizine çıkart. Kayıtlar tarayıcıda saklanır. Dosyayı farklı bir dizine taşımadan önce Ayarlar üzerinden kaydını dışa aktar.

## Sürüm içeriği

- Ana menüde sürüm bildirimi, renk seçimi, görüş testi ve JSON plan çıktısı sunan harita atölyesi.
- Menajer başlangıcında üç bölgeden iş teklifleri veya mevcut bir Türkiye eleme kontenjanında kendi organizasyonunu oluşturma.
- Yönetim ekranında sekiz tesis, maç sonrası basın açıklaması, ilk beş sözü ve altı taksitli transfer.
- Haberler ve Transferler altında gelen teklifler. Kiralık oyuncu ve koçlar en geç sezon sonunda geri döner.
- Son detaylı serinin tur tekrarları aynı oturumda Son Maçlar alanında izlenebilir. Tekrarlar kayıt boyutu nedeniyle yeniden yükleme sonrası korunmaz.
- 11 haritada üstten görünüm, simülasyon için yaklaşık yükseklikler ve engeller. EMEA etaplarında sekiz partner ve dört bölgesel eleme bileti.

## Geliştirme

Kaynak klasöründe Node.js ile node package-release.cjs çalıştırarak dist/index.html üret. Testler için node release-test.cjs, node world-test.cjs, node qualifiers-test.cjs, node passages-test.cjs ve diğer test.cjs dosyalarını çalıştır.

Fotoğraf kaynakları js/media.js ve js/photos.js dosyalarında. Eksik portreler assets/eksikler.txt içinde. Puan, ücret, roller, maç sonuçları ve bazı kadro bilgileri simülasyon amaçlıdır. Bu özel depodaki görselleri yeniden dağıtmadan önce hakları kontrol et.
