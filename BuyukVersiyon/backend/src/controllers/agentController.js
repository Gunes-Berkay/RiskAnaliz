import { startProjectAnalysis, finalizeProjectAnalysis } from '../services/agents/agentOrchestrator.js';
import { ingestDocument, listKnowledgeDocuments, deleteKnowledgeDocument } from '../services/documentParser.js';

export async function analyzeStep1(req, res) {
  try {
    const { projectInfo, userRiskText, selectedStandards, userId } = req.body;
    const result = await startProjectAnalysis(projectInfo, userRiskText, selectedStandards, userId);
    res.json(result);
  } catch (err) {
    console.error("Agent Step 1 Hatası:", err);
    res.status(500).json({ error: "Yapay zeka analiz aşaması 1 başarısız oldu: " + err.message });
  }
}

export async function analyzeStep2(req, res) {
  try {
    const { projectInfo, userRiskText, acceptedGaps, interviewQuestions, interviewAnswers, userId } = req.body;
    const result = await finalizeProjectAnalysis({
      projectInfo,
      userRiskText,
      acceptedGaps,
      interviewQuestions,
      interviewAnswers,
      userId
    });
    res.json({ ...result, project: result.savedProject });
  } catch (err) {
    console.error("Agent Step 2 Hatası:", err);
    res.status(500).json({ error: "Yapay zeka analiz aşaması 2 başarısız oldu: " + err.message });
  }
}

export async function uploadKnowledgeDoc(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Lütfen bir dosya yükleyin." });
    }
    const { title, category, uploadedBy } = req.body;
    const doc = await ingestDocument(req.file, title, category, uploadedBy);
    res.status(201).json(doc);
  } catch (err) {
    console.error("RAG Yükleme Hatası:", err);
    res.status(500).json({ error: "Doküman yüklenirken hata oluştu: " + err.message });
  }
}

export async function getKnowledgeDocs(req, res) {
  try {
    const { category } = req.query;
    const docs = await listKnowledgeDocuments(category);
    res.json(docs);
  } catch (err) {
    res.status(500).json({ error: "Dokümanlar listelenirken hata oluştu." });
  }
}

export async function deleteKnowledgeDoc(req, res) {
  try {
    const { id } = req.params;
    await deleteKnowledgeDocument(id);
    res.json({ success: true, message: "Doküman başarıyla silindi." });
  } catch (err) {
    res.status(500).json({ error: "Doküman silinirken hata oluştu." });
  }
}
