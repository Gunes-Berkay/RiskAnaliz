import React, { useState, useEffect } from 'react';
import { BookOpen, Upload, FileCheck, Trash2, CheckCircle2, Shield, ArrowLeft, ArrowRight, Loader2, Sparkles, Layers, Brain } from 'lucide-react';
import axios from 'axios';

const AVAILABLE_STANDARDS = [
  { id: 'iso31000', title: 'ISO 31000:2018 Kurumsal Risk Yönetimi', desc: 'Genel kurumsal risk değerlendirme ve iyileştirme çerçevesi.', required: true },
  { id: 'owaspTop10', title: 'OWASP Top 10 (2025) Siber Güvenlik', desc: 'Web ve API uygulamalarındaki en kritik 10 güvenlik zafiyeti.', recommended: true },
  { id: 'iso27001', title: 'ISO/IEC 27001 Bilgi Güvenliği Yönetimi', desc: 'CIA üçlüsü (Gizlilik, Bütünlük, Erişilebilirlik) ve erişim kontrolleri.', recommended: true },
  { id: 'pmbok', title: 'PMBOK 7. Baskı Proje Yönetimi', desc: 'Tekil personel bağımlılığı, takvim sapması ve bütçe yönetimi.' },
  { id: 'cobit', title: 'COBIT 2019 IT Yönetişim Çerçevesi', desc: 'İş süreklilik planları (BCP) ve felaket kurtarma (DR) denetimleri.' },
  { id: 'nist', title: 'NIST Cybersecurity Framework (CSF 2.0)', desc: 'Koruma, Algılama, Müdahale ve Sistem Kurtarma mimarisi.' }
];

