import { callGeminiJSON } from './llmClient.js';

/**
 * Agent 3: Interactive Interviewer (Soru-Cevap Danışmanı)
 * Projedeki belirsizlikleri gidermek ve gizli riskleri açığa çıkarmak için kullanıcıya 3-4 akıllı mülakat sorusu hazırlar.
 */
export async function generateInterviewQuestions(projectInfo, userRiskText, profilerResult, gapResult) {
  console.log("💬 [Agent 3: AI Interviewer] mülakat soruları üretiyor...");

  const prompt = `
Aşağıda projenin mimarisi, kullanıcının taslak riskleri ve denetçi yapay zekanın bulduğu kör noktalar bulunmaktadır.

MİMARİ PROFİL:
${JSON.stringify(profilerResult.profileSummary, null, 2)}
ODAK ALANLARI:
${JSON.stringify(profilerResult.riskFocusAreas, null, 2)}
TESPİT EDİLEN KÖR NOKTALAR:
${JSON.stringify(gapResult.gaps, null, 2)}

GÖREVİN:
Sen proaktif, akıllı ve deneyimli bir Kurumsal Yapay Zeka Risk Danışmanısın (AI Risk Interviewer).
Kullanıcının projesindeki en hassas ve tehlikeli alanları keşfettin. Şimdi analizi netleştirmek, gizli zafiyetleri doğrulamak ve çözüm stratejisini kesinleştirmek için kullanıcıya sorman gereken EN KRİTİK 3 veya 4 NET MÜLAKAT SORUSUNU hazırla.

Her soru için kullanıcının kolayca seçebileceği veya fikir alabileceği 3 adet "Önerilen Yanıt Seçeneği (suggestedOptions)" sun.
Şu formatta bir JSON nesnesi döndür:
{
  "interviewQuestions": [
    {
      "id": "Q1",
      "category": "Siber Güvenlik / Bulut Altyapısı",
      "question": "AWS S3 depolama kovanlarınızda dışarıdan doğrudan erişim (public access) tamamen kapalı mı ve CloudFront/VPC yapılandırmanız mevcut mu?",
      "contextReason": "Önceki projelerinizde S3 sızıntısı yaşandığı için bu altyapının güvenlik teyidi kritik önem taşımaktadır.",
      "suggestedOptions": [
        "Evet, tüm kovanlar private ve sadece CloudFront + OAC üzerinden erişilebilir.",
        "Kısmen, bazı kovanlar public ancak üzerlerinde denetim var.",
        "Hayır, henüz S3 gizlilik ayarları yapılmadı, yapılandırma aşamasında."
      ]
    },
    {
      "id": "Q2",
      "category": "Operasyonel Süreklilik / DR",
      "question": "PostgreSQL veritabanınız için günlük otomatik snapshot alınıyor mu ve en son felaket kurtarma (DR / Restore) testi ne zaman gerçekleştirildi?",
      "contextReason": "ISO 31000 ve COBIT standartları gereği iş sürekliliği için geri dönme testlerinin kanıtlanması şarttır.",
      "suggestedOptions": [
        "Günlük snapshot alınıyor ve son 1 ay içinde restore testi yapıldı.",
        "Otomatik yedek alınıyor ancak hiç restore geri dönme testi yapılmadı.",
        "Yedekleme stratejimiz henüz netleşmedi, manuel alınıyor."
      ]
    }
  ]
}
`;

  return await callGeminiJSON(prompt, "Sen Akıllı AI Risk Mülakat Danışmanısın. Sadece JSON döndür.");
}

/**
 * Kullanıcının mülakat sorularına verdiği yanıtları analiz eder ve analize ek katma değer/risk maddeleri üretir.
 */
export async function analyzeInterviewAnswers(projectInfo, gapResult, interviewQuestions, interviewAnswers) {
  console.log("💬 [Agent 3: AI Interviewer] kullanıcı yanıtlarını analiz ediyor...");

  const prompt = `
Aşağıda AI Danışmanının yönelttiği mülakat soruları ve kullanıcının bu sorulara verdiği yanıtlar yer almaktadır.

MÜLAKAT SORULARI VE KULLANICI YANITLARI:
${interviewQuestions.map(q => `Soru (${q.id} - ${q.category}): ${q.question}\nKullanıcının Yanıtı: ${interviewAnswers[q.id] || 'Yanıtlanmadı'}`).join('\n\n')}

MEVCUT KÖR NOKTALAR (Gap Result):
${JSON.stringify(gapResult.gaps, null, 2)}

GÖREVİN:
Sen Baş Denetçisin. Kullanıcının yanıtlarını değerlendir:
- Eğer kullanıcı "Hayır, henüz yapılmadı", "Kısmen", "Manuel alınıyor" gibi zayıf veya eksik önlem belirten yanıtlar verdiyse, bu durumu KESİN VE ACİL BİR RİSK olarak tescil et veya mevcut kör noktanın etki skorunu artır.
- Eğer kullanıcı "Evet, tüm kovanlar private ve denetleniyor" gibi güçlü bir önlem belirttiysé, bu riski azaltılmış veya kontrol altında olarak değerlendir.

Şu formatta bir JSON döndür:
{
  "interviewSummary": "Kullanıcının mülakat yanıtlarına göre projenin hazırlık seviyesi hakkında 2 cümlelik değerlendirme.",
  "refinedGaps": [
    {
      "id": "GAP01",
      "title": "AWS S3 Bucket Public Access ve Veri Sızıntısı Riski (OWASP A05)",
      "category": "Siber Güvenlik / KVKK",
      "standardRef": "ISO 27001 A.9 / OWASP A05",
      "reason": "Kullanıcı mülakatta 'Hayır, henüz S3 gizlilik ayarları yapılmadı' yanıtını verdiği için veri sızıntısı tehdidi en üst düzeye çıkmıştır.",
      "threatAnalysis": "Hassas müşteri ve ödeme verilerinin internete açık kalması sonucu anlık siber saldırı ve KVKK cezası riski.",
      "recommendedAction": "ACİL: AWS S3 Block Public Access aktif edilmeli ve Terraform ile VPC engeli konulmalıdır.",
      "isInterviewConfirmed": true
    }
  ]
}
`;

  return await callGeminiJSON(prompt, "Sen Baş Denetçisin. Sadece JSON döndür.");
}
