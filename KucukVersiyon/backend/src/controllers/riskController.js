import { analyzeScenario1, suggestScenario2, finalizeScenario2 } from '../services/llmService.js';
import { createRiskDocx } from '../services/docxService.js';
import { createRiskPdf } from '../services/pdfService.js';

export async function handleAnalyzeScenario1(req, res) {
  try {
    const { projectInfo, userRiskText } = req.body;
    if (!userRiskText || userRiskText.trim() === '') {
      return res.status(400).json({ success: false, message: 'Risk analizi metin girdisi zorunludur.' });
    }
    const reportData = await analyzeScenario1(projectInfo || {}, userRiskText);
    return res.status(200).json({ success: true, data: reportData });
  } catch (error) {
    console.error('Senaryo 1 Hatası:', error);
    return res.status(500).json({ success: false, message: error.message || 'Analiz sırasında bir hata oluştu.' });
  }
}

export async function handleSuggestScenario2(req, res) {
  try {
    const { projectInfo, userRiskText } = req.body;
    if (!userRiskText || userRiskText.trim() === '') {
      return res.status(400).json({ success: false, message: 'Risk analizi metin girdisi zorunludur.' });
    }
    const suggestionsData = await suggestScenario2(projectInfo || {}, userRiskText);
    return res.status(200).json({ success: true, data: suggestionsData });
  } catch (error) {
    console.error('Senaryo 2 Öneri Hatası:', error);
    return res.status(500).json({ success: false, message: error.message || 'Öneriler alınırken bir hata oluştu.' });
  }
}

export async function handleFinalizeScenario2(req, res) {
  try {
    const { projectInfo, userRiskText, acceptedSuggestions } = req.body;
    const reportData = await finalizeScenario2(projectInfo || {}, userRiskText, acceptedSuggestions || []);
    return res.status(200).json({ success: true, data: reportData });
  } catch (error) {
    console.error('Senaryo 2 Final Rapor Hatası:', error);
    return res.status(500).json({ success: false, message: error.message || 'Rapor oluşturulurken bir hata oluştu.' });
  }
}

export async function handleDownloadDocx(req, res) {
  try {
    const { reportData } = req.body;
    if (!reportData) {
      return res.status(400).json({ success: false, message: 'Rapor verisi bulunamadı.' });
    }
    const buffer = await createRiskDocx(reportData);
    const filename = `Risk_Analiz_Raporu_${Date.now()}.docx`;
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    res.setHeader('Content-Disposition', `attachment; filename=${filename}`);
    res.send(buffer);
  } catch (error) {
    console.error('DOCX İndirme Hatası:', error);
    return res.status(500).json({ success: false, message: 'DOCX dosyası oluşturulamadı.' });
  }
}

export async function handleDownloadPdf(req, res) {
  try {
    const { reportData } = req.body;
    if (!reportData) {
      return res.status(400).json({ success: false, message: 'Rapor verisi bulunamadı.' });
    }
    const buffer = await createRiskPdf(reportData);
    const filename = `Risk_Analiz_Raporu_${Date.now()}.pdf`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=${filename}`);
    res.send(buffer);
  } catch (error) {
    console.error('PDF İndirme Hatası:', error);
    return res.status(500).json({ success: false, message: 'PDF dosyası oluşturulamadı.' });
  }
}
