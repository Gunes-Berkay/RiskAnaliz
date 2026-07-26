import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from './components/Navbar.jsx';
import HomeDashboard from './components/HomeDashboard.jsx';
import ProjectStepForm from './components/ProjectStepForm.jsx';
import RagDocUploader from './components/RagDocUploader.jsx';
import AiInterviewChat from './components/AiInterviewChat.jsx';
import EnterpriseSuggestionsPanel from './components/EnterpriseSuggestionsPanel.jsx';
import EnterpriseRiskMatrix from './components/EnterpriseRiskMatrix.jsx';
import MitigationKanban from './components/MitigationKanban.jsx';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard'); // dashboard, wizardStep1..4, riskMatrix, kanban, ragDocs, standards
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);

  // Sihirbaz (Wizard) Durum Yönetimi
  const [projectInfo, setProjectInfo] = useState({});
  const [userRiskText, setUserRiskText] = useState('');
  const [selectedStandards, setSelectedStandards] = useState(['iso31000', 'owaspTop10', 'iso27001']);
  
  // Ajan 1 & 2 Çıktıları
  const [profilerResult, setProfilerResult] = useState({});
  const [gaps, setGaps] = useState([]);
  const [interviewQuestions, setInterviewQuestions] = useState([]);
  const [interviewAnswers, setInterviewAnswers] = useState({});
  const [acceptedGaps, setAcceptedGaps] = useState([]);

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      const [usersRes, projectsRes] = await Promise.all([
        axios.get('http://localhost:5000/api/users'),
        axios.get('http://localhost:5000/api/projects')
      ]);
      setUsers(usersRes.data || []);
      if (usersRes.data && usersRes.data.length > 0 && !currentUser) {
        setCurrentUser(usersRes.data[0]);
      }
      setProjects(projectsRes.data || []);
    } catch (err) {
      console.error("Başlangıç verileri alınırken hata oluştu:", err);
    }
  };

  const startNewAnalysis = () => {
    setProjectInfo({
      department: currentUser?.department || "Yazılım / BT",
      teamSize: "8 Kişi",
      duration: "6 Ay",
      budget: "500.000 TL"
    });
    setUserRiskText('');
    setSelectedStandards(['iso31000', 'owaspTop10', 'iso27001']);
    setProfilerResult({});
    setGaps([]);
    setInterviewQuestions([]);
    setInterviewAnswers({});
    setAcceptedGaps([]);
    setActiveTab('wizardStep1');
  };

  // Aşama 1: Ajan 1 (Profiler), Ajan 2 (Gap Analyzer) ve Ajan 3 (Interviewer) Çağrısı
  const handleRunAgentStep1 = async () => {
    if (!projectInfo.projectName || !projectInfo.technologies) {
      return alert("Lütfen Proje Adı ve Teknolojiler alanlarını doldurun.");
    }

    setLoading(true);
    try {
      const res = await axios.post('http://localhost:5000/api/agents/analyze-step1', {
        projectInfo,
        userRiskText,
        selectedStandards,
        userId: currentUser?.id
      });

      setProfilerResult(res.data.profilerResult || {});
      setGaps(res.data.gaps || []);
      setInterviewQuestions(res.data.interviewQuestions || []);
      setAcceptedGaps(res.data.gaps || []); // Varsayılan olarak tüm öneriler seçili
      setActiveTab('wizardStep3');
    } catch (err) {
      alert("Yapay Zeka Analiz (Aşama 1) Hatası: " + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  // Aşama 2: Ajan 4 (Scorer) ve Veritabanı Kaydı
  const handleRunAgentStep2 = async () => {
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:5000/api/agents/analyze-step2', {
        projectInfo,
        userRiskText,
        acceptedGaps,
        interviewQuestions,
        interviewAnswers,
        userId: currentUser?.id
      });

      const savedProject = res.data.project || res.data.savedProject;
      setSelectedProject(savedProject);
      await fetchInitialData(); // Listeyi yenile
      setActiveTab('riskMatrix');
    } catch (err) {
      alert("Yapay Zeka Skorlama & Kayıt (Aşama 2) Hatası: " + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProject = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/projects/${id}`);
      fetchInitialData();
      if (selectedProject?.id === id) setSelectedProject(null);
    } catch (err) {
      alert("Proje silinemedi.");
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentUser={currentUser}
        setCurrentUser={setCurrentUser}
        users={users}
        onNewProject={startNewAnalysis}
      />

      <main style={{ flex: 1, paddingBottom: '3rem' }}>
        {activeTab === 'dashboard' && (
          <HomeDashboard
            projects={projects}
            currentUser={currentUser}
            onSelectProject={(proj) => {
              setSelectedProject(proj);
              setActiveTab('riskMatrix');
            }}
            onDeleteProject={handleDeleteProject}
            onNewProject={startNewAnalysis}
          />
        )}

        {activeTab === 'wizardStep1' && (
          <ProjectStepForm
            projectInfo={projectInfo}
            setProjectInfo={setProjectInfo}
            userRiskText={userRiskText}
            setUserRiskText={setUserRiskText}
            onNext={() => setActiveTab('wizardStep2')}
            currentUser={currentUser}
          />
        )}

        {activeTab === 'wizardStep2' && (
          <RagDocUploader
            selectedStandards={selectedStandards}
            setSelectedStandards={setSelectedStandards}
            onBack={() => setActiveTab('wizardStep1')}
            onRunAgentStep1={handleRunAgentStep1}
            loading={loading}
            currentUser={currentUser}
          />
        )}

        {activeTab === 'wizardStep3' && (
          <AiInterviewChat
            interviewQuestions={interviewQuestions}
            interviewAnswers={interviewAnswers}
            setInterviewAnswers={setInterviewAnswers}
            onBack={() => setActiveTab('wizardStep2')}
            onNext={() => setActiveTab('wizardStep4')}
            loading={loading}
            currentUser={currentUser}
          />
        )}

        {activeTab === 'wizardStep4' && (
          <EnterpriseSuggestionsPanel
            profilerResult={profilerResult}
            gaps={gaps}
            acceptedGaps={acceptedGaps}
            setAcceptedGaps={setAcceptedGaps}
            onBack={() => setActiveTab('wizardStep3')}
            onRunAgentStep2={handleRunAgentStep2}
            loading={loading}
          />
        )}

        {activeTab === 'riskMatrix' && selectedProject && (
          <EnterpriseRiskMatrix
            project={selectedProject}
            onBack={() => setActiveTab('dashboard')}
            onOpenKanban={() => setActiveTab('kanban')}
          />
        )}

        {activeTab === 'kanban' && selectedProject && (
          <MitigationKanban
            project={selectedProject}
            onBack={() => setActiveTab('riskMatrix')}
            onUpdateMitigation={fetchInitialData}
          />
        )}

        {activeTab === 'ragDocs' && (
          <div style={{ padding: '2rem 3rem', maxWidth: 1000, margin: '0 auto' }}>
            <RagDocUploader
              selectedStandards={selectedStandards}
              setSelectedStandards={setSelectedStandards}
              onBack={() => setActiveTab('dashboard')}
              onRunAgentStep1={() => { startNewAnalysis(); }}
              loading={loading}
              currentUser={currentUser}
            />
          </div>
        )}

        {activeTab === 'standards' && (
          <div style={{ padding: '2rem 3rem', maxWidth: 1000, margin: '0 auto' }}>
            <div className="glass-card">
              <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '1rem', color: 'var(--primary)' }}>
                🛡️ ISO, OWASP ve NIST Uluslararası Standartlar Kütüphanesi
              </h2>
              <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', marginBottom: '1.5rem', lineHeight: 1.6 }}>
                Antigravity RiskAI, analiz edilen her projeyi aşağıdaki dünya standartlarıyla anlık olarak çapraz tarar ve mimari kör noktaları açığa çıkarır.
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                <div style={{ padding: '1.25rem', background: 'var(--input-bg)', borderRadius: '14px', border: '1px solid var(--card-border)' }}>
                  <h4 style={{ color: '#0d6efd', margin: '0 0 0.5rem' }}>ISO 31000:2018 Kurumsal Risk Yönetimi</h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>Tüm projeler için temel risk belirleme, analiz, skorlama (1-5 matrisi) ve kalıntı risk değerlendirme metodolojisi sağlar.</p>
                </div>
                <div style={{ padding: '1.25rem', background: 'var(--input-bg)', borderRadius: '14px', border: '1px solid var(--card-border)' }}>
                  <h4 style={{ color: '#dc3545', margin: '0 0 0.5rem' }}>OWASP Top 10 (2025) Siber Güvenlik</h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>Web, API ve mikroservis mimarilerinde Broken Access Control, Injection, SSRF, ve Cryptographic Failures tehditlerini denetler.</p>
                </div>
                <div style={{ padding: '1.25rem', background: 'var(--input-bg)', borderRadius: '14px', border: '1px solid var(--card-border)' }}>
                  <h4 style={{ color: '#fd7e14', margin: '0 0 0.5rem' }}>ISO/IEC 27001 Bilgi Güvenliği Yönetimi</h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>Veri gizliliği, kimlik doğrulama, varlık yönetimi ve üçüncü taraf tedarikçi (vendor) risklerinin kontrolü.</p>
                </div>
                <div style={{ padding: '1.25rem', background: 'var(--input-bg)', borderRadius: '14px', border: '1px solid var(--card-border)' }}>
                  <h4 style={{ color: '#198754', margin: '0 0 0.5rem' }}>NIST CSF 2.0 & PMBOK Proje Yönetimi</h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>Sistem kurtarma planları (DR), felaket senaryoları, tekil kaynak bağımlılıkları ve bütçe/takvim aşımı analizleri.</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
