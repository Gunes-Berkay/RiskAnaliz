import React, { useState } from 'react';
import { Shield, Sparkles, AlertCircle, HelpCircle } from 'lucide-react';
import './styles/index.css';
import ProjectForm from './components/Wizard/ProjectForm.jsx';
import ScenarioSelector from './components/Wizard/ScenarioSelector.jsx';
import SuggestionsPanel from './components/Suggestions/SuggestionsPanel.jsx';
import Dashboard from './components/Dashboard/Dashboard.jsx';

const API_BASE_URL = 'http://localhost:5000/api';

export default function App() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    projectName: '',
    department: 'Yazılım / Bilgi Teknolojileri',
    teamSize: '',
    duration: '',
    technologies: '',
    userRiskText: ''
  });

  const [selectedScenario, setSelectedScenario] = useState('');
  const [suggestionsData, setSuggestionsData] = useState(null);
  const [selectedSuggestionIds, setSelectedSuggestionIds] = useState([]);
  const [reportData, setReportData] = useState(null);
  
  const [isLoading, setIsLoading] = useState(false);
  const [loadingText, setLoadingText] = useState('');
  const [error, setError] = useState(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const handleFormChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setError(null);
  };

  // Senaryo işleme (Adım 2 -> Adım 3 veya 4)
  const handleProceedScenario = async (scenario) => {
    setIsLoading(true);
    setError(null);

    try {
      if (scenario === 'scenario1') {
        setLoadingText('AI RAG Standartlarını Tarayarak İmla ve Kurumsal Şablon Düzenlemesi Yapıyor...');
        const res = await fetch(`${API_BASE_URL}/analyze-scenario-1`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ projectInfo: formData, userRiskText: formData.userRiskText })
        });
        const result = await res.json();
        if (!res.ok || !result.success) throw new Error(result.message || 'Senaryo 1 işlenirken hata oluştu.');
        
        setReportData(result.data);
        setStep(4); // Sonuç ekranı
      } else if (scenario === 'scenario2') {
        setLoadingText('ISO 31000 ve Risk Bilgi Ağacı (Ontology) ile Kör Nokta (Blind Spot) Tarama Yapılıyor...');
        const res = await fetch(`${API_BASE_URL}/suggest-scenario-2`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ projectInfo: formData, userRiskText: formData.userRiskText })
        });
        const result = await res.json();
        if (!res.ok || !result.success) throw new Error(result.message || 'Öneriler alınırken hata oluştu.');
        
        setSuggestionsData(result.data);
        // Varsayılan olarak tümünü seç veya defaultSelected olanları
        const defaultIds = (result.data.suggestions || []).map((s, i) => s.id || `S0${i+1}`);
        setSelectedSuggestionIds(defaultIds);
        setStep(3); // Öneriler ekranı
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'Bağlantı hatası: Lütfen backend sunucusunun (localhost:5000) çalıştığından emin olun.');
    } finally {
      setIsLoading(false);
    }
  };

  // Önerileri tetikle / seç
  const handleToggleSuggestion = (id) => {
    setSelectedSuggestionIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleSelectAllSuggestions = () => {
    if (!suggestionsData || !suggestionsData.suggestions) return;
    const allIds = suggestionsData.suggestions.map((s, i) => s.id || `S0${i+1}`);
    if (selectedSuggestionIds.length === allIds.length) {
      setSelectedSuggestionIds([]);
    } else {
      setSelectedSuggestionIds(allIds);
    }
  };

  // Senaryo 2 Final Rapor Oluşturma (Adım 3 -> Adım 4)
  const handleFinalizeScenario2 = async () => {
    setIsLoading(true);
    setError(null);
    setLoadingText('Seçilen Öneriler Entegre Ediliyor ve Olasılık x Etki Risk Skoru Hesaplanıyor...');

    try {
      const acceptedItems = (suggestionsData?.suggestions || []).filter((s, i) => 
        selectedSuggestionIds.includes(s.id || `S0${i+1}`)
      );

      const res = await fetch(`${API_BASE_URL}/finalize-scenario-2`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectInfo: formData,
          userRiskText: formData.userRiskText,
          acceptedSuggestions: acceptedItems
        })
      });

      const result = await res.json();
      if (!res.ok || !result.success) throw new Error(result.message || 'Final rapor oluşturulamadı.');

      setReportData(result.data);
      setStep(4);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Final rapor oluşturulamadı.');
    } finally {
      setIsLoading(false);
    }
  };

  // DOCX İndirme
  const handleDownloadDocx = async () => {
    if (!reportData) return;
    setIsDownloading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/download/docx`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reportData })
      });
      if (!res.ok) throw new Error('DOCX oluşturulamadı');
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Risk_Analiz_Raporu_${formData.projectName.replace(/\s+/g, '_') || 'Proje'}.docx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert('Belge indirilirken bir hata oluştu: ' + err.message);
    } finally {
      setIsDownloading(false);
    }
  };

  // PDF İndirme
  const handleDownloadPdf = async () => {
    if (!reportData) return;
    setIsDownloading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/download/pdf`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reportData })
      });
      if (!res.ok) throw new Error('PDF oluşturulamadı');
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Risk_Analiz_Raporu_${formData.projectName.replace(/\s+/g, '_') || 'Proje'}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert('PDF indirilirken bir hata oluştu: ' + err.message);
    } finally {
      setIsDownloading(false);
    }
  };

  // Başa dön
  const handleReset = () => {
    setStep(1);
    setReportData(null);
    setSuggestionsData(null);
    setSelectedScenario('');
    setError(null);
  };

  return (
    <div className="app-container">
      {/* Üst Gezinme Çubuğu (Navbar) */}
      <header className="navbar">
        <a href="#" className="navbar-brand" onClick={(e) => { e.preventDefault(); handleReset(); }}>
          <Shield size={28} />
          <span>Antigravity <strong style={{ fontWeight: 800 }}>RiskAI</strong></span>
        </a>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span className="navbar-badge">✨ Küçük Versiyon (MVP)</span>
          <span className="navbar-badge" style={{ backgroundColor: '#f8f9fa', color: '#495057', borderColor: '#dee2e6' }}>
            ISO 31000 & OWASP RAG Aktif
          </span>
        </div>
      </header>

      {/* Ana İçerik */}
      <main className="main-content">
        {/* Adım Göstergesi (Stepper) */}
        <div className="stepper-wrapper">
          <div className={`stepper-item ${step === 1 ? 'active' : step > 1 ? 'completed' : ''}`}>
            <div className="step-counter">1</div>
            <div className="step-name">Proje ve Risk Bilgisi</div>
          </div>
          <div className={`stepper-item ${step === 2 ? 'active' : step > 2 ? 'completed' : ''}`}>
            <div className="step-counter">2</div>
            <div className="step-name">Senaryo Seçimi</div>
          </div>
          <div className={`stepper-item ${step === 3 ? 'active' : step > 3 ? 'completed' : ''}`}>
            <div className="step-counter">3</div>
            <div className="step-name">AI Kör Nokta Önerileri</div>
          </div>
          <div className={`stepper-item ${step === 4 ? 'active' : ''}`}>
            <div className="step-counter">4</div>
            <div className="step-name">Matris & Rapor Çıktısı</div>
          </div>
        </div>

        {/* Hata Bildirimi */}
        {error && (
          <div style={{ backgroundColor: '#f8d7da', border: '1px solid #f5c2c7', color: '#842029', padding: '1rem 1.25rem', borderRadius: '8px', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <AlertCircle size={22} style={{ flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <strong style={{ display: 'block' }}>Bir Hata Oluştu:</strong>
              {error}
            </div>
            <button type="button" onClick={() => setError(null)} className="btn btn-sm" style={{ backgroundColor: 'transparent', color: '#842029', border: '1px solid #842029' }}>
              Kapat
            </button>
          </div>
        )}

        {/* Yükleme Ekranı */}
        {isLoading ? (
          <div className="card loading-overlay">
            <div className="spinner"></div>
            <h3 className="loading-text">{loadingText || 'Yapay Zeka İşlemi Gerçekleştiriliyor...'}</h3>
            <p className="loading-subtext">
              Google Gemini modeli RAG kurallarını ve Risk Bilgi Ağacını işliyor. Bu işlem birkaç saniye sürebilir.
            </p>
          </div>
        ) : (
          <>
            {/* Adım 1: Proje Formu */}
            {step === 1 && (
              <ProjectForm
                formData={formData}
                onChange={handleFormChange}
                onNext={() => setStep(2)}
              />
            )}

            {/* Adım 2: Senaryo Seçimi */}
            {step === 2 && (
              <ScenarioSelector
                selectedScenario={selectedScenario}
                onSelect={setSelectedScenario}
                onBack={() => setStep(1)}
                onProceed={(scen) => handleProceedScenario(scen)}
              />
            )}

            {/* Adım 3: Senaryo 2 Öneri Panosu */}
            {step === 3 && (
              <SuggestionsPanel
                suggestionsData={suggestionsData}
                selectedIds={selectedSuggestionIds}
                onToggleSelect={handleToggleSuggestion}
                onSelectAll={handleSelectAllSuggestions}
                onBack={() => setStep(2)}
                onFinalize={handleFinalizeScenario2}
              />
            )}

            {/* Adım 4: Sonuç Panosu & Matris */}
            {step === 4 && reportData && (
              <Dashboard
                reportData={reportData}
                onDownloadDocx={handleDownloadDocx}
                onDownloadPdf={handleDownloadPdf}
                onReset={handleReset}
                isDownloading={isDownloading}
              />
            )}
          </>
        )}
      </main>

      {/* Altbilgi (Footer) */}
      <footer style={{ backgroundColor: '#ffffff', borderTop: '1px solid #dee2e6', padding: '1.5rem', textAlign: 'center', color: '#6c757d', fontSize: '0.85rem', marginTop: 'auto' }}>
        <p style={{ margin: 0 }}>
          <strong>Antigravity RiskAI Platformu</strong> — Google DeepMind Agentic Coding Ekibi & @[chatgpt.txt] Mimarisiyle Geliştirildi.
        </p>
        <p style={{ margin: '4px 0 0', fontSize: '0.78rem' }}>
          ISO 31000:2018 | OWASP Top 10 | PMBOK Standartları | Beyaz & Mavi Kurumsal Arayüz
        </p>
      </footer>
    </div>
  );
}
