import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  HeadingLevel,
  WidthType,
  AlignmentType,
  ShadingType,
  BorderStyle
} from "docx";

/**
 * Kurumsal projeler için profesyonel, tablolu ve 5 boyutlu skorlamayı içeren Word (DOCX) raporu üretir.
 */
export async function generateEnterpriseDocx(project) {
  const tableBorders = {
    top: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" },
    bottom: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" },
    left: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" },
    right: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" },
    insideHorizontal: { style: BorderStyle.SINGLE, size: 1, color: "E0E0E0" },
    insideVertical: { style: BorderStyle.SINGLE, size: 1, color: "E0E0E0" }
  };

  const headerShading = {
    fill: "0D6EFD", // Klasik Bootstrap Mavi
    type: ShadingType.CLEAR,
    color: "auto"
  };

  const createCell = (text, isHeader = false, widthPct = 20) => {
    return new TableCell({
      width: { size: widthPct, type: WidthType.PERCENTAGE },
      shading: isHeader ? headerShading : undefined,
      borders: tableBorders,
      margins: { top: 120, bottom: 120, left: 120, right: 120 },
      children: [
        new Paragraph({
          alignment: isHeader ? AlignmentType.CENTER : AlignmentType.LEFT,
          children: [
            new TextRun({
              text: text?.toString() || "-",
              bold: isHeader,
              color: isHeader ? "FFFFFF" : "333333",
              size: isHeader ? 22 : 20,
              font: "Arial"
            })
          ]
        })
      ]
    });
  };

  // 1. Üst Bilgi ve Proje Künyesi Tablosu
  const metaRows = [
    new TableRow({
      children: [
        createCell("Proje Adı", true, 30),
        createCell(project.projectName || "-", false, 70)
      ]
    }),
    new TableRow({
      children: [
        createCell("Departman / Analist", true, 30),
        createCell(`${project.department || "-"} (${project.user?.name || "Kıdemli Analist"})`, false, 70)
      ]
    }),
    new TableRow({
      children: [
        createCell("Teknoloji Yığını", true, 30),
        createCell(project.technologies || "-", false, 70)
      ]
    }),
    new TableRow({
      children: [
        createCell("Bütçe / Takvim", true, 30),
        createCell(`${project.budget || "-"} | ${project.duration || "-"} (${project.teamSize || "-"})`, false, 70)
      ]
    }),
    new TableRow({
      children: [
        createCell("Genel Risk Skoru", true, 30),
        createCell(`${project.riskScore || 0} / 25 (${project.riskScore >= 15 ? "Kritik Riskli" : "Kontrol Altında"})`, false, 70)
      ]
    })
  ];

  const metaTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: metaRows
  });

  // 2. Risk Kütüğü Tablosu (Risk Register)
  const riskHeaderRow = new TableRow({
    children: [
      createCell("Kod", true, 10),
      createCell("Risk Adı & Kategori", true, 25),
      createCell("Olasılık", true, 12),
      createCell("En Yüksek Etki (Fin/Ops/İtib)", true, 20),
      createCell("Algılanma", true, 13),
      createCell("Skor & Seviye", true, 20)
    ]
  });

  const riskRows = (project.risks || []).map(r => {
    const maxImpact = Math.max(r.financialImpact || 1, r.operationalImpact || 1, r.reputationalImpact || 1);
    return new TableRow({
      children: [
        createCell(r.code || "-", false, 10),
        createCell(`${r.name || "-"}\n[${r.category || "-"}]`, false, 25),
        createCell(`${r.likelihood || 1}/5`, false, 12),
        createCell(`${maxImpact}/5`, false, 20),
        createCell(`${r.detectability || 1}/5`, false, 13),
        createCell(`${r.score} (${r.riskLevel}) -> Kalıntı: ${r.residualScore}`, false, 20)
      ]
    });
  });

  const riskTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [riskHeaderRow, ...riskRows]
  });

  // 3. Azaltma Aksiyon Planları Tablosu
  const mitHeaderRow = new TableRow({
    children: [
      createCell("Çözüm Aksiyon Maddesi", true, 45),
      createCell("Sorumlu Kişi / Rol", true, 25),
      createCell("Hedef Tarih", true, 15),
      createCell("Beklenen Düşüş", true, 15)
    ]
  });

  const mitRows = (project.mitigations || []).map(m => {
    return new TableRow({
      children: [
        createCell(m.title || "-", false, 45),
        createCell(m.responsiblePerson || "-", false, 25),
        createCell(m.targetDate || "-", false, 15),
        createCell(`-${m.expectedRiskReduction || 0} Puan`, false, 15)
      ]
    });
  });

  const mitTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [mitHeaderRow, ...mitRows]
  });

  // Dokümantasyon Oluşturma
  const doc = new Document({
    sections: [
      {
        properties: {},
        children: [
          new Paragraph({
            text: "ANTIGRAVITY RISKAI — KURUMSAL RİSK YÖNETİM RAPORU",
            heading: HeadingLevel.HEADING_1,
            alignment: AlignmentType.CENTER,
            spacing: { after: 300 }
          }),
          new Paragraph({
            text: `Oluşturulma Tarihi: ${new Date(project.createdAt || Date.now()).toLocaleDateString("tr-TR")}`,
            alignment: AlignmentType.CENTER,
            spacing: { after: 400 }
          }),
          new Paragraph({
            text: "1. PROJE VE ANALİZ KÜNYESİ",
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 200, after: 150 }
          }),
          metaTable,
          new Paragraph({
            text: "2. GENEL RİSK KÜTÜĞÜ VE 5 BOYUTLU SKORLAMA",
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 400, after: 150 }
          }),
          riskTable,
          new Paragraph({
            text: "3. ÖNERİLEN AZALTMA AKSİYONLARI VE SORUMLULUK MATRİSİ",
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 400, after: 150 }
          }),
          mitTable
        ]
      }
    ]
  });

  return await Packer.toBuffer(doc);
}
