import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { getRelevantRAGContext } from './ragService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Hem local .env hem de root .env dosyalarını kontrol et
dotenv.config();
dotenv.config({ path: path.join(__dirname, '../../../.env') });
dotenv.config({ path: path.join(__dirname, '../../.env') });

function getGenAIInstance() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY ortam değişkeni bulunamadı. Lütfen .env dosyanızı kontrol edin.');
  }
  return new GoogleGenerativeAI(apiKey);
}

// JSON bloklarını temizleyen yardımcı fonksiyon
function cleanJSONResponse(text) {
  let cleaned = text.trim();
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.replace(/^```json\s*/, '').replace(/\s*```$/, '');
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```[a-z]*\s*/, '').replace(/\s*```$/, '');
  }
  try {
    return JSON.parse(cleaned);
  } catch (e) {
    console.error('JSON Parse Hatası:', e.message, 'Gelen metin:', cleaned);
    throw new Error('Yapay zeka yanıtı geçerli bir JSON formatında değil.');
  }
}

/**
 * Senaryo 1: Kullanıcının risk analizini SADECE imla, yazım kuralları ve standart şablona göre formatlar.
 */
export async function analyzeScenario1(projectInfo, userRiskText) {
  const genAI = getGenAIInstance();
  const model = genAI.getGenerativeModel({ model: process.env.GEMINI_MODEL || 'gemini-flash-latest' });
  const ragContext = getRelevantRAGContext(projectInfo, userRiskText);

  const prompt = `
Sen deneyimli bir ISO 31000 Risk Analizi Editörü ve Formatlama Uzmanısın.
GÖREVİN: Kullanıcının girdiği proje bilgilerini ve mevcut risk analizini inceleyerek YALNIZCA imla, yazım kuralları, dil bilgisi ve profesyonel ifade biçimi açılarından düzeltmek ve standart bir risk analizi şablonuna oturtmaktır.

KURAL 1: Kullanıcının analizine ASLA yeni bir risk maddesi veya dışarıdan bilgi EKLEME. Yalnızca kullanıcının belirttiği riskleri profesyonelleştir.
KURAL 2: Çıktıyı SADECE geçerli bir JSON formatında ver. Başka hiçbir açıklama yazma.

[PROJE BİLGİLERİ]:
- Proje Adı: ${projectInfo.projectName || 'Belirtilmedi'}
- Departman/Alan: ${projectInfo.department || 'Belirtilmedi'}
- Teknolojiler: ${projectInfo.technologies || 'Belirtilmedi'}
- Takım Büyüklüğü: ${projectInfo.teamSize || 'Belirtilmedi'}
- Proje Süresi: ${projectInfo.duration || 'Belirtilmedi'}

[KULLANICININ GİRDİĞİ RİSK ANALİZİ METNİ]:
"${userRiskText}"

[RAG STANDART BİLGİSİ - İFADE FORMATI İÇİN REFERANS]:
${ragContext}

İSTENEN JSON FORMATI:
{
  "scenario": "Scenario 1",
  "projectName": "${projectInfo.projectName || 'Proje Risk Analizi'}",
  "summary": "Analizin genel özeti ve yapılan formatlama hakkında 1-2 cümlelik profesyonel açıklama.",
  "risks": [
    {
      "id": "R01",
      "name": "Düzeltilmiş ve profesyonelleştirilmiş risk başlığı",
      "category": "Teknik | Güvenlik | Finansal | Operasyonel | Zaman/Takvim | Hukuki/Uyumluluk alanlarından uygun olanı",
      "description": "Riskin neden ve sonuçlarını açıklayan net profesyonel tanım",
      "likelihood": 3,
      "impact": 4,
      "score": 12,
      "mitigation": ["Kullanıcının belirttiği veya metinden çıkarılan çözüm önerisi 1", "Çözüm önerisi 2"]
    }
  ]
}
Not: Likelihood (Olasılık 1-5) ve Impact (Etki 1-5) değerlerini kullanıcının metnine dayanarak gerçekçi şekilde ata. Score = Likelihood * Impact olmalı.
`;

  const result = await model.generateContent(prompt);
  const responseText = result.response.text();
  return cleanJSONResponse(responseText);
}

/**
 * Senaryo 2 - Adım 1: Kullanıcının analizi ile RAG & Ontoloji ağacını karşılaştırarak KÖR NOKTA önerileri sunar.
 */
