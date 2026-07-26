import React, { useState } from 'react';
import { CheckCircle2, Clock, PlayCircle, AlertCircle, ArrowLeft, ArrowRight, User, Calendar, TrendingDown, Sparkles } from 'lucide-react';
import axios from 'axios';

export default function MitigationKanban({ project, onBack, onUpdateMitigation }) {
  const [mitigations, setMitigations] = useState(project?.mitigations || []);

  if (!project) return null;

  const handleStatusChange = async (mitId, newStatus) => {
    try {
      // Optimistic UI update
      setMitigations(prev => prev.map(m => m.id === mitId ? { ...m, status: newStatus } : m));
      
      // Backend update
      await axios.put(`http://localhost:5000/api/projects/${project.id}/mitigation/${mitId}`, { status: newStatus });
      if (onUpdateMitigation) onUpdateMitigation();
    } catch (err) {
      alert("Aksiyon durumu güncellenemedi.");
    }
  };

  const todoList = mitigations.filter(m => m.status === 'Beklemede');
  const inProgressList = mitigations.filter(m => m.status === 'Devam Ediyor');
  const doneList = mitigations.filter(m => m.status === 'Tamamlandı');

  const totalReduction = doneList.reduce((acc, m) => acc + (m.expectedRiskReduction || 0), 0);

  return (
    <div style={{ padding: '2rem 3rem', maxWidth: 1600, margin: '0 auto' }}>
      {/* Üst Bilgi ve Geri Butonu */}
      <div className="glass-card animate-fade-in" style={{
        marginBottom: '2rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1.5rem',
        background: 'linear-gradient(135deg, rgba(25, 135, 84, 0.1) 0%, rgba(25, 135, 84, 0.02) 100%)',
        border: '1px solid rgba(25, 135, 84, 0.3)'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.3rem' }}>
            <span className="badge badge-low">KANBAN ÇÖZÜM VE AZALTMA PANOSU</span>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Proje: {project.projectName}</span>
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, margin: 0 }}>📋 Sürükle & Bırak Çözüm Aksiyonları</h1>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', margin: '0.3rem 0 0' }}>
            Aksiyon kartlarını taşıyarak projenin kalıntı risk skorunu canlı olarak düşürün.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ textAlign: 'right' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', fontWeight: 600 }}>
              TAMAMLANAN ÖNLEMLERLE DÜŞEN SKOR:
            </span>
            <span style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '0.4rem', justifyContent: 'flex-end' }}>
              <TrendingDown size={24} /> -{totalReduction} Puan
            </span>
          </div>
          <button onClick={onBack} className="btn btn-outline" style={{ padding: '0.75rem 1.25rem' }}>
            <ArrowLeft size={18} /> Geri: 360° Risk Matrisi
          </button>
        </div>
      </div>

      {/* Kanban Kolonları */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '1.5rem' }}>
        {/* Kolon 1: Beklemede */}
        <div className="glass-card" style={{ background: 'var(--input-bg)', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '2px solid #fd7e14', paddingBottom: '0.75rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0, color: '#fd7e14', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Clock size={20} /> Beklemede (To-Do)
            </h3>
            <span className="badge badge-high">{todoList.length} Kart</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', minHeight: 300 }}>
            {todoList.length === 0 ? (
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontStyle: 'italic', textAlign: 'center', margin: 'auto 0' }}>Bekleyen aksiyon kalmadı.</p>
            ) : todoList.map(m => (
              <div key={m.id} style={{ padding: '1.25rem', background: 'var(--card-bg)', borderRadius: '14px', border: '1px solid var(--card-border)', boxShadow: '0 4px 10px rgba(0,0,0,0.05)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span className="badge badge-high" style={{ fontSize: '0.65rem' }}>Beklemede</span>
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--success)' }}>-{m.expectedRiskReduction} Puan Düşüş</span>
                </div>
                <p style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-main)', margin: '0 0 0.75rem', lineHeight: 1.4 }}>
                  {m.title}
                </p>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--text-muted)', borderTop: '1px solid var(--card-border)', paddingTop: '0.75rem' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><User size={14} /> {m.responsiblePerson}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Calendar size={14} /> {m.targetDate || 'Canlı Öncesi'}</span>
                </div>
                <div style={{ marginTop: '0.75rem', display: 'flex', justifyContent: 'flex-end' }}>
                  <button onClick={() => handleStatusChange(m.id, 'Devam Ediyor')} className="btn btn-outline" style={{ fontSize: '0.75rem', padding: '0.35rem 0.75rem', borderColor: '#0d6efd', color: '#0d6efd' }}>
                    Başla: Devam Ediyor <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Kolon 2: Devam Ediyor */}
        <div className="glass-card" style={{ background: 'var(--input-bg)', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '2px solid #0d6efd', paddingBottom: '0.75rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0, color: '#0d6efd', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <PlayCircle size={20} /> Devam Ediyor (In Progress)
            </h3>
            <span className="badge badge-medium">{inProgressList.length} Kart</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', minHeight: 300 }}>
            {inProgressList.length === 0 ? (
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontStyle: 'italic', textAlign: 'center', margin: 'auto 0' }}>İşleme alınan aksiyon yok.</p>
            ) : inProgressList.map(m => (
              <div key={m.id} style={{ padding: '1.25rem', background: 'var(--card-bg)', borderRadius: '14px', border: '1px solid var(--card-border)', boxShadow: '0 4px 10px rgba(0,0,0,0.05)', borderLeft: '4px solid #0d6efd' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span className="badge badge-medium" style={{ fontSize: '0.65rem' }}>Devam Ediyor</span>
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--success)' }}>-{m.expectedRiskReduction} Puan Düşüş</span>
                </div>
                <p style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-main)', margin: '0 0 0.75rem', lineHeight: 1.4 }}>
                  {m.title}
                </p>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--text-muted)', borderTop: '1px solid var(--card-border)', paddingTop: '0.75rem' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><User size={14} /> {m.responsiblePerson}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Calendar size={14} /> {m.targetDate || 'Canlı Öncesi'}</span>
                </div>
                <div style={{ marginTop: '0.75rem', display: 'flex', justifyContent: 'space-between' }}>
                  <button onClick={() => handleStatusChange(m.id, 'Beklemede')} className="btn btn-outline" style={{ fontSize: '0.75rem', padding: '0.35rem 0.6rem' }}>
                    <ArrowLeft size={14} /> Beklemede
                  </button>
                  <button onClick={() => handleStatusChange(m.id, 'Tamamlandı')} className="btn btn-success" style={{ fontSize: '0.75rem', padding: '0.35rem 0.75rem' }}>
                    <CheckCircle2 size={14} /> Tamamlandı
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Kolon 3: Tamamlandı */}
        <div className="glass-card" style={{ background: 'var(--input-bg)', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '2px solid #198754', paddingBottom: '0.75rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0, color: '#198754', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <CheckCircle2 size={20} /> Tamamlandı (Done)
            </h3>
            <span className="badge badge-low">{doneList.length} Kart</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', minHeight: 300 }}>
            {doneList.length === 0 ? (
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontStyle: 'italic', textAlign: 'center', margin: 'auto 0' }}>Henüz tamamlanan önlem yok.</p>
            ) : doneList.map(m => (
              <div key={m.id} style={{ padding: '1.25rem', background: 'var(--card-bg)', borderRadius: '14px', border: '1px solid var(--card-border)', boxShadow: '0 4px 10px rgba(0,0,0,0.05)', opacity: 0.85 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span className="badge badge-low" style={{ fontSize: '0.65rem' }}>✓ Tamamlandı</span>
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--success)' }}>-{m.expectedRiskReduction} Puan Uygulandı</span>
                </div>
                <p style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-main)', margin: '0 0 0.75rem', lineHeight: 1.4, textDecoration: 'line-through' }}>
                  {m.title}
                </p>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--text-muted)', borderTop: '1px solid var(--card-border)', paddingTop: '0.75rem' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><User size={14} /> {m.responsiblePerson}</span>
                  <button onClick={() => handleStatusChange(m.id, 'Devam Ediyor')} className="btn btn-outline" style={{ fontSize: '0.7rem', padding: '0.25rem 0.5rem' }}>
                    Geri Al
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
