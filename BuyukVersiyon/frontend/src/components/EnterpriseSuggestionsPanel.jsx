import React, { useState } from 'react';
import { ShieldAlert, CheckCircle2, AlertTriangle, ArrowRight, ArrowLeft, Loader2, Sparkles, Brain, CheckSquare, Square } from 'lucide-react';

export default function EnterpriseSuggestionsPanel({
  profilerResult = {},
  gaps = [],
  acceptedGaps = [],
  setAcceptedGaps,
  onBack,
  onRunAgentStep2,
  loading
}) {
  const handleToggleGap = (gap) => {
    const exists = acceptedGaps.some(g => g.id === gap.id || g.title === gap.title);
    if (exists) {
      setAcceptedGaps(prev => prev.filter(g => g.id !== gap.id && g.title !== gap.title));
    } else {
      setAcceptedGaps(prev => [...prev, gap]);
    }
  };

  const handleSelectAll = () => {
    if (acceptedGaps.length === gaps.length) {
      setAcceptedGaps([]);
    } else {
      setAcceptedGaps([...gaps]);
    }
  };

  return (
    <div className="glass-card animate-fade-in" style={{ maxWidth: 950, margin: '2rem auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--card-border)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
            <span className="badge badge-critical">AGENT 2: KÖR NOKTA DENETÇİSİ</span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Standart Çapraz Tarama</span>
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            🔍 Adım 4: Kör Nokta ve Öneri Onay Panosu
          </h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', margin: '0.2rem 0 0' }}>
            Denetçi yapay zeka, standartlar ve kurumsal hafızaya dayanarak aşağıdaki gizli tehlikeleri buldu. İstediklerinizi onaylayın.
          </p>
        </div>
        <button
          type="button"
          onClick={handleSelectAll}
          className="btn btn-outline"
          style={{ fontSize: '0.8rem', padding: '0.5rem 0.9rem', borderColor: 'var(--primary)', color: 'var(--primary)' }}
        >
          <CheckSquare size={16} /> {acceptedGaps.length === gaps.length ? 'Tümünün Seçimini Kaldır' : 'Tüm Önerileri Onayla'}
        </button>
      </div>

      {/* 1. Mimari Profil Özeti Kutusu */}
      {profilerResult.profileSummary && (
        <div style={{
          padding: '1.25rem',
          borderRadius: '16px',
          background: 'linear-gradient(135deg, rgba(13, 110, 253, 0.1) 0%, rgba(13, 110, 253, 0.02) 100%)',
          border: '1px solid rgba(13, 110, 253, 0.25)',
          marginBottom: '2rem'
        }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: '0 0 0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)' }}>
            <Brain size={18} /> Projenin Mimari Profili ve Risk Odak Alanları (Agent 1)
          </h3>
          <p style={{ fontSize: '0.92rem', color: 'var(--text-main)', margin: '0 0 0.75rem', lineHeight: 1.5 }}>
            {profilerResult.profileSummary}
          </p>
          {profilerResult.riskFocusAreas && (
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {profilerResult.riskFocusAreas.map((area, idx) => (
                <span key={idx} className="badge badge-medium" style={{ fontSize: '0.75rem' }}>
                  🎯 {area}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 2. Kör Noktalar Listesi */}
      <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span>⚡ Tespit Edilen Kör Nokta Önerileri ({gaps.length})</span>
        <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary)' }}>{acceptedGaps.length} Tanesi Onaylandı</span>
      </h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2.5rem' }}>
        {gaps.length === 0 ? (
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontStyle: 'italic', textAlign: 'center', padding: '2rem' }}>
            🎉 Harika! Denetçi yapay zeka bu proje parametrelerinde ek bir kör nokta bulamadı. Doğrudan final skorlamaya geçebilirsiniz.
          </p>
        ) : gaps.map((gap, idx) => {
          const isAccepted = acceptedGaps.some(g => g.id === gap.id || g.title === gap.title);
          return (
            <div
              key={idx}
              onClick={() => handleToggleGap(gap)}
              style={{
                padding: '1.25rem 1.5rem',
                borderRadius: '16px',
                background: isAccepted ? 'rgba(13, 110, 253, 0.08)' : 'var(--input-bg)',
                border: `2px solid ${isAccepted ? 'var(--primary)' : 'var(--card-border)'}`,
                cursor: 'pointer',
                transition: 'var(--transition)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', marginBottom: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ color: isAccepted ? 'var(--primary)' : 'var(--text-muted)' }}>
                    {isAccepted ? <CheckSquare size={22} /> : <Square size={22} />}
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
                      <span style={{ fontWeight: 700, fontSize: '1.05rem', color: isAccepted ? 'var(--primary)' : 'var(--text-main)' }}>
                        {gap.title}
                      </span>
                      {gap.standardRef && <span className="badge badge-critical" style={{ fontSize: '0.7rem' }}>{gap.standardRef}</span>}
                    </div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Kategori: {gap.category}</span>
                  </div>
                </div>
                <span className="badge badge-medium" style={{ fontSize: '0.75rem' }}>
                  {isAccepted ? '✓ ONAYLANDI' : '+ Ekle'}
                </span>
              </div>

              <div style={{ marginLeft: '2.25rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.88rem' }}>
                <p style={{ margin: 0, color: 'var(--text-main)' }}>
                  <strong>Neden Gözden Kaçtı / Tehdit Analizi:</strong> {gap.threatAnalysis || gap.reason}
                </p>
                <p style={{ margin: 0, color: 'var(--success)', background: 'rgba(25, 135, 84, 0.08)', padding: '0.5rem 0.8rem', borderRadius: '8px', borderLeft: '3px solid var(--success)' }}>
                  💡 <strong>Önerilen Çözüm Aksiyonu:</strong> {gap.recommendedAction}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Butonlar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--card-border)', paddingTop: '1.5rem' }}>
        <button type="button" onClick={onBack} className="btn btn-outline">
          <ArrowLeft size={18} /> Geri: Mülakat Ekranı
        </button>

        <button
          type="button"
          onClick={onRunAgentStep2}
          disabled={loading}
          className="btn btn-primary pulse-glow"
          style={{ padding: '0.9rem 2.2rem', fontSize: '1.05rem', background: 'linear-gradient(135deg, #0d6efd 0%, #dc3545 100%)' }}
        >
          {loading ? (
            <><Loader2 size={20} style={{ animation: 'spin 1s linear infinite' }} /> ⚖️ 5 Boyutlu Skorlama & Veritabanı Kaydı Yapılıyor...</>
          ) : (
            <><ShieldAlert size={20} /> ⚖️ Final Skorlamayı Çalıştır & Kaydet (Adım 5) <ArrowRight size={20} /></>
          )}
        </button>
      </div>
    </div>
  );
}
