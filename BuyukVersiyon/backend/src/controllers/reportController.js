import prisma from '../config/db.js';
import { generateEnterpriseDocx } from '../services/docxEnterpriseService.js';
import { generateEnterprisePdf } from '../services/pdfEnterpriseService.js';
import { generateEnterpriseExcel } from '../services/excelService.js';

async function fetchFullProject(id) {
  return await prisma.project.findUnique({
    where: { id },
    include: {
      user: true,
      risks: { orderBy: { score: 'desc' } },
      mitigations: { orderBy: { createdAt: 'desc' } }
    }
  });
}

export async function downloadDocx(req, res) {
  try {
    const { id } = req.params;
    const project = await fetchFullProject(id);
    if (!project) return res.status(404).json({ error: "Proje bulunamadı." });

    const buffer = await generateEnterpriseDocx(project);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    const safeName = (project.projectName || 'Proje').replace(/[^a-zA-Z0-9_-]/g, '_');
    res.setHeader('Content-Disposition', `attachment; filename="Antigravity_Risk_${safeName}.docx"`);
    res.send(buffer);
  } catch (err) {
    console.error("DOCX Hatası:", err);
    res.status(500).json({ error: "Word raporu oluşturulurken hata oluştu: " + err.message });
  }
}

export async function downloadPdf(req, res) {
  try {
    const { id } = req.params;
    const project = await fetchFullProject(id);
    if (!project) return res.status(404).json({ error: "Proje bulunamadı." });

    const buffer = await generateEnterprisePdf(project);
    res.setHeader('Content-Type', 'application/pdf');
    const safeName = (project.projectName || 'Proje').replace(/[^a-zA-Z0-9_-]/g, '_');
    res.setHeader('Content-Disposition', `attachment; filename="Antigravity_Risk_${safeName}.pdf"`);
    res.send(buffer);
  } catch (err) {
    console.error("PDF Hatası:", err);
    res.status(500).json({ error: "PDF raporu oluşturulurken hata oluştu: " + err.message });
  }
}

export async function downloadExcel(req, res) {
  try {
    const { id } = req.params;
    const project = await fetchFullProject(id);
    if (!project) return res.status(404).json({ error: "Proje bulunamadı." });

    const buffer = await generateEnterpriseExcel(project);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    const safeName = (project.projectName || 'Proje').replace(/[^a-zA-Z0-9_-]/g, '_');
    res.setHeader('Content-Disposition', `attachment; filename="Antigravity_Risk_${safeName}.xlsx"`);
    res.send(buffer);
  } catch (err) {
    console.error("Excel Hatası:", err);
    res.status(500).json({ error: "Excel raporu oluşturulurken hata oluştu: " + err.message });
  }
}
