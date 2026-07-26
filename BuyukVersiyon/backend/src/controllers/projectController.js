import prisma from '../config/db.js';

export async function getProjects(req, res) {
  try {
    const { userId, department } = req.query;
    const where = {};
    if (userId) where.userId = userId;
    if (department) where.department = department;

    const projects = await prisma.project.findMany({
      where,
      include: {
        user: true,
        _count: {
          select: { risks: true, mitigations: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(projects);
  } catch (err) {
    res.status(500).json({ error: "Projeler listelenirken hata oluştu." });
  }
}

export async function getProjectById(req, res) {
  try {
    const { id } = req.params;
    const project = await prisma.project.findUnique({
      where: { id },
      include: {
        user: true,
        risks: { orderBy: { score: 'desc' } },
        mitigations: { orderBy: { createdAt: 'desc' } }
      }
    });
    if (!project) return res.status(404).json({ error: "Proje bulunamadı." });
    res.json(project);
  } catch (err) {
    res.status(500).json({ error: "Proje detayı alınırken hata oluştu." });
  }
}

export async function updateMitigationStatus(req, res) {
  try {
    const { mitId } = req.params;
    const { status } = req.body; // "Beklemede", "Devam Ediyor", "Tamamlandı"

    const updatedMit = await prisma.mitigationAction.update({
      where: { id: mitId },
      data: { status }
    });

    res.json(updatedMit);
  } catch (err) {
    res.status(500).json({ error: "Aksiyon durumu güncellenemedi." });
  }
}

export async function deleteProject(req, res) {
  try {
    const { id } = req.params;
    await prisma.project.delete({ where: { id } });
    res.json({ success: true, message: "Proje başarıyla silindi." });
  } catch (err) {
    res.status(500).json({ error: "Proje silinirken hata oluştu." });
  }
}
