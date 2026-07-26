import React from 'react';
import { Briefcase, Code, Users, Clock, DollarSign, FileText, ArrowRight, Brain, Sparkles } from 'lucide-react';

export default function ProjectStepForm({ projectInfo, setProjectInfo, userRiskText, setUserRiskText, onNext, currentUser }) {
  const handleChange = (e) => {
    const { name, value } = e.target;
    setProjectInfo(prev => ({ ...prev, [name]: value }));
  };

  const fillSample = () => {
    setProjectInfo({
      projectName: "Akıllı Kurumsal Finans & Mobil Ödeme Platformu V2",
      department: currentUser?.department || "Yazılım / Bilgi Teknolojileri",
      teamSize: "10 Kişi (4 Frontend, 3 Backend, 2 DevOps, 1 PM)",
      duration: "6 Ay",
      technologies: "React Native, Node.js Express, PostgreSQL, AWS S3, Redis Cache, Docker, Kubernetes",
      budget: "750.000 TL"
    });
    setUserRiskText("1- Mobil ödeme trafiği anlık 10 katına çıktığında ödeme API uç noktalarında zaman aşımı yaşanabilir ve siparişler askıda kalabilir.\n2- S3 kovanlarına yüklenen müşteri kimlik fotoğraflarının yanlış yetkilendirme nedeniyle dışarıdan erişilebilir olma riski var.");
  };

  return (
    <div className="glass-card animate-fade-in" style={{ maxWidth: 900, margin: '2rem auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', borderBottom: '1px solid var(--card-border)', paddingBottom: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            🚀 Adım 1: Proje Parametreleri & Taslak Tehditler
          </h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', margin: '0.2rem 0 0' }}>
            Analiz edilecek projenin mimari kapsamını ve ekip büyüklüğünü belirleyin.
          </p>
        </div>
        <button
          type="button"
          onClick={fillSample}
          className="btn btn-outline"
          style={{ fontSize: '0.8rem', padding: '0.5rem 0.9rem', borderColor: 'var(--primary)', color: 'var(--primary)' }}
        >
          <Sparkles size={16} /> Örnek Senaryo Doldur
        </button>
      </div>

      {/* Kullanıcı Hafıza Bilgilendirme Kutusu */}
      <div style={{
        padding: '1rem',
        borderRadius: '12px',
        background: 'rgba(13, 110, 253, 0.08)',
        border: '1px solid rgba(13, 110, 253, 0.25)',
        marginBottom: '1.75rem',
        display: 'flex',
        alignItems: 'center',
        gap: '0.8rem'
      }}>
        <Brain size={24} color="var(--primary)" />
        <p style={{ fontSize: '0.88rem', margin: 0, color: 'var(--text-main)', lineHeight: 1.4 }}>
          <strong>Kurumsal Hafıza Aktif:</strong> Sayın <strong>{currentUser?.name || 'Caner Kapov'}</strong>, <em>"{currentUser?.department || 'Yazılım'}"</em> departmanından oluşturacağınız bu analizde, önceki projelerinizde yaşanan kronik riskler yapay zeka tarafından otomatik hatırlanacaktır.
        </p>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); onNext(); }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', marginBottom: '1.25rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.4rem', color: 'var(--text-main)' }}>
              Proje Adı *
            </label>
            <div style={{ position: 'relative' }}>
              <Briefcase size={18} style={{ position: 'absolute', left: 12, top: 13, color: 'var(--text-muted)' }} />
              <input
                type="text"
                name="projectName"
                required
                placeholder="Örn: Mobil Ödeme Modülü"
                value={projectInfo.projectName || ''}
                onChange={handleChange}
                className="glass-input"
                style={{ paddingLeft: 38 }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.4rem', color: 'var(--text-main)' }}>
              Departman / Birim *
            </label>
            <input
              type="text"
              name="department"
              required
              placeholder="Örn: Yazılım / Siber Güvenlik"
              value={projectInfo.department || ''}
              onChange={handleChange}
              className="glass-input"
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.4rem', color: 'var(--text-main)' }}>
              Takım Yapısı & Büyüklüğü
            </label>
            <div style={{ position: 'relative' }}>
              <Users size={18} style={{ position: 'absolute', left: 12, top: 13, color: 'var(--text-muted)' }} />
              <input
                type="text"
                name="teamSize"
                placeholder="Örn: 8 Kişi (3 Dev, 1 DevOps)"
                value={projectInfo.teamSize || ''}
                onChange={handleChange}
                className="glass-input"
                style={{ paddingLeft: 38 }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.4rem', color: 'var(--text-main)' }}>
              Hedef Süre / Takvim & Bütçe
            </label>
            <div style={{ position: 'relative' }}>
              <Clock size={18} style={{ position: 'absolute', left: 12, top: 13, color: 'var(--text-muted)' }} />
              <input
                type="text"
                name="duration"
                placeholder="Örn: 6 Ay | 500.000 TL"
                value={projectInfo.duration || ''}
                onChange={handleChange}
                className="glass-input"
                style={{ paddingLeft: 38 }}
              />
            </div>
          </div>
        </div>

        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.4rem', color: 'var(--text-main)' }}>
            Kullanılan Teknolojiler & Altyapı Yığını *
          </label>
          <div style={{ position: 'relative' }}>
            <Code size={18} style={{ position: 'absolute', left: 12, top: 13, color: 'var(--text-muted)' }} />
            <input
              type="text"
              name="technologies"
              required
              placeholder="Örn: React, Node.js, PostgreSQL, AWS S3, Redis, Docker, Kubernetes"
              value={projectInfo.technologies || ''}
              onChange={handleChange}
              className="glass-input"
              style={{ paddingLeft: 38 }}
            />
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4, display: 'block' }}>
            💡 İpucu: Teknolojileri virgülle yazmanız (örn. AWS S3, Redis) yapay zeka ontolojimizin o alana özel zafiyetleri tetiklemesini sağlar.
          </span>
        </div>

        <div style={{ marginBottom: '2rem' }}>
          <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.4rem', color: 'var(--text-main)' }}>
            <span>Kullanıcının Taslak Risk ve Tehdit Bildirimi (Serbest Metin)</span>
            <span style={{ fontSize: '0.75rem', fontWeight: 400, color: 'var(--text-muted)' }}>Opsiyonel / İmla ve formatlama AI tarafından düzeltilir</span>
          </label>
          <textarea
            rows={5}
            placeholder="Projenizde öngördüğünüz veya endişe duyduğunuz teknik, bütçesel, siber güvenlik veya operasyonel riskleri serbestçe yazabilirsiniz..."
            value={userRiskText}
            onChange={(e) => setUserRiskText(e.target.value)}
            className="glass-input"
            style={{ resize: 'vertical', lineHeight: 1.5 }}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn-primary pulse-glow" style={{ padding: '0.8rem 2rem', fontSize: '1rem' }}>
            Sonraki Adım: Standartlar & RAG Dokümanı Seçimi <ArrowRight size={18} />
          </button>
        </div>
      </form>
    </div>
  );
}
