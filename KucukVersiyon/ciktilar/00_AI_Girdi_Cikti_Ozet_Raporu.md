# 🤖 Antigravity RiskAI — Dil Modeli (Gemini) Örnek Girdi ve Çıktı Raporu

Bu doküman, Google Gemini (gemini-flash-latest) dil modelinin RAG (ISO 31000 / OWASP / PMBOK) kuralları ve Risk Ontolojisi ile nasıl çalıştığını kanıtlayan örnek girdi ve çıktıları barındırır.

---

## 📥 1. Sistem Girdisi (Örnek Proje Parametreleri)

Kullanıcı tarafından forma girilen örnek veriler:
- **Proje Adı:** Akıllı E-Ticaret Ödeme ve Stok Modülü
- **Departman:** Yazılım / Bilgi Teknolojileri
- **Takım & Süre:** 6 Kişi (2 Frontend, 2 Backend, 1 DevOps, 1 PM) | 4 Ay
- **Kullanılan Teknolojiler:** `React, Node.js, PostgreSQL, AWS S3, Redis`
- **Kullanıcının Yazdığı Taslak Risk Metni:**
```text
1- Yoğun kampanya günlerinde veritabanı kilitlenebilir veya çökebilir.
2- Kredi kartı ödemeleri sırasında 3D Secure entegrasyonunda zaman aşımı yaşanabilir ve sipariş kaybolabilir.
```

---

## 📤 2. Senaryo 1 Çıktısı: Doğrudan Formatlama ve ISO Raporu

Yapay zeka, kullanıcının metnine **hiçbir yeni madde eklemeden**, sadece anlatımı profesyonelleştirip neden-sonuç şablonuna oturtmuştur:

- **AI Yönetici Özeti:** *Kullanıcı tarafından iletilen veritabanı kilitlenmesi ve ödeme zaman aşımı riskleri, ISO 31000 standartlarına uygun olarak neden-sonuç ilişkisi çerçevesinde düzenlenmiş, imla ve teknik ifade kalitesi profesyonelleştirilmiştir.*
- **Oluşturulan Yapılandırılmış Risk Maddeleri:**
  1. **[R01] Yüksek Trafik Dönemlerinde Veritabanı Kilitlenmesi ve Kesinti Riski (Teknik)**
     - *Açıklama:* Yoğun kampanya dönemlerinde artan anlık sorgu trafiği ve bağlantı yükü sebebiyle veritabanının kilitlenmesi veya çökmesi, bunun sonucunda sistem genelinde hizmet kesintisi ve sipariş süreçlerinin aksaması.
     - *Olasılık: 3/5 | Etki: 4/5 | Skor: 12*
     - *Önerilen Çözüm:* [object Object] [object Object]

  1. **[R02] 3D Secure Ödeme Entegrasyonunda Zaman Aşımı ve Sipariş Verisi Kaybı Riski (Teknik)**
     - *Açıklama:* Kredi kartı ödeme adımlarında 3D Secure entegrasyonu esnasında yaşanabilecek zaman aşımları (timeout) sebebiyle doğrulama yanıtının alınamaması ve bunun sonucunda sipariş durum verilerinin kaybolması.
     - *Olasılık: 3/5 | Etki: 4/5 | Skor: 12*
     - *Önerilen Çözüm:* [object Object] [object Object]

