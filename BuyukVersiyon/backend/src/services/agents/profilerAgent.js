import { callGeminiJSON } from './llmClient.js';
import { buildEnterpriseRagContext } from '../ragEngine.js';

/**
 * Agent 1: Profiler & User Memory Agent
 * Proje parametrelerini, teknolojileri ve kullanıcının geçmiş projelerinden gelen dersleri (Lessons Learned) analiz eder.
 */
export async function runProfilerAgent(projectInfo, userRiskText, selectedStandards = [], userId = null) {
  console.log("🤖 [Agent 1: Profiler & User Memory] çalışıyor...");

  // RAG ve Tarihsel Hafızayı yükle
  const ragContext = await buildEnterpriseRagContext({
    projectInfo,
    userRiskText,
    selectedStandards,
    userId
  });

  const prompt = `
Aşağıda analiz edilecek yeni bir kurumsal projenin parametreleri, kullanıcının taslak risk metni ve kurumsal bilgi bankası ile geçmiş analiz hafızası (Lessons Learned) yer almaktadır.

PROJE BİLGİLERİ:
- Proje Adı: ${projectInfo.projectName || '-'}
- Departman: ${projectInfo.department || '-'}
- Takım Büyüklüğü: ${projectInfo.teamSize || '-'}
- Süre / Takvim: ${projectInfo.duration || '-'}
- Bütçe: ${projectInfo.budget || '-'}
- Teknolojiler: ${projectInfo.technologies || '-'}

KULLANICININ TASLAK RİSK METNİ:
${userRiskText || 'Belirtilmedi'}

KURUMSAL BİLGİ BANKASI VE TARİHSEL HAFIZA (RAG CONTEXT):
${ragContext}

GÖREVİN:
Sen Baş Kurumsal Mimar ve Kıdemli Risk Baş Denetçisisin. Girdileri ve özellikle "4. KURUMSAL HAFIZA VE GEÇMİŞ ANALİZ DERSLERİ" bölümünü dikkatle inceleyerek projenin mimari risk profilini çıkar.
Şu formatta bir JSON nesnesi döndür:
{
  "profileSummary": "Projenin mimarisi, teknoloji yığını ve operasyonel büyüklüğü hakkında profesyonel 2-3 cümlelik değerlendirme.",
  "riskFocusAreas": [
    "Siber Güvenlik / S3 Yetkileri",
    "Veritabanı Performans ve Kilitlenme",
    "PMBOK / Personel Bağımlılığı"
  ],
  "historicalLessonsApplied": [
    "Kullanıcının önceki V1 projesinde yaşanan S3 bucket gizlilik hatası bu projedeki AWS S3 mimarisi için öncelikli tehdit olarak haritalandı.",
    "Önceki projede uygulanan Rate Limiting çözümünün bu yeni API yapısına da entegre edilmesi kararlaştırıldı."
  ]
}
Eğer tarihsel hafızada geçmiş proje yoksa "historicalLessonsApplied" dizisine genel standart uyarılarını yaz.
`;

  const result = await callGeminiJSON(prompt, "Sen Kıdemli Kurumsal Mimar ve Risk Denetçisisin. Sadece JSON döndür.");
  return {
    ...result,
    ragContext
  };
}
