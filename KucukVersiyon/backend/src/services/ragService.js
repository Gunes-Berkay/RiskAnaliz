import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Bilgi bankası dosyalarını belleğe alalım
const iso31000 = JSON.parse(fs.readFileSync(path.join(__dirname, '../knowledge/iso31000.json'), 'utf-8'));
const owasp = JSON.parse(fs.readFileSync(path.join(__dirname, '../knowledge/owasp.json'), 'utf-8'));
const pmbok = JSON.parse(fs.readFileSync(path.join(__dirname, '../knowledge/pmbok.json'), 'utf-8'));
const riskTree = JSON.parse(fs.readFileSync(path.join(__dirname, '../ontology/riskTree.json'), 'utf-8'));

/**
 * Proje detaylarına ve kullanıcı metnine göre en ilgili RAG kurallarını ve ontoloji maddelerini getirir.
 */
export function getRelevantRAGContext(projectInfo, userText = '') {
  const { department = '', technologies = '', projectType = '', teamSize = '' } = projectInfo;
  const combinedText = `${department} ${technologies} ${projectType} ${userText}`.toLowerCase();

  let contextBlocks = [];

  // 1. Temel ISO 31000 kurallarını her zaman ekle
  contextBlocks.push(`### [ISO 31000:2018 Standart Kuralları]\n- Prensipler: ${iso31000.principles.join(', ')}\n- Formatlama ve İçerik Kuralı: ${iso31000.guidelines_for_llm}`);

  // 2. Departmana göre PMBOK ve yönetim risklerini ekle
  contextBlocks.push(`### [PMBOK Yönetsel Risk Kuralları]\n- Kural: ${pmbok.guidelines_for_llm}\n- Önemli Kategoriler: ${pmbok.categories.map(c => c.name).join(', ')}`);

  // 3. Yazılım, Web, API veya Teknoloji geçiyorsa OWASP Top 10 ekle
  const isTechProject = department.toLowerCase().includes('yazılım') || 
                        department.toLowerCase().includes('bilgi teknolojileri') ||
                        technologies.trim().length > 0 ||
                        combinedText.includes('react') || combinedText.includes('node') || combinedText.includes('web') || combinedText.includes('api') || combinedText.includes('sql');

  if (isTechProject) {
    const owaspSummary = owasp.risks.map(r => `${r.code} - ${r.name}: ${r.description} (Çözüm: ${r.mitigation})`).join('\n');
    contextBlocks.push(`### [OWASP Top 10 Web Güvenlik Standartları]\n- Kural: ${owasp.guidelines_for_llm}\n- Tehditler:\n${owaspSummary}`);
  }

  // 4. Risk Bilgi Ağacı (Ontology) Eşleştirmesi (Blind Spot Kontrolleri için)
  let matchedOntologyChecks = [];
  
  // Departman eşleştirmesi
  const deptCategories = riskTree.department_mappings[department] || riskTree.department_mappings["Diğer"];
  matchedOntologyChecks.push(`- Departman (${department}) için Zorunlu Alanlar: ${deptCategories.join(', ')}`);

  // Teknoloji anahtar kelime eşleştirmesi
  const techChecks = riskTree.technology_checks;
  for (const [key, value] of Object.entries(techChecks)) {
    let matches = false;
    if (combinedText.includes(key)) matches = true;
    if (value.keywords && value.keywords.some(kw => combinedText.includes(kw))) matches = true;
    if (matches) {
      matchedOntologyChecks.push(`- [Teknoloji Kontrolü: ${key.toUpperCase()}] (${value.category}): Potansiyel Riskler -> ${value.potential_risks.join(' | ')}`);
    }
  }

  // Eğer hiçbir özel teknoloji eşleşmediyse genel yazılım kontrollerini ekle
  if (matchedOntologyChecks.length === 1 && isTechProject) {
    matchedOntologyChecks.push(`- [Genel Yazılım Kontrolleri]: ${techChecks.general_software.potential_risks.join(' | ')}`);
  }

  contextBlocks.push(`### [Risk Bilgi Ağacı - Projeye Özel Kontrol Maddeleri (Ontology Checks)]\n${matchedOntologyChecks.join('\n')}`);

  return contextBlocks.join('\n\n');
}