### 📥 Senaryo 1 Belgeleri (İncelemek için tıklayın):
- 📄 [Senaryo1_Rapor.docx](file:///C:/Users/kapov/Desktop/FirmaProjeler/ProjeBuyukVersiyon/KucukVersiyon/ciktilar/Senaryo1_Rapor.docx)
- 📑 [Senaryo1_Rapor.pdf](file:///C:/Users/kapov/Desktop/FirmaProjeler/ProjeBuyukVersiyon/KucukVersiyon/ciktilar/Senaryo1_Rapor.pdf)
- 💾 [01_Senaryo1_AI_Ham_Cikti.json](file:///C:/Users/kapov/Desktop/FirmaProjeler/ProjeBuyukVersiyon/KucukVersiyon/ciktilar/01_Senaryo1_AI_Ham_Cikti.json)

---

## 🧠 3. Senaryo 2 Çıktısı: AI Kör Nokta Tespiti ve Skorlama (Tavsiye Edilen)

Yapay zeka, projenin teknolojilerinde **AWS S3** ve **PostgreSQL** kullanıldığını fark ederek RAG kurallarından ve Bilgi Ağacından şu **Kör Noktaları (Gap Analysis)** bulmuş ve önermiştir:

### 🔍 AI Tarafından Tespit Edilen Ekstra Kör Nokta Önerileri:
  - **[S01] Ödeme ve Stok API'lerinde Rate Limiting ve DoS Koruması Eksikliği (Güvenlik)**
    - *Gerekçe:* Node.js altyapısıyla geliştirilen ödeme ve stok API uç noktalarında aşırı istek sınırlaması (Rate Limiting) bulunmaması, bot saldırılarına ve stok manipülasyonuna davetiye çıkarır.
    - *Tehdit Analizi:* Kötü niyetli aktörlerin yetkisiz botlar ile stok API'lerine aşırı yüklenmesi veya brute-force ödeme denemeleri yapması sebebiyle servis dışı kalma (DoS) veya stok tutarsızlığı yaşanarak finansal kayıp ve itibar kaybı oluşması.
    - *Önerilen Aksiyonlar:* Önleyici: Node.js/Express katmanında 'express-rate-limit' kütüphanesi ve AWS WAF kullanarak API IP/kullanıcı bazlı istek limitleri tanımlanmalıdır. | Düzeltici: Şüpheli IP trafiğini otomatik tespit edip karantinaya alan alarm ve engelleme mekanizmaları devreye alınmalıdır.

  - **[S02] AWS S3 Nesne Depolama Güvenlik Yapılandırma Hatası (A05: Security Misconfiguration) (Güvenlik)**
    - *Gerekçe:* Projede AWS S3 kullanımı yer almaktadır; yetersiz IAM politikaları veya açık S3 bucket konfigürasyonları veri sızıntısına yol açabilir.
    - *Tehdit Analizi:* AWS S3 erişim izinlerinin ve IAM rollerinin en az yetki (Least Privilege) prensibine göre ayarlanmaması sebebiyle hassas müşteri/fatura veya sistem dosyalarının kamuya açık hale gelmesi ve bunun sonucunda KVKK/GDPR ihlali ve yasal yaptırımlarla karşılaşılması.
    - *Önerilen Aksiyonlar:* Önleyici: AWS S3 'Block Public Access' özelliği aktif edilmeli, dosyalar varsayılan olarak private tutulmalı ve erişimler IAM rolleri ve Pre-Signed URL'ler ile sınırlandırılmalıdır. | Düzeltici: AWS Config ve GuardDuty ile düzenli güvenlik taramaları çalıştırılarak yetki ihlalleri anında tespit edilip engellenmelidir.

  - **[S03] Redis Önbellek ile PostgreSQL Veritabanı Arasında Stok Senkronizasyon Kaybı (Race Condition) (Altyapı)**
    - *Gerekçe:* Yüksek performans için Redis, ana veri için PostgreSQL kullanılan stok modüllerinde eşzamanlı satın almalarda yarış durumu (Race Condition) riski yüksektir.
    - *Tehdit Analizi:* Yoğun kampanya anında aynı stok verisinin Redis ve PostgreSQL tarafında eşzamanlı güncellenmesi sırasında çakışma yaşanması sebebiyle var olmayan stokların satılması (Overselling) ve bunun sonucunda müşteri mağduriyeti ve operasyonel iptal maliyeti doğması.
    - *Önerilen Aksiyonlar:* Önleyici: Stok düşme işlemlerinde Redis üzerinde 'Distributed Lock' (Redlock algoritması) uygulanmalı ve veritabanı seviyesinde atomik (ACID) işlemler kullanılmalıdır. | Düzeltici: Redis ve PostgreSQL arasındaki stok uyumsuzluklarını arka planda periyodik olarak tarayıp düzelten senkronizasyon (Reconciliation) servisi yazılmalıdır.

  - **[S04] Kritik Rollerde (DevOps/PM) Tekil Personel Bağımlılığı (Single Point of Failure) (Yönetimsel)**
    - *Gerekçe:* PMBOK standartlarına göre 6 kişilik küçük bir takımda tek bir DevOps mühendisinin bulunması ciddi bir operasyonel kaynak riskidir.
    - *Tehdit Analizi:* Canlıya çıkış veya kriz anında (örn. kampanya günü) tek DevOps mühendisinin işten ayrılması, izinli veya erişilemez olması sebebiyle altyapı kesintilerine müdahale edilememesi ve yayının durması.
    - *Önerilen Aksiyonlar:* Önleyici: Backend geliştiricilerden en az birine temel CI/CD, AWS ve Redis/PostgreSQL altyapı müdahale yetkileri ve eğitimi verilerek 'Cross-Training' sağlanmalıdır. | Düzeltici: Tüm altyapı dağıtım adımları 'Infrastructure as Code' (Terraform/CloudFormation) ile dokümante edilip otomatize edilmelidir.

  - **[S05] Veritabanı Otomatik Yedekleme ve Felaket Kurtarma (Disaster Recovery) Eksikliği (Altyapı)**
    - *Gerekçe:* ISO 31000 kapsamında iş sürekliliği için PostgreSQL üzerinde felaket kurtarma ve otomatik yedekleme senaryolarının kurgulanmış olması zorunludur.
    - *Tehdit Analizi:* Sistemde oluşabilecek fiziksel bir veri merkezi arızası veya mantıksal veri bozulması sebebiyle sipariş ve stok verilerinin kalıcı olarak kaybolması ve sistemin saatlerce/günlerce hizmet verememesi.
    - *Önerilen Aksiyonlar:* Önleyici: PostgreSQL için Multi-AZ (Çoklu Bölge) mimarisi kurulmalı, günlük otomatik snapshot ve point-in-time recovery (PITR) yedekleme stratejisi aktif edilmelidir. | Düzeltici: Belirli periyotlarla Felaket Kurtarma (DR) simülasyonları ve yedekten geri dönme (Restore) testleri yapılmalıdır.

---

### 📊 Final Entegre Rapor (Orijinal Metin + AI Önerileri + 1-25 Matris Skorlama):

Kullanıcının 2 orijinal riski ile yapay zekanın sunduğu öneriler birleştirilerek nihai matris oluşturulmuştur:

- **[R01] Yoğun Trafik Dönemlerinde Veritabanı Kilitlenmesi ve Hizmet Dışı Kalması** ➔ **Skor: 20 (Kritik (13-25 arası))** [Olasılık: 4 x Etki: 5]
- **[R02] 3D Secure Ödeme Entegrasyonunda Zaman Aşımı ve Sipariş Kaybı** ➔ **Skor: 12 (Orta (6-12 arası))** [Olasılık: 3 x Etki: 4]
- **[R03] Ödeme ve Stok API'lerinde Rate Limiting Eksikliği ve DoS Saldırı Riski** ➔ **Skor: 16 (Kritik (13-25 arası))** [Olasılık: 4 x Etki: 4]
- **[R04] AWS S3 Depolama Yapılandırma Hatası ve Veri Sızıntısı Riski (OWASP A05)** ➔ **Skor: 10 (Orta (6-12 arası))** [Olasılık: 2 x Etki: 5]
- **[R05] Redis Önbellek ve PostgreSQL Stok Senkronizasyon Kaybı (Race Condition)** ➔ **Skor: 12 (Orta (6-12 arası))** [Olasılık: 3 x Etki: 4]
- **[R06] Kritik Rollerde Tekil Personel Bağımlılığı (Single Point of Failure)** ➔ **Skor: 12 (Orta (6-12 arası))** [Olasılık: 3 x Etki: 4]
- **[R07] Veritabanı Otomatik Yedekleme ve Felaket Kurtarma (DR) Eksikliği** ➔ **Skor: 10 (Orta (6-12 arası))** [Olasılık: 2 x Etki: 5]

### 📥 Senaryo 2 Belgeleri (İncelemek için tıklayın):
- 📄 [Senaryo2_AI_Gelistirmeli_Rapor.docx](file:///C:/Users/kapov/Desktop/FirmaProjeler/ProjeBuyukVersiyon/KucukVersiyon/ciktilar/Senaryo2_AI_Gelistirmeli_Rapor.docx)
- 📑 [Senaryo2_AI_Gelistirmeli_Rapor.pdf](file:///C:/Users/kapov/Desktop/FirmaProjeler/ProjeBuyukVersiyon/KucukVersiyon/ciktilar/Senaryo2_AI_Gelistirmeli_Rapor.pdf)
- 💾 [02_Senaryo2_Kor_Nokta_Onerileri.json](file:///C:/Users/kapov/Desktop/FirmaProjeler/ProjeBuyukVersiyon/KucukVersiyon/ciktilar/02_Senaryo2_Kor_Nokta_Onerileri.json)
- 💾 [03_Senaryo2_Final_Skorlu_Cikti.json](file:///C:/Users/kapov/Desktop/FirmaProjeler/ProjeBuyukVersiyon/KucukVersiyon/ciktilar/03_Senaryo2_Final_Skorlu_Cikti.json)
