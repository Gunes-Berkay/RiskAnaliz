import React from 'react';
import { ShieldAlert, CheckCircle2, Clock, AlertTriangle, FileText, Download, Trash2, ArrowRight, TrendingDown, Layers, BrainCircuit, ExternalLink } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';

const COLORS = ['#dc3545', '#fd7e14', '#0d6efd', '#198754'];

export default function HomeDashboard({ projects = [], currentUser, onSelectProject, onDeleteProject, onNewProject, ragDocsCount = 1 }) {
  // KPI Hesaplamaları
  const totalProjects = projects.length;
  const totalRisks = projects.reduce((acc, p) => acc + (p.risks?.length || 0), 0);
  const criticalRisks = projects.reduce((acc, p) => acc + (p.risks?.filter(r => r.riskLevel === 'Kritik')?.length || 0), 0);
  const activeMitigations = projects.reduce((acc, p) => acc + (p.mitigations?.filter(m => m.status !== 'Tamamlandı')?.length || 0), 0);
  const completedMitigations = projects.reduce((acc, p) => acc + (p.mitigations?.filter(m => m.status === 'Tamamlandı')?.length || 0), 0);

  // Recharts Verileri 1: Risk Seviyesi Dağılımı (Pie Chart)
  const riskDistribution = [
    { name: 'Kritik Riskler', value: projects.reduce((acc, p) => acc + (p.risks?.filter(r => r.riskLevel === 'Kritik')?.length || 0), 0) },
    { name: 'Yüksek Riskler', value: projects.reduce((acc, p) => acc + (p.risks?.filter(r => r.riskLevel === 'Yüksek')?.length || 0), 0) },
    { name: 'Orta Riskler', value: projects.reduce((acc, p) => acc + (p.risks?.filter(r => r.riskLevel === 'Orta')?.length || 0), 0) },
    { name: 'Düşük Riskler', value: projects.reduce((acc, p) => acc + (p.risks?.filter(r => r.riskLevel === 'Düşük')?.length || 0), 0) }
  ].filter(d => d.value > 0);

  // Recharts Verileri 2: Proje Karşılaştırma Grafiği (Ham Skor vs Kalıntı Skor)
  const chartData = projects.slice(0, 6).map((p, idx) => {
    const avgScore = Math.round(p.risks?.reduce((acc, r) => acc + r.score, 0) / (p.risks?.length || 1));
    const avgRes = Math.round(p.risks?.reduce((acc, r) => acc + r.residualScore, 0) / (p.risks?.length || 1));
    return {
      name: p.projectName?.length > 18 ? p.projectName.slice(0, 18) + '...' : p.projectName,
      hamSkor: avgScore || p.riskScore || 15,
      kalintiSkor: avgRes || Math.max(3, (p.riskScore || 15) - 10)
    };
  });

  return (
    <div style={{ padding: '2rem 3rem', maxWidth: 1600, margin: '0 auto' }}>
      {/* 1. Üst Kurumsal Karşılama ve Hafıza (Lessons Learned) Panosu */}
      <div className="glass-card animate-fade-in" style={{
        background: 'linear-gradient(135deg, rgba(13, 110, 253, 0.12) 0%, rgba(13, 110, 253, 0.03) 100%)',
        border: '1px solid rgba(13, 110, 253, 0.3)',
        marginBottom: '2rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1.5rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{
            width: 64, height: 64, borderRadius: '18px', background: 'var(--primary)', color: 'white',
            display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 20px rgba(13, 110, 253, 0.35)'
          }}>
            <BrainCircuit size={36} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.3rem' }}>
              <span className="badge badge-medium">YAPAY ZEKA HAFIZA ENGINE AKTİF</span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Prisma Kurumsal Hafıza</span>
            </div>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800, margin: 0 }}>
              Hoş Geldiniz, Sayın {currentUser?.name || 'Caner Kapov'} 👋
            </h2>
            <p style={{ color: 'var(--text-muted)', margin: '0.3rem 0 0', fontSize: '0.95rem' }}>
              <strong>{currentUser?.department || 'Yazılım'}</strong> departmanındaki geçmiş analizlerinizden çıkarılan dersler (Lessons Learned) yeni projelere otomatik rehberlik ediyor.
            </p>
          </div>
        </div>
        <div>
          <button onClick={onNewProject} className="btn btn-primary pulse-glow" style={{ padding: '0.8rem 1.6rem', fontSize: '1rem' }}>
            + Yeni Proje Analizi Başlat
          </button>
        </div>
      </div>

      {/* 2. KPI Özet Kartları */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
        <div className="glass-card animate-fade-in" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ width: 52, height: 52, borderRadius: '14px', background: 'rgba(13, 110, 253, 0.15)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Layers size={28} />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>TOPLAM KURUMSAL PROJE</span>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-main)' }}>{totalProjects}</div>
          </div>
        </div>

        <div className="glass-card animate-fade-in" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ width: 52, height: 52, borderRadius: '14px', background: 'rgba(220, 53, 69, 0.15)', color: '#dc3545', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <AlertTriangle size={28} />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>KRİTİK RİSK MADDESİ</span>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: '#dc3545' }}>{criticalRisks}</div>
          </div>
        </div>

        <div className="glass-card animate-fade-in" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ width: 52, height: 52, borderRadius: '14px', background: 'rgba(253, 126, 20, 0.15)', color: '#fd7e14', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Clock size={28} />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>AÇIK AZALTMA AKSİYONU</span>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: '#fd7e14' }}>{activeMitigations}</div>
          </div>
        </div>

        <div className="glass-card animate-fade-in" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ width: 52, height: 52, borderRadius: '14px', background: 'rgba(25, 135, 84, 0.15)', color: '#198754', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <CheckCircle2 size={28} />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>TAMAMLANAN ÖNLEMLER</span>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: '#198754' }}>{completedMitigations}</div>
          </div>
        </div>
      </div>

      {/* 3. İstatistik Grafikleri Panosu (Recharts) */}
      {projects.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
          {/* Grafik 1: Projelerde Ham Skor vs Kalıntı Risk Düşüşü */}
          <div className="glass-card">
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-main)' }}>
              <TrendingDown size={20} color="var(--primary)" /> Projelerde Yapay Zeka Risk Azaltma Etkisi (Ham vs Kalıntı)
            </h3>
            <div style={{ width: '100%', height: 260 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorHam" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#dc3545" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#dc3545" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorKalinti" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#198754" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#198754" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} />
                  <YAxis stroke="var(--text-muted)" fontSize={12} />
                  <Tooltip contentStyle={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: '10px' }} />
                  <Legend />
                  <Area type="monotone" dataKey="hamSkor" name="İlk Ham Risk Skoru" stroke="#dc3545" fillOpacity={1} fill="url(#colorHam)" />
                  <Area type="monotone" dataKey="kalintiSkor" name="Önlem Sonrası Kalıntı Skor" stroke="#198754" fillOpacity={1} fill="url(#colorKalinti)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Grafik 2: Risk Seviyesi Dağılımı (Pie Chart) */}
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-main)' }}>
              <ShieldAlert size={20} color="var(--primary)" /> Kurumsal Projeler Risk Dağılımı
            </h3>
            <div style={{ width: '100%', height: 230, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={riskDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {riskDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: '10px' }} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* 4. Proje Kütüğü (Project Register List) */}
      <div className="glass-card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0 }}>📋 Analiz Edilen Projeler Kütüğü</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '0.2rem 0 0' }}>
              360° Risk Matrisini incelemek veya Kanban panosuna erişmek için projeye tıklayın.
            </p>
          </div>
          <span className="badge badge-medium">Toplam {projects.length} Proje Kayıtlı</span>
        </div>

        {projects.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)' }}>
            <FileText size={48} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <h4>Henüz Hiç Risk Analizi Yapılmadı</h4>
            <p style={{ fontSize: '0.9rem', maxWidth: 450, margin: '0.5rem auto 1.5rem' }}>
              Yukarıdaki <strong>"+ Yeni Proje Analizi Başlat"</strong> butonuna basarak 4 Ajanlı yapay zeka mülakat motorumuzu hemen test edebilirsiniz!
            </p>
            <button onClick={onNewProject} className="btn btn-primary">Yeni Analiz Başlat</button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {projects.map(p => {
              const critCount = p.risks?.filter(r => r.riskLevel === 'Kritik')?.length || 0;
              const highCount = p.risks?.filter(r => r.riskLevel === 'Yüksek')?.length || 0;
              const isCrit = p.riskScore >= 15 || critCount > 0;

              return (
                <div
                  key={p.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '1.25rem 1.5rem',
                    background: 'var(--input-bg)',
                    borderRadius: '16px',
                    border: '1px solid var(--card-border)',
                    transition: 'var(--transition)'
                  }}
                  className="project-row-hover"
                >
                  {/* Sol Bilgiler */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flex: 1 }}>
                    <div style={{
                      width: 48, height: 48, borderRadius: '12px',
                      background: isCrit ? 'rgba(220, 53, 69, 0.15)' : 'rgba(13, 110, 253, 0.15)',
                      color: isCrit ? '#dc3545' : 'var(--primary)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.1rem'
                    }}>
                      {p.riskScore || 15}
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.2rem' }}>
                        <span style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)' }}>{p.projectName}</span>
                        <span className={`badge ${isCrit ? 'badge-critical' : 'badge-medium'}`}>
                          {isCrit ? 'KRİTİK RİSKLİ' : 'KONTROL ALTINDA'}
                        </span>
                      </div>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
                        🏢 {p.department} &bull; 💻 {p.technologies || '-'} &bull; 📅 {new Date(p.createdAt).toLocaleDateString("tr-TR")}
                      </p>
                    </div>
                  </div>

                  {/* Orta İstatistik Rozetleri */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '0 2rem' }}>
                    <div style={{ textAlign: 'center' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Kritik Tehdit</span>
                      <strong style={{ fontSize: '1.1rem', color: '#dc3545' }}>{critCount}</strong>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Yüksek Tehdit</span>
                      <strong style={{ fontSize: '1.1rem', color: '#fd7e14' }}>{highCount}</strong>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Azaltma Aksiyonu</span>
                      <strong style={{ fontSize: '1.1rem', color: 'var(--success)' }}>{p.mitigations?.length || 0}</strong>
                    </div>
                  </div>

                  {/* Sağ Aksiyon Butonları (İncele, İndir, Sil) */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <button
                      onClick={() => onSelectProject(p)}
                      className="btn btn-primary"
                      style={{ padding: '0.55rem 1.1rem', fontSize: '0.85rem' }}
                    >
                      360° Risk Matrix & Kanban <ArrowRight size={16} />
                    </button>

                    <a
                      href={`http://localhost:5000/api/reports/docx/${p.id}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-outline"
                      style={{ padding: '0.55rem 0.8rem', fontSize: '0.8rem' }}
                      title="Word (DOCX) Raporu İndir"
                    >
                      <Download size={16} color="#0d6efd" /> DOCX
                    </a>
                    <a
                      href={`http://localhost:5000/api/reports/pdf/${p.id}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-outline"
                      style={{ padding: '0.55rem 0.8rem', fontSize: '0.8rem' }}
                      title="PDF Raporu İndir"
                    >
                      <Download size={16} color="#dc3545" /> PDF
                    </a>
                    <a
                      href={`http://localhost:5000/api/reports/excel/${p.id}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-outline"
                      style={{ padding: '0.55rem 0.8rem', fontSize: '0.8rem' }}
                      title="Excel Raporu İndir"
                    >
                      <Download size={16} color="#198754" /> XLSX
                    </a>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm(`"${p.projectName}" projesini silmek istediğinize emin misiniz?`)) {
                          onDeleteProject(p.id);
                        }
                      }}
                      className="btn btn-outline"
                      style={{ padding: '0.55rem', borderColor: 'transparent' }}
                      title="Projeyi Sil"
                    >
                      <Trash2 size={16} color="#dc3545" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
