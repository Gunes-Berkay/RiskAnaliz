import React, { useState } from 'react';
import { ShieldAlert, Download, ArrowLeft, CheckCircle2, AlertTriangle, Clock, Layers, BarChart3, HelpCircle, TrendingDown } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

export default function EnterpriseRiskMatrix({ project, onBack, onOpenKanban }) {
  const [selectedCategory, setSelectedCategory] = useState('ALL');

  if (!project) return null;

  const risks = project.risks || [];
  const filteredRisks = selectedCategory === 'ALL' ? risks : risks.filter(r => r.category?.includes(selectedCategory));

  // Kategori seçeneklerini benzersiz bul
  const categories = ['ALL', ...new Set(risks.map(r => r.category || 'Genel'))];

  // Recharts 1: 5 Boyutlu Risk Ortalaması Radar Grafiği (Olasılık, Finansal, Operasyonel, İtibar, Algılanabilirlik)
  const avgLik = (risks.reduce((acc, r) => acc + (r.likelihood || 1), 0) / (risks.length || 1)).toFixed(1);
  const avgFin = (risks.reduce((acc, r) => acc + (r.financialImpact || 1), 0) / (risks.length || 1)).toFixed(1);
  const avgOps = (risks.reduce((acc, r) => acc + (r.operationalImpact || 1), 0) / (risks.length || 1)).toFixed(1);
  const avgRep = (risks.reduce((acc, r) => acc + (r.reputationalImpact || 1), 0) / (risks.length || 1)).toFixed(1);
  const avgDet = (risks.reduce((acc, r) => acc + (r.detectability || 1), 0) / (risks.length || 1)).toFixed(1);

  const radarData = [
    { subject: 'Olasılık', A: Number(avgLik), fullMark: 5 },
    { subject: 'Finansal Etki', A: Number(avgFin), fullMark: 5 },
    { subject: 'Operasyonel', A: Number(avgOps), fullMark: 5 },
    { subject: 'İtibar Etkisi', A: Number(avgRep), fullMark: 5 },
    { subject: 'Algılanabilirlik', A: Number(avgDet), fullMark: 5 }
  ];

  // Recharts 2: Her Risk İçin Ham Skor vs Kalıntı Skor (Bar Chart)
  const barData = risks.map(r => ({
    name: r.code || r.name?.slice(0, 10),
    hamSkor: r.score,
    kalintiSkor: r.residualScore
  }));

  return (
    <div style={{ padding: '2rem 3rem', maxWidth: 1600, margin: '0 auto' }}>
      {/* Üst Başlık ve İndirme Butonları */}
      <div className="glass-card animate-fade-in" style={{
        marginBottom: '2rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1.5rem',
        borderLeft: `6px solid ${project.riskScore >= 15 ? '#dc3545' : '#0d6efd'}`
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.3rem' }}>
            <span className={`badge ${project.riskScore >= 15 ? 'badge-critical' : 'badge-medium'}`}>
              {project.riskScore >= 15 ? 'KRİTİK RİSK SEVİYESİ' : 'KONTROL ALTINDA'}
            </span>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>ID: {project.id}</span>
          </div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, margin: 0 }}>{project.projectName}</h1>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', margin: '0.3rem 0 0' }}>
            🏢 {project.department} &bull; 💻 {project.technologies} &bull; 👤 Analist: {project.user?.name || 'Caner Kapov'}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button onClick={onOpenKanban} className="btn btn-primary pulse-glow" style={{ padding: '0.75rem 1.4rem' }}>
            📋 Kanban Aksiyon Panosu &bull; ({project.mitigations?.length || 0}) Aksiyon
          </button>
          <a href={`http://localhost:5000/api/reports/docx/${project.id}`} target="_blank" rel="noreferrer" className="btn btn-outline" title="Word İndir">
            <Download size={18} color="#0d6efd" /> DOCX
          </a>
          <a href={`http://localhost:5000/api/reports/pdf/${project.id}`} target="_blank" rel="noreferrer" className="btn btn-outline" title="PDF İndir">
            <Download size={18} color="#dc3545" /> PDF
          </a>
          <a href={`http://localhost:5000/api/reports/excel/${project.id}`} target="_blank" rel="noreferrer" className="btn btn-outline" title="Excel İndir">
            <Download size={18} color="#198754" /> XLSX
          </a>
        </div>
      </div>

      {/* 2. Yönetici Özeti (Executive Summary) Box */}
      <div className="glass-card" style={{ marginBottom: '2rem', background: 'var(--input-bg)' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 0.6rem', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          💡 360° Kurumsal Analiz ve Yönetici Özeti
        </h3>
        <p style={{ fontSize: '0.98rem', lineHeight: 1.6, margin: 0, color: 'var(--text-main)' }}>
          {project.executiveSummary || "Projenin 5 boyutlu risk değerlendirmesi tamamlanmış olup azaltma planları oluşturulmuştur."}
        </p>
      </div>

      {/* 3. Recharts 5 Boyutlu Radar ve Bar Grafikleri */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(480px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
        {/* Radar Chart: 5 Boyutlu Risk Etki Alanları */}
        <div className="glass-card">
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            🎯 5 Boyutlu Kurumsal Tehdit Radarı (1-5 Ölçeği)
          </h3>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                <PolarGrid stroke="var(--card-border)" />
                <PolarAngleAxis dataKey="subject" stroke="var(--text-main)" fontSize={12} fontWeight={600} />
                <PolarRadiusAxis angle={30} domain={[0, 5]} stroke="var(--text-muted)" fontSize={10} />
                <Radar name="Ortalama Etki Puanı" dataKey="A" stroke="#0d6efd" fill="#0d6efd" fillOpacity={0.4} />
                <Tooltip contentStyle={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: '10px' }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bar Chart: Risk Maddelerinde Ham vs Kalıntı Skor */}
        <div className="glass-card">
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            📉 Tehdit Başına Kalıntı Risk Düşüşü (Ham vs Kalıntı)
          </h3>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} />
                <YAxis stroke="var(--text-muted)" fontSize={12} />
                <Tooltip contentStyle={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: '10px' }} />
                <Legend />
                <Bar dataKey="hamSkor" name="İlk Ham Skor" fill="#dc3545" radius={[6, 6, 0, 0]} />
                <Bar dataKey="kalintiSkor" name="Önlem Sonrası Kalıntı" fill="#198754" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 4. Risk Kütüğü Tablosu & Kategori Filtresi */}
      <div className="glass-card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0 }}>📋 Detaylı Kurumsal Risk Kütüğü (Register)</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '0.2rem 0 0' }}>
              Her riskin 5 boyutlu dökümünü ve kalıntı risk hedeflerini inceleyin.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {categories.map((cat, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedCategory(cat)}
                className={`btn ${selectedCategory === cat ? 'btn-primary' : 'btn-outline'}`}
                style={{ padding: '0.4rem 0.9rem', fontSize: '0.8rem', borderRadius: '8px' }}
              >
                {cat === 'ALL' ? 'Tüm Kategoriler' : cat}
              </button>
            ))}
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: 900 }}>
            <thead>
              <tr style={{ background: 'var(--input-bg)', borderBottom: '2px solid var(--card-border)', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                <th style={{ padding: '0.8rem 1rem' }}>KOD</th>
                <th style={{ padding: '0.8rem 1rem' }}>RİSK ADI & KATEGORİ</th>
                <th style={{ padding: '0.8rem 1rem', textAlign: 'center' }}>OLASILIK</th>
                <th style={{ padding: '0.8rem 1rem', textAlign: 'center' }}>MAX ETKİ</th>
                <th style={{ padding: '0.8rem 1rem', textAlign: 'center' }}>ALGILANMA</th>
                <th style={{ padding: '0.8rem 1rem', textAlign: 'center' }}>HAM SKOR</th>
                <th style={{ padding: '0.8rem 1rem', textAlign: 'center' }}>KALINTI SKOR</th>
                <th style={{ padding: '0.8rem 1rem', textAlign: 'center' }}>SEVİYE</th>
              </tr>
            </thead>
            <tbody>
              {filteredRisks.map((r, idx) => {
                const maxImpact = Math.max(r.financialImpact || 1, r.operationalImpact || 1, r.reputationalImpact || 1);
                return (
                  <tr key={idx} style={{ borderBottom: '1px solid var(--card-border)', fontSize: '0.9rem', transition: 'var(--transition)' }}>
                    <td style={{ padding: '1rem', fontWeight: 700, color: 'var(--primary)' }}>{r.code || `R-${idx + 1}`}</td>
                    <td style={{ padding: '1rem' }}>
                      <div style={{ fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.2rem' }}>{r.name}</div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{r.category}</span>
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'center', fontWeight: 600 }}>{r.likelihood} / 5</td>
                    <td style={{ padding: '1rem', textAlign: 'center', fontWeight: 600 }}>
                      <span title={`Finansal: ${r.financialImpact}, Operasyonel: ${r.operationalImpact}, İtibar: ${r.reputationalImpact}`}>
                        {maxImpact} / 5
                      </span>
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'center', fontWeight: 600 }}>{r.detectability} / 5</td>
                    <td style={{ padding: '1rem', textAlign: 'center', fontWeight: 800, fontSize: '1.05rem', color: r.score >= 15 ? '#dc3545' : 'var(--text-main)' }}>
                      {r.score}
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'center', fontWeight: 800, fontSize: '1.05rem', color: '#198754' }}>
                      {r.residualScore}
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'center' }}>
                      <span className={`badge ${r.riskLevel === 'Kritik' ? 'badge-critical' : r.riskLevel === 'Yüksek' ? 'badge-high' : 'badge-medium'}`}>
                        {r.riskLevel}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
