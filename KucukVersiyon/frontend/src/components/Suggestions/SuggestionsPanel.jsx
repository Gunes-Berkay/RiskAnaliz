import React from 'react';
import { AlertTriangle, CheckSquare, Square, ArrowLeft, ArrowRight, ShieldAlert, CheckCircle } from 'lucide-react';

export default function SuggestionsPanel({ suggestionsData, selectedIds, onToggleSelect, onSelectAll, onBack, onFinalize }) {
  const { projectName = 'Proje Risk Analizi', analysisSummary = '', suggestions = [] } = suggestionsData || {};

  const allSelected = suggestions.length > 0 && selectedIds.length === suggestions.length;

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title">
            <ShieldAlert className="text-primary" size={24} color="#fd7e14" />
            Adım 3: AI Kör Nokta ve Geliştirme Önerileri (Gap Analysis)
          </h2>
          <p className="card-subtitle">
            Projenizin departmanı, büyüklüğü ve teknolojilerine dayanarak RAG kurallarından çıkartılan ek potansiyel riskler.
          </p>
        </div>
      </div>

      {/* Analiz Özeti Kutusu */}
      {analysisSummary && (
        <div style={{ backgroundColor: '#e7f1ff', borderLeft: '4px solid #0d6efd', padding: '1rem 1.25rem', borderRadius: '6px', marginBottom: '1.75rem' }}>
          <h4 style={{ color: '#0d6efd', fontSize: '1rem', fontWeight: 700, marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
            💡 AI Değerlendirme Özeti:
          </h4>
          <p style={{ color: '#212529', fontSize: '0.95rem', margin: 0, lineHeight: 1.5 }}>
            {analysisSummary}
          </p>
        </div>
      )}

      {/* Toplu Seçim Çubuğu */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', paddingBottom: '0.75rem', borderBottom: '1px solid #dee2e6' }}>
        <span style={{ fontWeight: 600, color: '#495057' }}>
          Bulunan Potansiyel Öneriler ({suggestions.length} Adet):
        </span>
        <button
          type="button"
          className="btn btn-sm btn-outline-primary"
          onClick={onSelectAll}
          style={{ fontSize: '0.85rem' }}
        >
          {allSelected ? <CheckSquare size={16} /> : <Square size={16} />}
          {allSelected ? 'Tüm Seçimleri Kaldır' : 'Tüm Önerileri Kabul Et'}
        </button>
      </div>

      {/* Öneriler Listesi */}
      {suggestions.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem 1rem', color: '#6c757d' }}>
          <CheckCircle size={48} color="#198754" style={{ margin: '0 auto 1rem' }} />
          <h4>Ekstra Bir Kör Nokta Bulunamadı!</h4>
          <p>Mevcut risk analiziniz projeniz için son derece kapsamlı görünüyor.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {suggestions.map((item, idx) => {
            const isSelected = selectedIds.includes(item.id || `S0${idx+1}`);
            return (
              <div
                key={item.id || idx}
                className={`suggestion-item ${isSelected ? 'selected' : ''}`}
                onClick={() => onToggleSelect(item.id || `S0${idx+1}`)}
                style={{ cursor: 'pointer', border: isSelected ? '2px solid #0d6efd' : '1px solid #dee2e6' }}
              >
                <input
                  type="checkbox"
                  className="suggestion-checkbox"
                  checked={isSelected}
                  onChange={() => {}} // parent div click handles toggle
                  onClick={(e) => e.stopPropagation()}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px', marginBottom: '0.5rem' }}>
                    <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#212529', margin: 0 }}>
                      {item.title || item.potentialRisk || 'Öneri'}
                    </h4>
                    <span className="badge badge-blue">{item.category || 'Geliştirme Önerisi'}</span>
                  </div>

                  {item.reason && (
                    <p style={{ fontSize: '0.88rem', color: '#0d6efd', fontWeight: 600, margin: '0 0 0.5rem' }}>
                      🔍 Gerekçe: {item.reason}
                    </p>
                  )}

                  <p style={{ fontSize: '0.92rem', color: '#495057', margin: '0 0 0.75rem', lineHeight: 1.5 }}>
                    <strong>Tehdit/Etki:</strong> {item.potentialRisk || '-'}
                  </p>

                  {Array.isArray(item.recommendedMitigation) && item.recommendedMitigation.length > 0 && (
                    <div style={{ backgroundColor: '#f8f9fa', padding: '0.75rem 1rem', borderRadius: '4px', borderLeft: '3px solid #198754' }}>
                      <strong style={{ fontSize: '0.85rem', color: '#198754', display: 'block', marginBottom: '4px' }}>
                        🛡️ Önerilen Çözüm / Azaltma Eylemleri:
                      </strong>
                      <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.88rem', color: '#212529' }}>
                        {item.recommendedMitigation.map((m, i) => (
                          <li key={i} style={{ marginBottom: '2px' }}>{m}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2.5rem', paddingTop: '1.25rem', borderTop: '1px solid #dee2e6' }}>
        <button type="button" className="btn btn-secondary" onClick={onBack}>
          <ArrowLeft size={18} /> Geri Dön (Senaryo Seçimi)
        </button>
        <button
          type="button"
          className="btn btn-primary"
          onClick={onFinalize}
          style={{ padding: '0.85rem 2.25rem', fontSize: '1.05rem', backgroundColor: '#198754', borderColor: '#198754' }}
        >
          Seçilen {selectedIds.length} Öneriyle Analizi Tamamla ve Skorla <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
}