export default function RagDocUploader({ selectedStandards, setSelectedStandards, onBack, onRunAgentStep1, loading, currentUser }) {
  const [docs, setDocs] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [docTitle, setDocTitle] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);

  useEffect(() => {
    fetchDocs();
  }, []);

  const fetchDocs = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/agents/docs');
      setDocs(res.data || []);
    } catch (err) {
      console.error("Doküman listesi alınamadı:", err);
    }
  };

  const handleToggleStandard = (id) => {
    if (id === 'iso31000') return; // ISO 31000 zorunlu
    setSelectedStandards(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleFileUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) return alert("Lütfen bir dosya seçin.");

    const formData = new FormData();
    formData.append('document', selectedFile);
    formData.append('title', docTitle || selectedFile.name);
    formData.append('category', 'Kurumsal Özel Politika');
    formData.append('uploadedBy', currentUser?.name || 'Kıdemli Analist');

    setUploading(true);
    try {
      await axios.post('http://localhost:5000/api/agents/ingest-doc', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setSelectedFile(null);
      setDocTitle('');
      fetchDocs();
    } catch (err) {
      alert("Dosya yüklenirken hata oluştu: " + (err.response?.data?.error || err.message));
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteDoc = async (id) => {
    if (!confirm("Bu kurumsal dokümanı silmek istediğinize emin misiniz?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/agents/docs/${id}`);
      fetchDocs();
    } catch (err) {
      alert("Silinemedi.");
    }
  };

  return (
    <div className="glass-card animate-fade-in" style={{ maxWidth: 950, margin: '2rem auto' }}>
      <div style={{ borderBottom: '1px solid var(--card-border)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          📚 Adım 2: Uluslararası Standartlar & Kurumsal RAG Doküman Bankası
        </h2>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', margin: '0.2rem 0 0' }}>
          Denetçi yapay zekanın çapraz tarama yapacağı denetim çerçevelerini seçin veya firmanıza özel politika dosyası yükleyin.
        </p>
      </div>

      {/* 1. Standart Seçim Grid'i */}
      <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <Shield size={20} color="var(--primary)" /> 1. Çapraz Denetim Standartlarını Seçin
      </h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem', marginBottom: '2.5rem' }}>
        {AVAILABLE_STANDARDS.map(std => {
          const isChecked = selectedStandards.includes(std.id);
          return (
            <div
              key={std.id}
              onClick={() => handleToggleStandard(std.id)}
              style={{
                padding: '1rem',
                borderRadius: '14px',
                background: isChecked ? 'rgba(13, 110, 253, 0.1)' : 'var(--input-bg)',
                border: `2px solid ${isChecked ? 'var(--primary)' : 'var(--card-border)'}`,
                cursor: std.required ? 'default' : 'pointer',
                transition: 'var(--transition)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between'
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                  <span style={{ fontWeight: 700, fontSize: '0.95rem', color: isChecked ? 'var(--primary)' : 'var(--text-main)' }}>
                    {std.title}
                  </span>
                  {std.required ? (
                    <span className="badge badge-critical" style={{ fontSize: '0.65rem' }}>Zorunlu</span>
                  ) : std.recommended ? (
                    <span className="badge badge-medium" style={{ fontSize: '0.65rem' }}>Önerilen</span>
                  ) : null}
                </div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>{std.desc}</p>
              </div>
              <div style={{ marginTop: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', fontWeight: 600, color: isChecked ? 'var(--primary)' : 'var(--text-muted)' }}>
                <CheckCircle2 size={16} /> {isChecked ? 'Denetimde Aktif' : 'Tıkla & Ekle'}
              </div>
            </div>
          );
        })}
      </div>

      {/* 2. Özel Kurumsal Politika Dosyası Yükleme (Multer / RAG) */}
      <div style={{ background: 'var(--input-bg)', padding: '1.5rem', borderRadius: '16px', border: '1px dashed var(--input-border)', marginBottom: '2.5rem' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Upload size={20} color="var(--primary)" /> 2. Kuruma Özel Politika veya Mevzuat Yükle (RAG)
        </h3>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
          Firmanızın Bilgi Güvenliği Politikası, KVKK Aydınlatma Metni veya İç Denetim Kurallarını (Word, PDF, TXT, JSON) sisteme ekleyin; yapay zeka denetçileri projenizi bu kurallara göre de denetlesin!
        </p>

        <form onSubmit={handleFileUpload} style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            type="text"
            placeholder="Doküman Başlığı (Örn: Bulut Güvenlik Prosedürü)"
            value={docTitle}
            onChange={(e) => setDocTitle(e.target.value)}
            className="glass-input"
            style={{ flex: '1 1 250px' }}
          />
          <input
            type="file"
            accept=".txt,.json,.md,.docx,.pdf"
            onChange={(e) => setSelectedFile(e.target.files[0])}
            style={{ fontSize: '0.85rem', color: 'var(--text-main)' }}
          />
          <button
            type="submit"
            disabled={uploading || !selectedFile}
            className="btn btn-primary"
            style={{ padding: '0.65rem 1.25rem' }}
          >
            {uploading ? <><Loader2 size={16} className="pulse-glow" /> Yükleniyor...</> : <><FileCheck size={16} /> Bilgi Bankasına İşle</>}
          </button>
        </form>
      </div>

      {/* 3. Aktif Yüklü Kurumsal Dokümanlar Listesi */}
      <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <BookOpen size={20} color="var(--success)" /> Aktif Kurumsal RAG Dokümanları ({docs.length})
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '2.5rem' }}>
        {docs.length === 0 ? (
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>Hiç kurumsal doküman yüklenmemiş. (Standart ISO/OWASP kuralları aktif).</p>
        ) : docs.map(doc => (
          <div key={doc.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 1rem', background: 'var(--card-bg)', borderRadius: '10px', border: '1px solid var(--card-border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <FileCheck size={20} color="var(--primary)" />
              <div>
                <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{doc.title}</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>
                  Dosya: {doc.fileName} &bull; Yükleyen: {doc.uploadedBy || 'Sistem'} &bull; Tarih: {new Date(doc.createdAt).toLocaleDateString("tr-TR")}
                </span>
              </div>
            </div>
            <button onClick={() => handleDeleteDoc(doc.id)} className="btn btn-outline" style={{ padding: '0.4rem', border: 'none' }} title="Sil">
              <Trash2 size={16} color="#dc3545" />
            </button>
          </div>
        ))}
      </div>

      {/* Butonlar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--card-border)', paddingTop: '1.5rem' }}>
        <button type="button" onClick={onBack} className="btn btn-outline">
          <ArrowLeft size={18} /> Geri: Proje Parametreleri
        </button>

        <button
          type="button"
          onClick={onRunAgentStep1}
          disabled={loading}
          className="btn btn-primary pulse-glow"
          style={{ padding: '0.9rem 2.2rem', fontSize: '1.05rem', background: 'linear-gradient(135deg, #0d6efd 0%, #198754 100%)' }}
        >
          {loading ? (
            <><Loader2 size={20} style={{ animation: 'spin 1s linear infinite' }} /> 🤖 3 Yapay Zeka Ajanı Analiz Ediyor (Lütfen Bekleyin)...</>
          ) : (
            <><Brain size={20} /> 🤖 4 Ajanlı Yapay Zekayı Çalıştır (Aşama 1) <ArrowRight size={20} /></>
          )}
        </button>
      </div>
    </div>
  );
}