export async function suggestScenario2(projectInfo, userRiskText) {
  const genAI = getGenAIInstance();
  const model = genAI.getGenerativeModel({ model: process.env.GEMINI_MODEL || 'gemini-flash-latest' });
  const ragContext = getRelevantRAGContext(projectInfo, userRiskText);

  const prompt = `
Sen uzman bir Risk Yönetimi Danışmanı ve Denetçisisin.
GÖREVİN: Kullanıcının girdiği risk analizini incelemek ve RAG Standartları ile Risk Bilgi Ağacı (Ontology) ile karşılaştırarak, kullanıcının GÖZDEN KAÇIRDIĞI (Kör Nokta / Blind Spot) potansiyel riskleri ve iyileştirme önerilerini bulmaktır.

[PROJE BİLGİLERİ]:
- Proje Adı: ${projectInfo.projectName || 'Belirtilmedi'}
- Departman/Alan: ${projectInfo.department || 'Belirtilmedi'}
- Teknolojiler: ${projectInfo.technologies || 'Belirtilmedi'}
- Takım Büyüklüğü: ${projectInfo.teamSize || 'Belirtilmedi'}

[KULLANICININ GİRDİĞİ RİSK ANALİZİ METNİ]:
"${userRiskText}"

[RAG STANDARTLARI VE KONTROL EDİLMESİ GEREKEN RİSK BİLGİ AĞACI]:
${ragContext}

KURAL: Kullanıcının zaten bahsettiği riskleri önerme! Sadece projeye uygulanabilir olan ama KULLANICININ ATADIĞI VEYA DEĞİNMEDİĞİ en az 3, en fazla 6 adet kritik/önemli öneride bulun.
Çıktıyı SADECE geçerli bir JSON formatında ver:
{
  "scenario": "Scenario 2 - Suggestions",
  "projectName": "${projectInfo.projectName || 'Proje Risk Analizi'}",
  "analysisSummary": "Kullanıcının analizinin güçlü yanları ve eksik bırakılan (örneğin güvenlik veya yedekleme gibi) alanlar hakkında kısa değerlendirme.",
  "suggestions": [
    {
      "id": "S01",
      "title": "Önerilen Yeni Risk veya Geliştirme Başlığı",
      "category": "Güvenlik | Altyapı | Yönetim | Finansal | Operasyonel vb.",
      "reason": "Bu riskin neden bu projede önemli olduğu ve neden eklendiğine dair somut gerekçe (Örn: Node.js ve PostgreSQL kullandığınız için...)",
      "potentialRisk": "Olası risk olayı ve etkisi",
      "recommendedMitigation": ["Önerilen çözüm eylemi 1", "Önerilen çözüm eylemi 2"],
      "defaultSelected": true
    }
  ]
}
`;

  const result = await model.generateContent(prompt);
  const responseText = result.response.text();
  return cleanJSONResponse(responseText);
}

/**
 * Senaryo 2 - Adım 2: Kullanıcının mevcut analizi ile KABUL ETTİĞİ önerileri birleştirerek nihai raporu üretir.
 */
export async function finalizeScenario2(projectInfo, userRiskText, acceptedSuggestions = []) {
  const genAI = getGenAIInstance();
  const model = genAI.getGenerativeModel({ model: process.env.GEMINI_MODEL || 'gemini-flash-latest' });
  const ragContext = getRelevantRAGContext(projectInfo, userRiskText);

  const prompt = `
Sen Baş Risk Yönetim Direktörü ve Raporlama Uzmanısın.
GÖREVİN: Kullanıcının orijinal risk analizi ile AI tarafından önerilip KULLANICI TARAFINDAN ONAYLANAN ek risk önerilerini entegre ederek, ISO 31000 standartlarına uygun, detaylı, puanlanmış (Skorlanmış) ve profesyonel çözüm aksiyonları barındıran NİHAİ RİSK ANALİZİ RAPORUNU oluşturmaktır.

[PROJE BİLGİLERİ]:
- Proje Adı: ${projectInfo.projectName || 'Belirtilmedi'}
- Departman: ${projectInfo.department || 'Belirtilmedi'}
- Teknolojiler: ${projectInfo.technologies || 'Belirtilmedi'}

[KULLANICININ ORİJİNAL RİSK ANALİZİ]:
"${userRiskText}"

[KULLANICININ ONAYLADIĞI VE EKLEMEK İSTEDİĞİ AI ÖNERİLERİ]:
${JSON.stringify(acceptedSuggestions, null, 2)}

[RAG REFERANS STANDARTLARI]:
${ragContext}

KURAL: Hem orijinal metindeki riskleri formatla hem de onaylanan AI önerilerini ekle. Tüm riskler için 1-5 arası Olasılık (likelihood) ve Etki (impact) puanı ver. Risk Skoru = likelihood * impact olmalıdır.
Çıktıyı SADECE geçerli bir JSON formatında ver:
{
  "scenario": "Scenario 2 - Final Report",
  "projectName": "${projectInfo.projectName || 'Proje Risk Analizi'}",
  "summary": "Nihai risk analizinin kurumsal yönetici özeti (Executive Summary). Hem kullanıcı analizi hem de AI katkılarının harmanlandığı vizyon.",
  "totalRisks": 0,
  "highRiskCount": 0,
  "mediumRiskCount": 0,
  "lowRiskCount": 0,
  "risks": [
    {
      "id": "R01",
      "name": "Risk Başlığı",
      "category": "Teknik | Güvenlik | Finansal | Operasyonel | Zaman | Hukuki",
      "source": "Kullanıcı Analizi VEYA AI Önerisi",
      "description": "Detaylı risk açıklaması ve olası etki senaryosu",
      "likelihood": 4,
      "impact": 5,
      "score": 20,
      "riskLevel": "Kritik (13-25 arası) | Orta (6-12 arası) | Düşük (1-5 arası)",
      "mitigation": ["Kısa vadeli önlem", "Uzun vadeli kalıcı strateji"]
    }
  ]
}
Not: totalRisks, highRiskCount, mediumRiskCount, lowRiskCount değerlerini JSON içinde doğru hesapla.
`;

  const result = await model.generateContent(prompt);
  const responseText = result.response.text();
  return cleanJSONResponse(responseText);
}
