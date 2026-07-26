import React from 'react';
import { FileCheck, Sparkles, ArrowLeft, ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react';

export default function ScenarioSelector({ selectedScenario, onSelect, onBack, onProceed }) {
  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title">
            <ShieldCheck className="text-primary" size={24} />
            Adım 2: İşlem Senaryosunu Seçin
          </h2>
          <p className="card-subtitle">
            Girdiğiniz proje ve risk metni üzerinde nasıl bir yapay zeka işlemi uygulanmasını istersiniz?
          </p>
        </div>
      </div>

      <div className="scenario-grid">
        {/* Senaryo 1 Karti */}
        <div
          className={`scenario-card ${selectedScenario === 'scenario1' ? 'selected' : ''}`}
          onClick={() => onSelect('scenario1')}
        >
          <div>
            <div className="icon-wrapper" style={{ backgroundColor: selectedScenario === 'scenario1' ? '#0d6efd' : '#e7f1ff' }}>
              <FileCheck size={26} />
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.75rem', color: '#212529' }}>
              Senaryo 1: Doğrudan Formatla ve Raporla
            </h3>
            <p style={{ fontSize: '0.9rem', color: '#6c757d', marginBottom: '1.25rem', lineHeight: 1.5 }}>
              Yazdığınız risk analizine <strong>hiçbir ekleme yapmadan</strong>, sadece yazım, imla kuralları ve profesyonel ifade yapısını düzenler. İçeriği ISO 31000 kurumsal rapor formatına dönüştürüp .docx ve .pdf olarak indirmeye hazır hale getirir.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
              <span className="badge badge-blue">✓ İmla & Yazım Düzeltme</span>
              <span className="badge badge-blue">✓ Orijinale Sadık</span>
              <span className="badge badge-blue">✓ Anında Raporlama</span>
            </div>
          </div>

          <div style={{ borderTop: '1px solid #dee2e6', paddingTop: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontWeight: 600, color: selectedScenario === 'scenario1' ? '#0d6efd' : '#6c757d' }}>
            <span>{selectedScenario === 'scenario1' ? 'Seçildi' : 'Bu Senaryoyu Seç'}</span>
            <CheckCircle2 size={20} color={selectedScenario === 'scenario1' ? '#0d6efd' : '#adb5bd'} />
          </div>
        </div>

        {/* Senaryo 2 Karti */}
        <div
          className={`scenario-card ${selectedScenario === 'scenario2' ? 'selected' : ''}`}
          onClick={() => onSelect('scenario2')}
          style={{ border: selectedScenario === 'scenario2' ? '2px solid #0d6efd' : '2px solid #b6d4fe' }}
        >
          <div>
            <div className="icon-wrapper" style={{ backgroundColor: selectedScenario === 'scenario2' ? '#0d6efd' : '#fff3cd', color: selectedScenario === 'scenario2' ? '#ffffff' : '#856404' }}>
              <Sparkles size={26} />
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.75rem', color: '#212529', display: 'flex', alignItems: 'center', gap: '8px' }}>
              Senaryo 2: AI Danışmanı ile Analizi Geliştir
              <span className="badge badge-medium" style={{ fontSize: '0.7rem' }}>Tavsiye Edilen</span>
            </h3>
            <p style={{ fontSize: '0.9rem', color: '#6c757d', marginBottom: '1.25rem', lineHeight: 1.5 }}>
              <strong>Multi-Step Pipeline & RAG</strong> kullanarak projenizin teknolojilerini ve departmanını analiz eder. Gözden kaçırmış olabileceğiniz (Kör Nokta) potansiyel riskleri ve önleyici çözümleri önerir. Orijinal analizinizle birleştirip tümüne <strong>Risk Skoru (1-25)</strong> atar.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
              <span className="badge badge-medium">★ Kör Nokta Tespiti (Ontology)</span>
              <span className="badge badge-medium">★ Olasılık x Etki Skorlaması</span>
              <span className="badge badge-medium">★ OWASP & PMBOK Desteği</span>
            </div>
          </div>

          <div style={{ borderTop: '1px solid #dee2e6', paddingTop: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontWeight: 600, color: selectedScenario === 'scenario2' ? '#0d6efd' : '#6c757d' }}>
            <span>{selectedScenario === 'scenario2' ? 'Seçildi' : 'Bu Senaryoyu Seç'}</span>
            <CheckCircle2 size={20} color={selectedScenario === 'scenario2' ? '#0d6efd' : '#adb5bd'} />
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2.5rem' }}>
        <button type="button" className="btn btn-secondary" onClick={onBack}>
          <ArrowLeft size={18} /> Geri Dön (Proje Bilgileri)
        </button>
        <button
          type="button"
          className="btn btn-primary"
          disabled={!selectedScenario}
          onClick={() => onProceed(selectedScenario)}
          style={{ padding: '0.85rem 2rem', fontSize: '1rem' }}
        >
          {selectedScenario === 'scenario1' ? 'Analizi Formatla ve Raporla' : 'Kör Noktaları ve Önerileri Bul'} <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
}
