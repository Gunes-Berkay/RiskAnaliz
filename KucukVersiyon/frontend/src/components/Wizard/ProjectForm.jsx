import React from 'react';
import { Sparkles, Building2, Users, Calendar, Code, FileText, ArrowRight } from 'lucide-react';

const PRESETS = [
  {
    label: "🛍️ E-Ticaret Ödeme Modülü",
    data: {
      projectName: "Akıllı E-Ticaret Ödeme ve Stok Sistemi",
      department: "Yazılım / Bilgi Teknolojileri",
      teamSize: "6 Kişi (2 Frontend, 2 Backend, 1 DevOps, 1 PM)",
      duration: "4 Ay",
      technologies: "React, Node.js, PostgreSQL, AWS S3, Redis",
      userRiskText: "1- Yoğun kampanya günlerinde veritabanı kilitlenebilir veya çökebilir.\n2- Kredi kartı ödemeleri sırasında 3D Secure entegrasyonunda zaman aşımı yaşanabilir ve sipariş kaybolabilir.\n3- Kullanıcılar sepete çok fazla ürün eklediğinde sunucu belleği dolabilir.\n4- Takımda AWS bulut altyapısını iyi bilen sadece bir kişi var, o ayrılırsa proje aksayabilir."
    }
  },
  {
    label: "🏥 Hastane Hasta Kayıt ve Randevu Portalı",
    data: {
      projectName: "Merkezi Hasta Randevu ve Teşhis Portalı",
      department: "Yazılım / Bilgi Teknolojileri",
      teamSize: "8 Kişi",
      duration: "6 Ay",
      technologies: "React, Java Spring Boot, MongoDB, Docker",
      userRiskText: "1- KVKK ve hasta verisi gizliliği ihlal edilebilir, yetkisiz personel hasta raporlarını görebilir.\n2- Gece saatlerinde yedekleme alınırken sistem yavaşlayabilir veya acil servis hasta girişi durabilir.\n3- Hastane mevcut veritabanından MongoDB'ye veri aktarımı yapılırken geçmiş hasta öyküleri silinebilir veya bozulabilir."
    }
  },
  {
    label: "📊 Finansal ERP ve Bütçe Dönüşümü",
    data: {
      projectName: "Kurumsal ERP Bütçe ve Muhasebe Entegrasyonu",
      department: "Finans / Muhasebe",
      teamSize: "5 Kişi (3 Finans Analisti, 2 Geliştirici)",
      duration: "9 Ay",
      technologies: "Oracle DB, SAP API, Python, PowerBI",
      userRiskText: "1- Kur dalgalanmaları nedeniyle yeni sunucu lisans maliyetleri bütçeyi %40 aşabilir.\n2- SAP ile yeni muhasebe modülü arasındaki gece mutabakatı (reconciliation) hatalı çalışırsa bilanço tutmayabilir.\n3- Değişim yönetimi eksikliği nedeniyle muhasebe çalışanları yeni ekranları kullanmayı reddedip eski excel dosyalarına devam edebilir."
    }
  }
];

export default function ProjectForm({ formData, onChange, onNext }) {
  const handlePresetClick = (presetData) => {
    Object.entries(presetData).forEach(([key, value]) => {
      onChange(key, value);
    });
  };

  const isFormValid = formData.projectName.trim() !== '' && formData.userRiskText.trim() !== '';

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title">
            <Building2 className="text-primary" size={24} />
            Adım 1: Proje ve Risk Analizi Bilgileri
          </h2>
          <p className="card-subtitle">
            Lütfen projenizin temel parametrelerini ve aklınızdaki veya mevcut risk analizi metnini girin.
          </p>
        </div>
      </div>

      {/* Hazır Senaryolar (Presets Bar) */}
      <div className="presets-bar">
        <span className="presets-label">
          <Sparkles size={16} /> Hazır Senaryolar (Hızlı Deneme):
        </span>
        {PRESETS.map((preset, idx) => (
          <button
            key={idx}
            type="button"
            className="btn btn-sm btn-outline-primary"
            onClick={() => handlePresetClick(preset.data)}
            style={{ backgroundColor: '#ffffff', fontWeight: 600 }}
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
        <div className="form-group">
          <label className="form-label">Proje Adı *</label>
          <input
            type="text"
            className="form-control"
            placeholder="Örn: Akıllı E-Ticaret Ödeme Sistemi"
            value={formData.projectName}
            onChange={(e) => onChange('projectName', e.target.value)}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Departman / Alan</label>
          <select
            className="form-control"
            value={formData.department}
            onChange={(e) => onChange('department', e.target.value)}
          >
            <option value="Yazılım / Bilgi Teknolojileri">Yazılım / Bilgi Teknolojileri</option>
            <option value="Finans / Muhasebe">Finans / Muhasebe</option>
            <option value="Üretim / Lojistik">Üretim / Lojistik</option>
            <option value="İnsan Kaynakları / Yönetim">İnsan Kaynakları / Yönetim</option>
            <option value="Diğer">Diğer</option>
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">
            <Users size={15} style={{ display: 'inline', marginRight: 4 }} /> Takım Büyüklüğü
          </label>
          <input
            type="text"
            className="form-control"
            placeholder="Örn: 5 Kişi (2 Dev, 1 QA...)"
            value={formData.teamSize}
            onChange={(e) => onChange('teamSize', e.target.value)}
          />
        </div>

        <div className="form-group">
          <label className="form-label">
            <Calendar size={15} style={{ display: 'inline', marginRight: 4 }} /> Proje Süresi / Takvimi
          </label>
          <input
            type="text"
            className="form-control"
            placeholder="Örn: 6 Ay"
            value={formData.duration}
            onChange={(e) => onChange('duration', e.target.value)}
          />
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">
          <Code size={15} style={{ display: 'inline', marginRight: 4 }} /> Kullanılan Teknolojiler / Araçlar
        </label>
        <input
          type="text"
          className="form-control"
          placeholder="Örn: React, Node.js, PostgreSQL, AWS S3, Docker"
          value={formData.technologies}
          onChange={(e) => onChange('technologies', e.target.value)}
        />
        <small style={{ color: 'var(--bs-gray-600)', fontSize: '0.8rem', marginTop: '4px', display: 'block' }}>
          💡 İpucu: Bu teknolojiler RAG ve Risk Bilgi Ağacı tarafından kör nokta (blind spot) kontrolü için kullanılacaktır.
        </small>
      </div>

      <div className="form-group" style={{ marginTop: '1.5rem' }}>
        <label className="form-label" style={{ fontSize: '1rem' }}>
          <FileText size={18} style={{ display: 'inline', marginRight: 6, verticalAlign: 'middle', color: 'var(--bs-blue)' }} />
          Mevcut Risk Analiziniz veya Öngördüğünüz Tehditler *
        </label>
        <textarea
          className="form-control"
          rows={6}
          placeholder="Projenizde neyin yanlış gidebileceğini, olası sorunları veya hazırladığınız taslak risk maddelerini buraya serbest metin veya maddeler halinde yazın..."
          value={formData.userRiskText}
          onChange={(e) => onChange('userRiskText', e.target.value)}
        />
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '2rem' }}>
        <button
          type="button"
          className="btn btn-primary"
          disabled={!isFormValid}
          onClick={onNext}
          style={{ padding: '0.85rem 2rem', fontSize: '1rem' }}
        >
          Senaryo Seçimine İlerle <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
}
