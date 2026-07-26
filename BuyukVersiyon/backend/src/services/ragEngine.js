import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import prisma from '../config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Standartlar ve Ontoloji JSON dosyalarını belleğe yükle
const standardsPath = path.join(__dirname, '../knowledge/standards.json');
const ontologyPath = path.join(__dirname, '../ontology/ontologyTree.json');

const standardsData = JSON.parse(fs.readFileSync(standardsPath, 'utf8'));
const ontologyData = JSON.parse(fs.readFileSync(ontologyPath, 'utf8'));

/**
 * Projenin teknolojileri, departmanı, seçilen standartları ve kullanıcının GEÇMİŞ analiz hafızasını (Lessons Learned)
 * birleştirerek yapay zeka ajanları için zengin ve derin bir RAG bağlamı oluşturur.
 */
export async function buildEnterpriseRagContext({ projectInfo = {}, userRiskText = "", selectedStandards = [], userId = null }) {
  const contextParts = [];
  const textToScan = `${projectInfo.projectName || ''} ${projectInfo.department || ''} ${projectInfo.technologies || ''} ${userRiskText}`.toLowerCase();

  // 1. STANDARTLAR BİLGİ BANKASI TARAMASI (ISO 31000, 27001, OWASP, PMBOK, COBIT, NIST)
  contextParts.push("### 📚 1. ULUSLARARASI VE SEKTÖREL STANDARTLAR GEREKSİNİMLERİ:");
  
  const stdKeys = Object.keys(standardsData);
  let activeStandards = [];

  if (Array.isArray(selectedStandards) && selectedStandards.length > 0) {
    activeStandards = stdKeys.filter(k => selectedStandards.includes(k) || selectedStandards.includes(standardsData[k].title));
  }
  
  // Eğer seçim yoksa veya eksikse, anahtar kelimeye göre otomatik tetikle
  if (activeStandards.length === 0) {
    stdKeys.forEach(key => {
      const std = standardsData[key];
      const hasKeyword = std.keywords?.some(kw => textToScan.includes(kw.toLowerCase()));
      if (hasKeyword || key === 'iso31000') { // ISO 31000 her zaman varsayılan gelir
        activeStandards.push(key);
      }
    });
  }

  // Standart kurallarını metne dök
  activeStandards.forEach(key => {
    const std = standardsData[key];
    if (!std) return;
    contextParts.push(`\n#### [${std.title}]:\n- Açıklama: ${std.description}`);
    
    if (std.corePrinciples) contextParts.push(`- Temel Prensipler: ${std.corePrinciples.join(' | ')}`);
    if (std.controls) {
      std.controls.forEach(c => contextParts.push(`- Kural [${c.id} - ${c.name}]: ${c.rule}`));
    }
    if (std.vulnerabilities) {
      std.vulnerabilities.forEach(v => contextParts.push(`- OWASP [${v.code} - ${v.name}]: Çözüm -> ${v.mitigation}`));
    }
    if (std.performanceDomains) {
      std.performanceDomains.forEach(p => contextParts.push(`- PMBOK [${p.domain}]: Risk Kuralı -> ${p.riskRule}`));
    }
  });

  // 2. GENİŞLETİLMİŞ RİSK ONTOLOJİSİ VE KÖR NOKTA EŞLEŞTİRMELERİ
  contextParts.push("\n### 🌳 2. RİSK ONTOLOJİSİ VE TİPİK TEHDİT KÖR NOKTALARI:");
  let ontologyMatchCount = 0;

  ontologyData.categories?.forEach(cat => {
    cat.subcategories?.forEach(sub => {
      const isMatched = sub.keywords?.some(kw => textToScan.includes(kw.toLowerCase()));
      if (isMatched) {
        ontologyMatchCount++;
        contextParts.push(`\n- **Kategori: ${cat.name} ➔ ${sub.name}**`);
        sub.typicalRisks?.forEach(tr => contextParts.push(`  * Tipik Risk Kuralı: ${tr}`));
      }
    });
  });

  if (ontologyMatchCount === 0) {
    contextParts.push("- Proje tanımı genel IT ve Yönetimsel risk kriterleri çerçevesinde değerlendirilmelidir.");
  }

  // 3. KURUMSAL ÖZEL DOKÜMANLAR (Kullanıcı tarafından yüklenen politikalar)
  const customDocs = await prisma.knowledgeDocument.findMany({
    orderBy: { createdAt: 'desc' },
    take: 5
  });

  if (customDocs.length > 0) {
    contextParts.push("\n### 🏢 3. KURUMSAL BİLGİ GÜVENLİĞİ VE İÇ POLİTİKA DOKÜMANLARI:");
    customDocs.forEach(doc => {
      // Doküman içeriğinden projenin anahtar kelimeleriyle eşleşen pasajları veya özetleri al
      const preview = doc.content.length > 600 ? doc.content.slice(0, 600) + "..." : doc.content;
      contextParts.push(`\n- **Doküman: [${doc.title}] (${doc.category})**\n  İçerik/Kural: "${preview.replace(/\n/g, ' ')}"`);
    });
  }

  // 4. KULLANICININ VE DEPARTMANIN GEÇMİŞ PROJE HAFIZASI (LESSONS LEARNED)
  if (userId) {
    const userWithHistory = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        projects: {
          where: { status: "Tamamlandı" },
          orderBy: { createdAt: 'desc' },
          take: 3,
          include: {
            risks: { where: { riskLevel: "Kritik" }, take: 3 },
            mitigations: { take: 3 }
          }
        }
      }
    });

    if (userWithHistory && userWithHistory.projects.length > 0) {
      contextParts.push(`\n### 🧠 4. KURUMSAL HAFIZA VE GEÇMİŞ ANALİZ DERSLERİ (LESSONS LEARNED):`);
      contextParts.push(`Analist/Yönetici Sayın **${userWithHistory.name}** (${userWithHistory.department}) departmanında daha önce şu projelerin risk analizini tamamlamıştır:`);

      userWithHistory.projects.forEach(p => {
        contextParts.push(`\n- **Geçmiş Proje: "${p.projectName}"** (Teknolojiler: ${p.technologies || '-'} | Risk Skoru: ${p.riskScore})`);
        if (p.risks.length > 0) {
          const topRisks = p.risks.map(r => `"${r.name}" (${r.category})`).join(', ');
          contextParts.push(`  * Yaşanan Kritik Riskler: ${topRisks}`);
        }
        if (p.mitigations.length > 0) {
          const topMits = p.mitigations.map(m => `"${m.title}" (${m.responsiblePerson})`).join(' | ');
          contextParts.push(`  * Uygulanan Çözüm Önlemleri: ${topMits}`);
        }
      });
      contextParts.push(`\n➡️ **ÖNEMLİ TALİMAT:** Yapay zeka ajanları, yeni projeyi değerlendirirken bu geçmiş projelerde yaşanan kronik sorunları göz önüne almalı ve raporlama sırasında Sayın ${userWithHistory.name}'e önceki projelerindeki deneyimleri hatırlatarak ek önlemler önermelidir!`);
    }
  }

  return contextParts.join('\n');
}
