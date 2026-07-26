import prisma from '../../config/db.js';
import { runProfilerAgent } from './profilerAgent.js';
import { runGapAnalyzerAgent } from './gapAnalyzerAgent.js';
import { generateInterviewQuestions, analyzeInterviewAnswers } from './interviewerAgent.js';
import { runScorerAgent } from './scorerAgent.js';

/**
 * Ajan Orkestratörü — 1. Aşama (İlk Analiz ve Mülakat Sorularının Üretilmesi)
 * Kullanıcının girdiği form bilgileriyle Agent 1, Agent 2 ve Agent 3 (Sorular) çalıştırılır.
 */
export async function startProjectAnalysis(projectInfo, userRiskText, selectedStandards = [], userId = null) {
  console.log("🌟 [Agent Orchestrator]: Aşama 1 başlatıldı (Profiler + Gap Analyzer + Interviewer)...");

  // 1. Agent 1: Profiler & User Memory
  const profilerResult = await runProfilerAgent(projectInfo, userRiskText, selectedStandards, userId);

  // 2. Agent 2: Gap & Blind Spot Analyzer
  const gapResult = await runGapAnalyzerAgent(projectInfo, userRiskText, profilerResult);

  // 3. Agent 3: Interviewer (Mülakat Soruları Üretimi)
  const interviewResult = await generateInterviewQuestions(projectInfo, userRiskText, profilerResult, gapResult);

  return {
    success: true,
    profiler: profilerResult,
    gaps: gapResult.gaps || [],
    interviewQuestions: interviewResult.interviewQuestions || []
  };
}

/**
 * Ajan Orkestratörü — 2. Aşama (Mülakat Analizi, Final Skorlama ve Veritabanı Kaydı)
 * Kullanıcının onayladığı kör noktalar ve mülakat yanıtlarıyla Agent 3 (Yanıt Analizi) ve Agent 4 (Scorer) çalıştırılır,
 * tüm veriler Prisma veritabanına kaydedilir.
 */
export async function finalizeProjectAnalysis({
  projectInfo,
  userRiskText,
  acceptedGaps = [],
  interviewQuestions = [],
  interviewAnswers = {},
  userId = null
}) {
  console.log("🌟 [Agent Orchestrator]: Aşama 2 başlatıldı (Interview Analysis + Scorer + DB Persistence)...");

  // 1. Agent 3 (Yanıt Analizi): Eğer mülakat yanıtı varsa analiz et
  let interviewRefinements = null;
  if (interviewQuestions.length > 0 && Object.keys(interviewAnswers).length > 0) {
    const tempGapResult = { gaps: acceptedGaps };
    interviewRefinements = await analyzeInterviewAnswers(projectInfo, tempGapResult, interviewQuestions, interviewAnswers);
  }

  // 2. Agent 4: Multi-Criteria Scorer & Mitigation Planner
  const scoredResult = await runScorerAgent(projectInfo, userRiskText, acceptedGaps, interviewRefinements);

  // 3. Veritabanına Kalıcı Kayıt (Prisma)
  let savedProject = null;
  try {
    // Eğer userId yoksa, varsayılan kullanıcı 'kapov' (Caner Kapov) bul
    let targetUserId = userId;
    if (!targetUserId) {
      const defaultUser = await prisma.user.findFirst({ where: { username: "kapov" } });
      if (defaultUser) targetUserId = defaultUser.id;
    }

    if (targetUserId) {
      savedProject = await prisma.project.create({
        data: {
          userId: targetUserId,
          projectName: projectInfo.projectName || "İsimsiz Kurumsal Proje",
          department: projectInfo.department || "Yazılım / Bilgi Teknolojileri",
          teamSize: projectInfo.teamSize || null,
          duration: projectInfo.duration || null,
          technologies: projectInfo.technologies || null,
          budget: projectInfo.budget || null,
          riskScore: scoredResult.overallRiskScore || 0,
          status: "Analiz Edildi",
          risks: {
            create: (scoredResult.riskItems || []).map((item, idx) => ({
              code: item.code || `R-${idx + 1}`,
              name: item.name || "Risk Başlığı",
              category: item.category || "Genel",
              description: item.description || "-",
              likelihood: item.likelihood || 1,
              financialImpact: item.financialImpact || 1,
              operationalImpact: item.operationalImpact || 1,
              reputationalImpact: item.reputationalImpact || 1,
              detectability: item.detectability || 1,
              score: item.score || 1,
              residualScore: item.residualScore || 1,
              riskLevel: item.riskLevel || "Düşük",
              source: item.source || "AI Analysis"
            }))
          }
        },
        include: {
          risks: true
        }
      });

      // Azaltma planlarını da veritabanına ekle
      const allMitigations = [];
      scoredResult.riskItems?.forEach(rItem => {
        rItem.mitigations?.forEach(m => {
          allMitigations.push({
            projectId: savedProject.id,
            title: m.title || "Çözüm önlemi",
            responsiblePerson: m.responsiblePerson || "Proje Ekibi",
            targetDate: m.targetTimeframe || "Canlı Öncesi",
            status: "Beklemede",
            expectedRiskReduction: m.expectedRiskReduction || 0
          });
        });
      });

      if (allMitigations.length > 0) {
        await prisma.mitigationAction.createMany({
          data: allMitigations
        });
      }

      // Güncellenmiş projenin tam halini çek
      savedProject = await prisma.project.findUnique({
        where: { id: savedProject.id },
        include: {
          risks: true,
          mitigations: true,
          user: true
        }
      });
      console.log(`✅ Proje ve ${savedProject.risks.length} risk veritabanına başarıyla kaydedildi! (ID: ${savedProject.id})`);
    }
  } catch (dbErr) {
    console.error("❌ Veritabanına kaydetme sırasında hata:", dbErr.message);
  }

  return {
    success: true,
    executiveSummary: scoredResult.executiveSummary || "-",
    overallRiskScore: scoredResult.overallRiskScore || 0,
    riskItems: scoredResult.riskItems || [],
    savedProject: savedProject || null,
    interviewSummary: interviewRefinements?.interviewSummary || null
  };
}
