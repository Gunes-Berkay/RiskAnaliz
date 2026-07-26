import fs from 'fs';
import prisma from '../config/db.js';

/**
 * Kullanıcının yüklediği kurumsal politika veya standart dosyalarını ayrıştırır ve veritabanına kaydeder.
 */
export async function ingestDocument(file, title, category = "Kurumsal Politika", uploadedBy = "Sistem") {
  try {
    let content = "";
    
    // Dosya türüne göre içerik okuma
    if (file.mimetype === "application/json" || file.originalname.endsWith(".json")) {
      const rawData = fs.readFileSync(file.path, 'utf8');
      const parsed = JSON.parse(rawData);
      content = typeof parsed === 'string' ? parsed : JSON.stringify(parsed, null, 2);
    } else {
      // .txt, .md, csv vb. text tabanlı okuma
      content = fs.readFileSync(file.path, 'utf8');
    }

    // Gürültülü boşlukları temizle
    content = content.replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();

    // Veritabanına kaydet
    const doc = await prisma.knowledgeDocument.create({
      data: {
        title: title || file.originalname,
        category,
        fileName: file.originalname,
        content,
        uploadedBy
      }
    });

    // Geçici dosyayı sil
    if (fs.existsSync(file.path)) {
      fs.unlinkSync(file.path);
    }

    return doc;
  } catch (err) {
    console.error("Doküman yükleme/ayrıştırma hatası:", err);
    throw err;
  }
}

/**
 * Veritabanındaki tüm kurumsal bilgi bankası dokümanlarını listeler.
 */
export async function listKnowledgeDocuments(category = null) {
  const where = category ? { category } : {};
  return await prisma.knowledgeDocument.findMany({
    where,
    orderBy: { createdAt: 'desc' }
  });
}

/**
 * Belirli bir dokümanı siler.
 */
export async function deleteKnowledgeDocument(id) {
  return await prisma.knowledgeDocument.delete({
    where: { id }
  });
}
