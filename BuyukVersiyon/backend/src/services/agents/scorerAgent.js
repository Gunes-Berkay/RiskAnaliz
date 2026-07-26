import { callGeminiJSON } from './llmClient.js';

/**
 * Agent 4: Multi-Criteria Scorer & Mitigation Planner
 * Riskleri 5 farklı boyutta (Olasılık, Finansal, Operasyonel, İtibar, Algılanabilirlik) 1-5 arası derecelendirir,
 * aksiyon planlarını, sorumlularını ve kalıntı risk (Residual Risk) skorlarını hesaplar.
 */
export async function runScorerAgent(projectInfo, userRiskText, acceptedGaps, interviewRefinements = null) {
  console.log("⚖️ [Agent 4: Multi-Criteria Scorer & Planner] çalışıyor...");

  const prompt = `
Aşağıda analiz edilecek projenin bilgileri, kullanıcının orijinal riskleri, onaylanan kör nokta önerileri ve mülakat analiz sonuçları bulunmaktadır.

PROJE BİLGİLERİ:
${JSON.stringify(projectInfo, null, 2)}

KULLANICININ ORİJİNAL RİSK METNİ:
${userRiskText || 'Belirtilmedi'}

ONAYLANAN KÖR NOKTALAR (Accepted Gaps):
${JSON.stringify(acceptedGaps, null, 2)}

MÜLAKAT REFINEMENT ANALİZİ:
${interviewRefinements ? JSON.stringify(interviewRefinements, null, 2) : 'Mülakat yapılmadı.'}

GÖREVİN:
Sen Uluslararası Risk Yönetimi Kurumunun (ISO 31000 / PMBOK) Baş Analistisin.
Tüm girdileri (kullanıcı riskleri + onaylanan kör noktalar + mülakat bulguları) birleştirerek projenin tam kapsamlı **Kurumsal Risk Kütüğünü (Risk Register)** oluştur.

HER RİSK İÇİN ŞU 5 ÖLÇÜTTE (1 en düşük, 5 en kritik) SKORLAMA YAP:
1. likelihood (Olasılık: 1-5)
2. financialImpact (Finansal Etki: 1-5)
3. operationalImpact (Operasyonel Etki: 1-5)
4. reputationalImpact (İtibar Etkisi: 1-5)
5. detectability (Algılanabilirlik: 1-5, zafiyetin veya arızanın ne kadar zor/kolay fark edileceği)

HESAPLAMA KURALLARI:
- Ham Skor (score): likelihood * Math.max(financialImpact, operationalImpact, reputationalImpact)  ➔ (1 ile 25 arası)
- riskLevel: score >= 15 ise "Kritik", score >= 10 ise "Yüksek", score >= 6 ise "Orta", score < 6 ise "Düşük".
- Kalıntı Skor (residualScore): Önerilen çözümler uygulandıktan sonra riskin düşeceği yeni skor (örn: 20'den 5'e düşmeli).
- mitigations (Azaltma Planları): Her risk için en az 1, en fazla 2 net, uygulanabilir aksiyon maddesi yaz. Her aksiyon için sorumlu rol (örn: "DevOps Mühendisi", "Backend Mühendisi", "Siber Güvenlik Uzmanı", "Proje Müdürü") ve hedef süre (örn: "1 Hafta", "Canlı Öncesi", "Sürekli") belirle.

Şu formatta bir JSON döndür:
{
  "executiveSummary": "Projenin genel risk profili, en kritik tehditler ve uygulanması gereken strateji hakkında yönetici özeti (3-4 cümle).",
  "overallRiskScore": 16,
  "riskItems": [
    {
      "code": "R-01",
      "name": "AWS S3 Bucket Public Access ve Veri Sızıntısı Riski",
      "category": "Siber Güvenlik / KVKK",
      "description": "Ödeme dekontları ve logların tutulduğu S3 kovanlarının dışarıdan erişime açık bırakılması riski.",
      "likelihood": 4,
      "financialImpact": 5,
      "operationalImpact: 4,
      "reputationalImpact": 5,
      "detectability": 3,
      "score": 20,
      "residualScore": 5,
      "riskLevel": "Kritik",
      "source": "AI Gap Analyzer / Mülakat",
      "mitigations": [
        {
          "title": "AWS S3 Block Public Access aktif edilmesi ve erişimin sadece CloudFront OAC ile sınırlandırılması",
          "responsiblePerson": "DevOps Mühendisi",
          "targetTimeframe": "1 Hafta",
          "expectedRiskReduction": 15
        }
      ]
    }
  ]
}
`;

  return await callGeminiJSON(prompt, "Sen Baş Risk Analistisin. Sadece geçerli ve eksiksiz JSON döndür.");
}
