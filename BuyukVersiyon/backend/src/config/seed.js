import prisma from './db.js';

async function main() {
  console.log("🌱 Veritabanı örnek verilerle tohumlanıyor (Seeding)...");

  // Önce mevcut kullanıcıları kontrol et
  const count = await prisma.user.count();
  if (count > 0) {
    console.log("ℹ️ Veritabanında zaten veriler mevcut, tohumlama atlandı.");
    return;
  }

  // 1. Kullanıcı: Caner Kapov (Varsayılan Kullanıcı)
  const user1 = await prisma.user.create({
    data: {
      name: "Caner Kapov",
      username: "kapov",
      department: "Yazılım / Bilgi Teknolojileri",
      role: "Kıdemli Risk Analisti",
      projects: {
        create: [
          {
            projectName: "E-Ticaret Ödeme Altyapısı V1 (Geçmiş Proje)",
            department: "Yazılım / Bilgi Teknolojileri",
            teamSize: "5 Kişi",
            duration: "3 Ay",
            technologies: "React, Node.js, PostgreSQL, AWS S3",
            budget: "250.000 TL",
            riskScore: 16,
            status: "Tamamlandı",
            risks: {
              create: [
                {
                  code: "R-HIST-01",
                  name: "AWS S3 Bucket Public Access İzin Hatası",
                  category: "Siber Güvenlik / KVKK",
                  description: "Ödeme dekontlarının saklandığı S3 kovanının varsayılan olarak kamuya açık bırakılması sonucu veri sızıntısı riski.",
                  likelihood: 4,
                  financialImpact: 5,
                  operationalImpact: 4,
                  reputationalImpact: 5,
                  detectability: 3,
                  score: 20,
                  residualScore: 6,
                  riskLevel: "Kritik",
                  source: "AI Gap Analyzer"
                },
                {
                  code: "R-HIST-02",
                  name: "API Uç Noktalarında Rate Limiting Eksikliği",
                  category: "Teknik / Altyapı",
                  description: "Ödeme API'sine bot saldırısı veya brute-force yapılması sonucu sunucunun kilitlenmesi.",
                  likelihood: 3,
                  financialImpact: 4,
                  operationalImpact: 5,
                  reputationalImpact: 4,
                  detectability: 2,
                  score: 15,
                  residualScore: 5,
                  riskLevel: "Kritik",
                  source: "AI Gap Analyzer"
                }
              ]
            },
            mitigations: {
              create: [
                {
                  title: "AWS S3 Block Public Access aktif edilmesi ve CloudFront VPC tanımı",
                  responsiblePerson: "DevOps Mühendisi",
                  targetDate: "2025-12-01",
                  status: "Tamamlandı",
                  expectedRiskReduction: 14
                },
                {
                  title: "Node.js Express Rate Limit ve AWS WAF kurallarının devreye alınması",
                  responsiblePerson: "Backend Mühendisi",
                  targetDate: "2025-12-15",
                  status: "Tamamlandı",
                  expectedRiskReduction: 10
                }
              ]
            }
          }
        ]
      }
    }
  });

  // 2. Kullanıcı: Ahmet Yılmaz
  await prisma.user.create({
    data: {
      name: "Ahmet Yılmaz",
      username: "ahmet",
      department: "Siber Güvenlik & Denetim",
      role: "Siber Güvenlik Müdürü"
    }
  });

  // 3. Kullanıcı: Zeynep Demir
  await prisma.user.create({
    data: {
      name: "Zeynep Demir",
      username: "zeynep",
      department: "Finans & ERP",
      role: "Proje Müdürü"
    }
  });

  // 4. Varsayılan Standart RAG Dokümanı Ekle
  await prisma.knowledgeDocument.create({
    data: {
      title: "Kurumsal Bilgi Güvenliği ve Bulut Politika Dokümanı v2026",
      category: "Kurumsal Politika",
      fileName: "bulut_guvenlik_politikasi.docx",
      content: "Madde 1: Tüm bulut depolama nesneleri (AWS S3, Azure Blob) özel VPC içinde olmalı ve dışarıdan doğrudan erişime kapalı olmalıdır. Madde 2: Finansal işlemlerde çift katmanlı doğrulama (2FA) ve PCI-DSS uyumluluğu zorunludur. Madde 3: Canlı sunucu logları en az 1 yıl SIEM üzerinde saklanmalı ve günlük anomali taraması yapılmalıdır.",
      uploadedBy: "Caner Kapov"
    }
  });

  console.log("✅ Örnek kullanıcılar (Caner Kapov, Ahmet Yılmaz, Zeynep Demir), geçmiş projeler ve kurumsal RAG politikaları başarıyla oluşturuldu!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
