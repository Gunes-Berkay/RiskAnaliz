import prisma from '../config/db.js';

export async function getUsers(req, res) {
  try {
    const users = await prisma.user.findMany({
      include: {
        _count: {
          select: { projects: true }
        }
      },
      orderBy: { name: 'asc' }
    });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: "Kullanıcılar listelenirken hata oluştu." });
  }
}

export async function getUserHistory(req, res) {
  try {
    const { id } = req.params;
    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        projects: {
          orderBy: { createdAt: 'desc' },
          include: {
            risks: true,
            mitigations: true
          }
        }
      }
    });
    if (!user) return res.status(404).json({ error: "Kullanıcı bulunamadı." });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: "Kullanıcı geçmişi alınırken hata oluştu." });
  }
}

export async function createUser(req, res) {
  try {
    const { name, username, department, role } = req.body;
    const newUser = await prisma.user.create({
      data: {
        name,
        username: username || name.toLowerCase().replace(/\s+/g, ''),
        department: department || "Genel",
        role: role || "Risk Analisti"
      }
    });
    res.status(201).json(newUser);
  } catch (err) {
    res.status(400).json({ error: "Kullanıcı oluşturulamadı veya bu kullanıcı adı zaten mevcut." });
  }
}
