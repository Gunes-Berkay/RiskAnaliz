import React from 'react';
import { Download, FileText, CheckCircle2, AlertOctagon, AlertTriangle, ShieldCheck, ArrowLeft, RotateCcw } from 'lucide-react';
import RiskMatrixChart from './RiskMatrixChart.jsx';

export default function Dashboard({ reportData, onDownloadDocx, onDownloadPdf, onReset, isDownloading }) {
  const { projectName = 'Proje Risk Analizi', summary = '', risks = [], scenario = 'Risk Analizi', totalRisks, highRiskCount, mediumRiskCount, lowRiskCount } = reportData || {};

  // Puanlama hesaplaması (eğer API doğrudan dönmediyse)
  const total = risks.length;
  const high = highRiskCount !== undefined ? highRiskCount : risks.filter(r => (r.score || 0) >= 13).length;
  const medium = mediumRiskCount !== undefined ? mediumRiskCount : risks.filter(r => (r.score || 0) >= 6 && (r.score || 0) < 13).length;
  const low = lowRiskCount !== undefined ? lowRiskCount : risks.filter(r => (r.score || 0) < 6).length;

  return (
    <div>
      {/* Üst Bilgi ve İndirme Çubuğu */}
      <div className="card" style={{ backgroundColor: '#ffffff', borderLeft: '6px solid #0d6efd' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <span className="badge badge-blue">{scenario}</span>
              <span style={{ fontSize: '0.85rem', color: '#6c757d' }}>| Rapor Tarihi: {new Date().toLocaleDateString('tr-TR')}</span>
            </div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#212529', margin: 0 }}>
              {projectName}
            </h1>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-outline-primary"
              onClick={onDownloadDocx}
              disabled={isDownloading}
              style={{ fontWeight: 700 }}
            >
              <FileText size={18} /> .DOCX İndir
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={onDownloadPdf}
              disabled={isDownloading}
              style={{ fontWeight: 700, backgroundColor: '#dc3545', borderColor: '#dc3545' }}
            >
              <Download size={18} /> .PDF Rapor İndir
            </button>
          </div>
        </div>
      </div>

      {/* İstatistikler (Stats Grid) */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#e7f1ff', color: '#0d6efd' }}>
            <ShieldCheck size={28} />
          </div>
          <div className="stat-info">
            <div className="stat-value">{total}</div>
            <div className="stat-label">Toplam Risk Sayısı</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#f8d7da', color: '#dc3545' }}>
            <AlertOctagon size={28} />
          </div>
          <div className="stat-info">
            <div className="stat-value" style={{ color: '#dc3545' }}>{high}</div>
            <div className="stat-label">Kritik (Yüksek) Risk</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#ffe5d0', color: '#fd7e14' }}>
            <AlertTriangle size={28} />
          </div>
          <div className="stat-info">
            <div className="stat-value" style={{ color: '#fd7e14' }}>{medium}</div>
            <div className="stat-label">Orta Seviye Risk</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#d1e7dd', color: '#198754' }}>
            <CheckCircle2 size={28} />
          </div>
          <div className="stat-info">
            <div className="stat-value" style={{ color: '#198754' }}>{low}</div>
            <div className="stat-label">Düşük Risk (Kontrol Altında)</div>
          </div>
        </div>
      </div>

      {/* Yönetici Özeti ve Recharts Matrisi Yan Yana / Alt Alta Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', margin: 0 }}>
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0d6efd', marginBottom: '1rem', borderBottom: '1px solid #dee2e6', paddingBottom: '0.75rem' }}>
              📋 Kurumsal Yönetici Özeti (Executive Summary)
            </h3>
            <p style={{ fontSize: '1rem', color: '#343a40', lineHeight: 1.7, margin: 0 }}>
              {summary || 'Bu rapor, projenize ait risklerin ISO 31000 prensipleri ve OWASP/PMBOK referans standartlarıyla değerlendirildiği kapsamlı analizi sunmaktadır.'}
            </p>
          </div>

          <div style={{ marginTop: '2rem', padding: '1rem', backgroundColor: '#f8f9fa', borderRadius: '8px', border: '1px solid #dee2e6' }}>
            <h5 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#495057', marginBottom: '0.5rem' }}>
              🛡️ Sonraki Önerilen Adımlar:
            </h5>
            <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.85rem', color: '#6c757d' }}>
              <li>Kritik dereceli (Kırmızı) riskler için acil durum planı ve sorumlu ataması yapın.</li>
              <li>İndirilen .docx raporunu proje paydaşlarıyla paylaşarak onay alın.</li>
            </ul>
          </div>
        </div>

        <div style={{ margin: 0 }}>
          <RiskMatrixChart risks={risks} />
        </div>
      </div>

      {/* Detaylı Risk Tablosu */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">🔍 Detaylı Risk Matrisi ve Çözüm Planları Tablosu</h3>
            <p className="card-subtitle">
              Her risk maddesinin olasılık, etki puanlaması ve profesyonel azaltma stratejileri aşağıdadır.
            </p>
          </div>
        </div>

        <div className="table-responsive">
          <table className="table">
            <thead>
              <tr>
                <th style={{ width: '6%' }}>ID</th>
                <th style={{ width: '20%' }}>Risk Başlığı & Kategori</th>
                <th style={{ width: '32%' }}>Açıklama & Tehdit Analizi</th>
                <th style={{ width: '10%', textAlign: 'center' }}>Olasılık</th>
                <th style={{ width: '10%', textAlign: 'center' }}>Etki</th>
                <th style={{ width: '10%', textAlign: 'center' }}>Skor</th>
                <th style={{ width: '12%' }}>Çözüm Durumu</th>
              </tr>
            </thead>
            <tbody>
              {risks.map((r, i) => {
                const score = r.score || (Number(r.likelihood) * Number(r.impact)) || 0;
                const badgeClass = score >= 13 ? 'badge-critical' : score >= 6 ? 'badge-medium' : 'badge-low';
                const levelText = r.riskLevel || (score >= 13 ? 'Kritik' : score >= 6 ? 'Orta' : 'Düşük');

                return (
                  <React.Fragment key={r.id || i}>
                    <tr>
                      <td style={{ fontWeight: 700, color: '#0d6efd', textAlign: 'center' }}>{r.id || `R0${i+1}`}</td>
                      <td>
                        <strong style={{ fontSize: '0.95rem', color: '#212529', display: 'block', marginBottom: '2px' }}>
                          {r.name || 'Risk'}
                        </strong>
                        <span className="badge badge-blue" style={{ fontSize: '0.7rem' }}>{r.category || '-'}</span>
                      </td>
                      <td style={{ color: '#495057', fontSize: '0.88rem' }}>{r.description || '-'}</td>
                      <td style={{ textAlign: 'center', fontWeight: 600 }}>{r.likelihood || '-'}/5</td>
                      <td style={{ textAlign: 'center', fontWeight: 600 }}>{r.impact || '-'}/5</td>
                      <td style={{ textAlign: 'center' }}>
                        <span className={`badge ${badgeClass}`} style={{ fontSize: '0.85rem' }}>
                          {score} ({levelText})
                        </span>
                      </td>
                      <td>
                        <span style={{ fontSize: '0.8rem', color: '#198754', fontWeight: 600 }}>
                          ✓ Çözüm Önerildi ({Array.isArray(r.mitigation) ? r.mitigation.length : 0} Adet)
                        </span>
                      </td>
                    </tr>
                    {/* Çözüm Önerisi Alt Satırı */}
                    {Array.isArray(r.mitigation) && r.mitigation.length > 0 && (
                      <tr style={{ backgroundColor: '#f8f9fa' }}>
                        <td></td>
                        <td colSpan={6} style={{ paddingTop: '8px', paddingBottom: '12px' }}>
                          <div style={{ borderLeft: '3px solid #0d6efd', paddingLeft: '12px' }}>
                            <strong style={{ fontSize: '0.82rem', color: '#0d6efd', display: 'block', marginBottom: '4px' }}>
                              🛡️ Bu Risk İçin Önerilen Aksiyon Planları (Mitigation):
                            </strong>
                            <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.85rem', color: '#343a40' }}>
                              {r.mitigation.map((m, mIdx) => (
                                <li key={mIdx} style={{ marginBottom: '2px' }}>{m}</li>
                              ))}
                            </ul>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Alt Kontrol Butonu */}
      <div style={{ display: 'flex', justifyContent: 'center', marginTop: '3rem', marginBottom: '2rem' }}>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onReset}
          style={{ padding: '0.85rem 2rem', fontSize: '1rem' }}
        >
          <RotateCcw size={18} /> Yeni Bir Proje Analizi Başlat
        </button>
      </div>
    </div>
  );
}
