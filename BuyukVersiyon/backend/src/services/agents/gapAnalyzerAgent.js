import { callGeminiJSON } from './llmClient.js';

/**
 * Agent 2: Gap & Blind Spot Analyzer
 * ISO 31000, OWASP, PMBOK, COBIT ve NIST standartlarıyla tarama yaparak kullanıcının gözden kaçırdığı KÖR NOKTALARI bulur.
 */
export async function runGapAnalyzerAgent(projectInfo, userRiskText, profilerResult) {
  console.log("🔍 [Agent 2: Gap & Blind Spot Analyzer] çalışıyor...");

  const prompt = `
Aşağıda projenin mimari profili, odak alanları, kullanıcının girdiği taslak riskler ve RAG standart bağlamı bulunmaktadır.

MİMARİ PROFİL VE ODAK ALANLARI (Agent 1 Çıktısı):
${JSON.stringify(profilerResult, null, 2)}

KULLANICININ YAZDIĞI RİSKLER:
${userRiskText || 'Belirtilmedi'}

GÖREVİN:
Sen ISO 31000, ISO 27001, OWASP Top 10 (2025), PMBOK 7, COBIT ve NIST Cybersecurity Framework konularında uluslararası sertifikalı Baş Denetçisin.
Kullanıcının yazdığı riskler ile projenin teknolojileri (örn: ${projectInfo.technologies}) arasındaki eksikleri, standart ihlallerini ve KÖR NOKTALARI (blind spots) tespit et.
Özellikle kullanıcının geçmiş projesinde (Lessons Learned) yaşanmış ama bu yeni projede henüz belirtilmemiş tehlikeleri mutlaka KÖR NOKTA olarak ekle!

En az 3, en fazla 6 adet yüksek önemde kör nokta önerisi üret ve şu formatta bir JSON döndür:
{
  "gaps": [
    {
      "id": "GAP01",
      "title": "AWS S3 Bucket Public Access ve Veri Sızıntısı Riski (OWASP A05)",
      "category": "Siber Güvenlik / KVKK",
      "standardRef": "ISO 27001 A.9 / OWASP A05 / NIST Protect",
      "reason": "Projede AWS S3 kullanılmaktadır ancak kullanıcı metninde S3 erişim izinleri veya şifreleme konfigürasyonuna dair risk belirtilmemiştir. Ayrıca kullanıcının önceki projesinde bu zafiyet yaşanmıştır.",
      "threatAnalysis": "S3 kovan izinlerinin kamuya açık kalması sonucu fatura, dekont veya müşteri loglarının dışarıdan yetkisiz erişime açılması ve KVKK/GDPR idari para cezası oluşması.",
      "recommendedAction": "AWS S3 Block Public Access aktif edilmeli, erişimler sadece CloudFront veya özel VPC üzerinden IAM rolleriyle sınırlandırılmalıdır."
    }
  ]
}
`;

  return await callGeminiJSON(prompt, "Sen Uluslararası Standartlar (ISO/OWASP/PMBOK) Baş Denetçisisin. Sadece JSON döndür.");
}
