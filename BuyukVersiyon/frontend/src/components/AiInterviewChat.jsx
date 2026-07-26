import React from 'react';
import { MessageSquare, CheckCircle2, AlertCircle, HelpCircle, ArrowRight, ArrowLeft, Bot, User, Sparkles } from 'lucide-react';

export default function AiInterviewChat({
  interviewQuestions = [],
  interviewAnswers = {},
  setInterviewAnswers,
  onBack,
  onNext,
  loading,
  currentUser
}) {
  const handleSelectOption = (questionId, optionText) => {
    setInterviewAnswers(prev => ({ ...prev, [questionId]: optionText }));
  };

  const handleCustomAnswerChange = (questionId, text) => {
    setInterviewAnswers(prev => ({ ...prev, [questionId]: text }));
  };

  const fillAllPositive = () => {
    const autoAnswers = {};
    interviewQuestions.forEach(q => {
      autoAnswers[q.id] = q.suggestedOptions?.[0] || "Evet, kontrol altındadır ve denetlenmektedir.";
    });
    setInterviewAnswers(autoAnswers);
  };

  return (
    <div className="glass-card animate-fade-in" style={{ maxWidth: 950, margin: '2rem auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--card-border)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
            <span className="badge badge-medium">AGENT 3: ETKİLEŞİMLİ MÜLAKAT DANIŞMANI</span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Proaktif Soru-Cevap</span>
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            💬 Adım 3: Yapay Zeka Risk Danışmanı Mülakat Ekranı
          </h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', margin: '0.2rem 0 0' }}>
            Yapay zeka denetçimiz mimarideki hassas noktaları belirledi. Analizi kesinleştirmek için aşağıdaki kritik soruları yanıtlayın.
          </p>
        </div>
        <button
          type="button"
          onClick={fillAllPositive}
          className="btn btn-outline"
          style={{ fontSize: '0.8rem', padding: '0.5rem 0.9rem', borderColor: 'var(--success)', color: 'var(--success)' }}
        >
          <Sparkles size={16} /> Örnek Olumlu Yanıtları Seç
        </button>
      </div>

      {/* Mülakat Chat Akışı */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', marginBottom: '2.5rem' }}>
        {interviewQuestions.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)' }}>
            <Bot size={48} style={{ opacity: 0.4, marginBottom: '1rem' }} />
            <p>Bu proje için yapay zeka ek mülakat sorusu gereği duymadı. Doğrudan sonraki adıma geçebilirsiniz.</p>
          </div>
        ) : interviewQuestions.map((q, idx) => {
          const currentAnswer = interviewAnswers[q.id] || '';

          return (
            <div key={q.id} style={{ background: 'var(--input-bg)', padding: '1.5rem', borderRadius: '18px', border: '1px solid var(--card-border)' }}>
              {/* Soru Üstü (Bot Konuşma Balonu) */}
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', marginBottom: '1.25rem' }}>
                <div style={{
                  width: 44, height: 44, borderRadius: '12px', background: 'var(--primary)', color: 'white',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 4px 10px rgba(13,110,253,0.3)'
                }}>
                  <Bot size={24} />
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.3rem' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--primary)' }}>AI Risk Danışmanı (Soru {idx + 1})</span>
                    <span className="badge badge-medium" style={{ fontSize: '0.7rem' }}>{q.category}</span>
                  </div>
                  <p style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-main)', margin: '0 0 0.5rem', lineHeight: 1.4 }}>
                    {q.question}
                  </p>
                  {q.contextReason && (
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: 0, background: 'rgba(13, 110, 253, 0.06)', padding: '0.4rem 0.8rem', borderRadius: '8px', borderLeft: '3px solid var(--primary)' }}>
                      💡 <strong>Neden Soruluyor?:</strong> {q.contextReason}
                    </p>
                  )}
                </div>
              </div>

              {/* Önerilen Seçenek Butonları (Pills) */}
              {q.suggestedOptions && q.suggestedOptions.length > 0 && (
                <div style={{ marginLeft: '3.75rem', marginBottom: '1rem' }}>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600, display: 'block', marginBottom: '0.5rem' }}>
                    ⚡ ÖNERİLEN HIZLI YANIT SEÇENEKLERİ (Tıklayıp Seçebilirsiniz):
                  </span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {q.suggestedOptions.map((opt, optIdx) => {
                      const isSelected = currentAnswer === opt;
                      return (
                        <div
                          key={optIdx}
                          onClick={() => handleSelectOption(q.id, opt)}
                          style={{
                            padding: '0.6rem 1rem',
                            borderRadius: '10px',
                            background: isSelected ? 'var(--primary)' : 'var(--card-bg)',
                            color: isSelected ? 'white' : 'var(--text-main)',
                            border: `1px solid ${isSelected ? 'var(--primary)' : 'var(--card-border)'}`,
                            cursor: 'pointer',
                            fontSize: '0.88rem',
                            fontWeight: isSelected ? 600 : 400,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            transition: 'var(--transition)'
                          }}
                        >
                          <span>{opt}</span>
                          {isSelected && <CheckCircle2 size={18} />}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Özel Serbest Metin Alanı */}
              <div style={{ marginLeft: '3.75rem' }}>
                <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '0.4rem' }}>
                  ✍️ Veya Kendi Yanıtınızı Yazın / Düzenleyin:
                </label>
                <input
                  type="text"
                  placeholder="Bu soruyla ilgili durmunuzu yazın (örn: Evet, CloudFront WAF aktif...)"
                  value={currentAnswer}
                  onChange={(e) => handleCustomAnswerChange(q.id, e.target.value)}
                  className="glass-input"
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Butonlar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--card-border)', paddingTop: '1.5rem' }}>
        <button type="button" onClick={onBack} className="btn btn-outline">
          <ArrowLeft size={18} /> Geri: RAG Seçimi
        </button>

        <button
          type="button"
          onClick={onNext}
          disabled={loading}
          className="btn btn-primary pulse-glow"
          style={{ padding: '0.9rem 2.2rem', fontSize: '1.05rem' }}
        >
          Yanıtları Onayla & Kör Noktaları İncele (Adım 4) <ArrowRight size={20} />
        </button>
      </div>
    </div>
  );
}
