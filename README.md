> **🌐 Canlı Web Portalı:** [**Vhesap & Vanaliz — Finans Portalını Aç (`ttanalizci-arch.github.io/Vhesap/`)**](https://ttanalizci-arch.github.io/Vhesap/)

[![Canlı Portalı Aç](https://img.shields.io/badge/Canlı_Portal-Vhesap_%26_Vanaliz-f59e0b?style=for-the-badge)](https://ttanalizci-arch.github.io/Vhesap/)

# Vhesap & Vanaliz — Finansal Hesaplama ve Kredi Analiz Portalı

**Doğrudan Erişim:** [Ana Portal](https://ttanalizci-arch.github.io/Vhesap/) • [Bireysel Finans & Kredi Simülasyonu](https://ttanalizci-arch.github.io/Vhesap/bireysel.html)

---

**Vhesap**; bireysel ve ticari kredilerin, karmaşık faiz yapılarının, mevduat getirilerinin ve enflasyon karşısındaki satın alma gücünün matematiksel analizini yapmak için geliştirilmiş ücretsiz ve açık kaynaklı bir finansal hesaplama aracıdır.

<!-- Mevcut README.md içeriğinizin geri kalanı buradan devam edebilir -->
Vhesap: Profesyonel Finansal Analiz ve CFO Karar Destek Ekosistemi

Vhesap; bireysel ve ticari kredilerin, karmaşık faiz yapılarının, mevduat getirilerinin ve enflasyon karşısındaki satın alma gücü değişimlerinin milimetrik hassasiyetle analiz edilmesi için tasarlanmış ileri seviye bir finansal kokpittir. Apple HIG (Human Interface Guidelines) standartlarına sadık kalınarak oluşturulan bu ekosistem, kullanıcılarına yalnızca standart bir hesap makinesi değil, adeta kişisel bir Finansal Direktör (CFO) deneyimi sunar.

🚀 Öne Çıkan Özellikler ve Modüller
Vhesap, paranın zaman değerini ve makroekonomik dinamiklerin borç/birikim dengesi üzerindeki etkisini çok boyutlu olarak ölçer.

1. Vanaliz PRO ve Bütünleşik Analiz Paneli
Finansal sağlığınızı korumak adına geliştirilen Vanaliz PRO, geliriniz ile taksit yükünüz arasındaki Finansal Stres (T/G) oranını anlık olarak analiz eder. Beklediğiniz enflasyon oranlarına ve alternatif yatırım getirilerine göre kredinizin "Reel Net Bugün Değeri'ni (NPV)" ortaya çıkarır. Kullanıcı ergonomisini ve veri okuma hızını en üst düzeye çıkarmak için, Finansal Kıyaslama Grafiği arayüzde doğrudan Kişisel Yıllık Enflasyon Beklentisi giriş alanının hemen altına konumlandırılmıştır. Bu sayede enflasyonun taksitleri nasıl erittiği eşzamanlı olarak görselleştirilir.

2. Esnek Ödeme ve Hassas Simülasyon Motoru
Kredi vadesi içinde yapılan ara ödemelerin "Vade Azaltma" veya "Taksit Düşürme" etkileri dinamik olarak simüle edilir. Algoritmamız, standart hesaplamaları bir adım öteye taşıyarak esnek ödemesiz dönem (grace-period) simülasyonlarında 21 günlük hassas periyot parametrelerini baz alır ve kıstelyevm farklarını kuruşu kuruşuna işler. Örneğin; aylık bazda %4.25 gibi spesifik ek hesap veya ihtiyaç kredisi faizlerinde dahi vergiler (BSMV/KKDF) dahil edilerek tam isabetli maliyet tabloları oluşturulur.

3. Toplu Para Asistanı (Akıllı Borç Kapatma)
Elinize geçen ekstra nakdin portföyünüzde nasıl değerlendirileceğini otomatik hesaplar. Matematiksel kârı en üst düzeye çıkaran "Çığ Yöntemi" (en yüksek faizden başlama) ile psikolojik motivasyonu hedefleyen "Kartopu Yöntemi" (en küçük bakiyeden başlama) stratejilerini karşılaştırmalı olarak sunar.

4. Ticari ve Bireysel Ekosistem Yönetimi

Bireysel: 2026 yılı güncel BDDK konut ve taşıt kredisi sınırlandırmalarını (ekspertiz/fatura değerine göre azami limit ve vade oranları) sistemde otomatik denetler.

Ticari: İşletmeler için karmaşık olan Rotatif, Spot ve İskonto/İştira kredilerini, banka komisyonları ve valör tarihleriyle birlikte konsolide bir ekstrede toplar.

5. Premium Raporlama (CFO Export)
Hesaplanan amortisman tabloları, alternatif yatırım simülasyonları ve risk raporları, html2pdf.js motoru sayesinde tek tıkla kurumsal düzeyde PDF raporlarına dönüştürülerek indirilebilir veya paylaşılabilir.

🛠 Teknik Altyapı ve Mimari
Vhesap, performans ve güvenliği bir araya getiren modern web teknolojileri üzerine inşa edilmiştir:

Frontend Mimari: HTML5, Tailwind CSS ve Vanilla JavaScript (ES6+). Mobil cihazlarda klavye kullanımı, viewport yönetimi ve özellikle iOS Safari için özel olarak optimize edilmiştir.

Backend ve Veri Senkronizasyonu: Karmaşık hesaplamaların yönetimi, kullanıcı oturumlarının güvenliği, anlık veri akışı ve çapraz platform senkronizasyonu için mimariye PHP ve Firebase entegre edilmiştir.

Sürdürülebilirlik ve Monetizasyon: Projenin kesintisiz gelişimi ve sunucu maliyetlerinin optimizasyonu amacıyla, kullanıcı deneyimini (UX) zedelemeyen, stratejik konumlandırılmış Google AdSense reklam ağları sisteme dahil edilmiştir. Enterprise yönetim paneli üzerinden tüm slotlar dinamik olarak yönetilebilir.

📖 Kullanım Kılavuzu
1. Modül Seçimi ve Hesaplama
Bireysel, Ticari veya Vadeli sekmelerinden ilgili ürün türünü seçin. Tutar, vade ve faiz parametrelerini girdiğinizde sistem vergi yüklerini (KKDF, BSMV, Stopaj) otomatik hesaplar.

2. Kredi Birleştirme (Refinansman) ve Ara Ödeme
Farklı bankalardaki borçlarınızı yapılandırmak isterseniz "Kredi Birleştirme Analizi" aracı ile yeni faiz oranının size kâr mı yoksa zarar mı getireceğini ölçün.

3. Karar Destek ve Arbitraj Kontrolü
Mevcut bir borcu tek seferde kapatmak ile o tutarı mevduata/yatırıma yönlendirip taksitleri oradan ödemek arasındaki "Başa Baş Brüt Getiri" oranını analiz ederek paranızın rotasını belirleyin.

⚠️ Yasal Uyarı
Vhesap tarafından sunulan simülasyonlar, ödeme planları ve algoritmik analizler tamamen bilgilendirme ve karar destek amacı taşımaktadır. Bankaların anlık değişebilen dosya masrafı politikaları, zorunlu sigorta primleri veya kuruma özel faiz değişiklikleri nedeniyle resmi tekliflerle farklılık gösterebilir. Nihai yatırım ve borçlanma kararlarınızı almadan önce profesyonel bir finans danışmanına veya ilgili finans kuruluşuna başvurmanız önerilir.

👨‍💻 Geliştirici
Vhesap Geliştirme Ekibi
"Veriyi bilgiye, bilgiyi finansal zekâya dönüştürür."

📜 Lisans
Bu proje özel mülkiyet altındadır. Tüm algoritmik hesaplama motorları, arayüz tasarımları ve veritabanı mimarisinin kullanım hakları saklıdır.
