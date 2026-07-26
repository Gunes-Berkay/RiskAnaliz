import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, HeadingLevel, AlignmentType, WidthType, ShadingType, BorderStyle } from 'docx';

/**
 * Risk Analiz JSON verisini profesyonel ve kurumsal (Beyaz & Mavi tema) bir .docx belgesine çevirir.
 */
export async function createRiskDocx(reportData) {
  const { projectName = 'Proje Risk Analizi', summary = '', risks = [], scenario = 'Risk Analiz Raporu' } = reportData;

  // Tablo başlık stili hücresi oluşturucu
  const createHeaderCell = (text, width) => {
    return new TableCell({
      width: { size: width, type: WidthType.PERCENTAGE },
      shading: { fill: "0D6EFD", type: ShadingType.CLEAR }, // Bootstrap Blue #0d6efd
      margins: { top: 120, bottom: 120, left: 120, right: 120 },
      children: [
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({
              text: text,
              bold: true,
              color: "FFFFFF",
              font: "Arial",
              size: 22 // 11pt
            })
          ]
        })
      ]
    });
  };

  // Tablo veri hücresi oluşturucu
  const createDataCell = (text, width, align = AlignmentType.LEFT, bgColor = "FFFFFF") => {
    return new TableCell({
      width: { size: width, type: WidthType.PERCENTAGE },
      shading: { fill: bgColor, type: ShadingType.CLEAR },
      margins: { top: 100, bottom: 100, left: 100, right: 100 },
      children: [
        new Paragraph({
          alignment: align,
          children: [
            new TextRun({
              text: String(text || '-'),
              color: "212529",
              font: "Arial",
              size: 20 // 10pt
            })
          ]
        })
      ]
    });
  };

  // Risk Tablosu satırlarını oluştur
  const tableRows = [
    new TableRow({
      tableHeader: true,
      children: [
        createHeaderCell("ID", 8),
        createHeaderCell("Risk & Kategori", 25),
        createHeaderCell("Açıklama & Etki", 32),
        createHeaderCell("Olasılık", 10),
        createHeaderCell("Etki", 10),
        createHeaderCell("Skor", 15)
      ]
    })
  ];

  risks.forEach((risk, index) => {
    const bgColor = index % 2 === 0 ? "FFFFFF" : "F8F9FA"; // Bootstrap açık gri zebra deseni
    const scoreText = `${risk.score || '-'} (${risk.riskLevel || (risk.score >= 13 ? 'Kritik' : risk.score >= 6 ? 'Orta' : 'Düşük')})`;
    const riskTitle = `${risk.name || 'Risk'}\n[${risk.category || '-'}]`;

    tableRows.push(
      new TableRow({
        children: [
          createDataCell(risk.id || `R0${index+1}`, 8, AlignmentType.CENTER, bgColor),
          createDataCell(riskTitle, 25, AlignmentType.LEFT, bgColor),
          createDataCell(risk.description || '-', 32, AlignmentType.LEFT, bgColor),
          createDataCell(risk.likelihood || '-', 10, AlignmentType.CENTER, bgColor),
          createDataCell(risk.impact || '-', 10, AlignmentType.CENTER, bgColor),
          createDataCell(scoreText, 15, AlignmentType.CENTER, bgColor)
        ]
      })
    );
  });

  // Detaylı Çözüm Önerileri Bölümü
  const mitigationParagraphs = [
    new Paragraph({
      text: "Detaylı Risk Çözüm ve Azaltma Planları (Mitigation Plans)",
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 400, after: 200 }
    })
  ];

  risks.forEach((risk, i) => {
    mitigationParagraphs.push(
      new Paragraph({
        spacing: { before: 150, after: 50 },
        children: [
          new TextRun({ text: `${risk.id || `R0${i+1}`}: ${risk.name} `, bold: true, color: "0D6EFD", size: 22 }),
          new TextRun({ text: `(Skor: ${risk.score || '-'})`, bold: true, color: "495057", size: 20 })
        ]
      })
    );

    if (Array.isArray(risk.mitigation) && risk.mitigation.length > 0) {
      risk.mitigation.forEach((item) => {
        mitigationParagraphs.push(
          new Paragraph({
            bullet: { level: 0 },
            spacing: { before: 40, after: 40 },
            children: [
              new TextRun({ text: item, font: "Arial", size: 20, color: "212529" })
            ]
          })
        );
      });
    } else {
      mitigationParagraphs.push(
        new Paragraph({
          text: "Belirtilen çözüm önerisi bulunmamaktadır.",
          font: "Arial",
          size: 20,
          color: "6C757D"
        })
      );
    }
  });

  // Belgeyi oluştur
  const doc = new Document({
    creator: "LLM Risk Analizi Platformu",
    title: projectName,
    description: "AI Destekli Risk Yönetimi Raporu",
    sections: [
      {
        properties: {},
        children: [
          // Kapak Başlığı
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 200, after: 100 },
            children: [
              new TextRun({
                text: "KURUMSAL RİSK ANALİZİ VE YÖNETİMİ RAPORU",
                bold: true,
                size: 32, // 16pt
                color: "0D6EFD",
                font: "Arial"
              })
            ]
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 400 },
            children: [
              new TextRun({
                text: `${projectName.toUpperCase()} | ${scenario}`,
                bold: true,
                size: 26, // 13pt
                color: "495057",
                font: "Arial"
              })
            ]
          }),

          // Yönetici Özeti
          new Paragraph({
            text: "Yönetici Özeti (Executive Summary)",
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 200, after: 150 }
          }),
          new Paragraph({
            text: summary || "Bu rapor, projeye dair girilen risklerin ISO 31000 ve sektör standartlarına uygun olarak değerlendirildiği ve formatlandığı analizi içerir.",
            spacing: { after: 300 },
            children: [
              new TextRun({
                text: summary || "Bu rapor, projeye dair girilen risklerin ISO 31000 ve sektör standartlarına uygun olarak değerlendirildiği ve formatlandığı analizi içerir.",
                font: "Arial",
                size: 22,
                color: "212529"
              })
            ]
          }),

          // Tablo Başlığı
          new Paragraph({
            text: "Risk Analiz Matrisi ve Puanlama Tablosu",
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 200, after: 150 }
          }),

          // Tablo
          new Table({
            rows: tableRows,
            width: { size: 100, type: WidthType.PERCENTAGE }
          }),

          // Çözüm Önerileri listesi
          ...mitigationParagraphs,

          // Altbilgi
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 600, after: 100 },
            children: [
              new TextRun({
                text: "Bu belge LLM Destekli Risk Analizi ve İnsan Yetkinliği Değerlendirme Platformu tarafından otomatik oluşturulmuştur.",
                italics: true,
                size: 16,
                color: "6C757D",
                font: "Arial"
              })
            ]
          })
        ]
      }
    ]
  });

  return await Packer.toBuffer(doc);
}
