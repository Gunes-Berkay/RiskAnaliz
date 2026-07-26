import PdfPrinter from 'pdfmake';

/**
 * Kurumsal projeler için Helvetica fontlu, Bootstrap mavi/beyaz temalı profesyonel PDF raporu üretir.
 */
export async function generateEnterprisePdf(project) {
  const fonts = {
    Helvetica: {
      normal: 'Helvetica',
      bold: 'Helvetica-Bold',
      italics: 'Helvetica-Oblique',
      bolditalics: 'Helvetica-BoldOblique'
    }
  };

  const printer = new PdfPrinter(fonts);

  // Risk satırlarını hazırla
  const riskBody = [
    [
      { text: 'Kod', style: 'tableHeader' },
      { text: 'Risk Adı & Kategori', style: 'tableHeader' },
      { text: 'Olasılık', style: 'tableHeader' },
      { text: 'Max Etki', style: 'tableHeader' },
      { text: 'Algılanma', style: 'tableHeader' },
      { text: 'Skor / Kalıntı', style: 'tableHeader' }
    ]
  ];

  (project.risks || []).forEach(r => {
    const maxImpact = Math.max(r.financialImpact || 1, r.operationalImpact || 1, r.reputationalImpact || 1);
    riskBody.push([
      { text: r.code || '-', style: 'tableCell' },
      { text: `${r.name || '-'}\n[${r.category || '-'}]`, style: 'tableCell' },
      { text: `${r.likelihood || 1}/5`, style: 'tableCellCenter' },
      { text: `${maxImpact}/5`, style: 'tableCellCenter' },
      { text: `${r.detectability || 1}/5`, style: 'tableCellCenter' },
      { text: `${r.score} (${r.riskLevel})\n-> Kalıntı: ${r.residualScore}`, style: 'tableCellBold' }
    ]);
  });

  // Azaltma aksiyonları satırlarını hazırla
  const mitBody = [
    [
      { text: 'Çözüm Aksiyon Maddesi', style: 'tableHeader' },
      { text: 'Sorumlu Kişi / Rol', style: 'tableHeader' },
      { text: 'Hedef Tarih', style: 'tableHeader' },
      { text: 'Beklenen Düşüş', style: 'tableHeader' }
    ]
  ];

  (project.mitigations || []).forEach(m => {
    mitBody.push([
      { text: m.title || '-', style: 'tableCell' },
      { text: m.responsiblePerson || '-', style: 'tableCell' },
      { text: m.targetDate || '-', style: 'tableCellCenter' },
      { text: `-${m.expectedRiskReduction || 0} Puan`, style: 'tableCellGreen' }
    ]);
  });

  const docDefinition = {
    defaultStyle: {
      font: 'Helvetica',
      fontSize: 10,
      color: '#333333'
    },
    styles: {
      header: {
        fontSize: 18,
        bold: true,
        alignment: 'center',
        color: '#0d6efd', // Bootstrap Mavi
        margin: [0, 0, 0, 10]
      },
      subHeader: {
        fontSize: 14,
        bold: true,
        color: '#0d6efd',
        margin: [0, 15, 0, 8]
      },
      metaBox: {
        margin: [0, 0, 0, 15],
        fillColor: '#f8f9fa'
      },
      tableHeader: {
        bold: true,
        fontSize: 10,
        color: 'white',
        fillColor: '#0d6efd',
        alignment: 'center',
        margin: [4, 6, 4, 6]
      },
      tableCell: {
        margin: [4, 6, 4, 6]
      },
      tableCellCenter: {
        margin: [4, 6, 4, 6],
        alignment: 'center'
      },
      tableCellBold: {
        margin: [4, 6, 4, 6],
        bold: true,
        alignment: 'center'
      },
      tableCellGreen: {
        margin: [4, 6, 4, 6],
        bold: true,
        color: '#198754',
        alignment: 'center'
      }
    },
    content: [
      { text: 'ANTIGRAVITY RISKAI — KURUMSAL RİSK RAPORU', style: 'header' },
      {
        text: `Oluşturulma Tarihi: ${new Date(project.createdAt || Date.now()).toLocaleDateString("tr-TR")}`,
        alignment: 'center',
        margin: [0, 0, 0, 15],
        color: '#6c757d'
      },

      // 1. KÜNYE
      { text: '1. Proje ve Analiz Künyesi', style: 'subHeader' },
      {
        style: 'metaBox',
        table: {
          widths: ['35%', '65%'],
          body: [
            [{ text: 'Proje Adı', bold: true, fillColor: '#e9ecef' }, project.projectName || '-'],
            [{ text: 'Departman / Analist', bold: true, fillColor: '#e9ecef' }, `${project.department || '-'} (${project.user?.name || 'Analist'})`],
            [{ text: 'Teknoloji Yığını', bold: true, fillColor: '#e9ecef' }, project.technologies || '-'],
            [{ text: 'Bütçe / Takvim', bold: true, fillColor: '#e9ecef' }, `${project.budget || '-'} | ${project.duration || '-'} (${project.teamSize || '-'})`],
            [{ text: 'Genel Risk Skoru', bold: true, fillColor: '#e9ecef' }, `${project.riskScore || 0} / 25 (${project.riskScore >= 15 ? 'Kritik Riskli' : 'Kontrol Altında'})`]
          ]
        },
        layout: 'lightHorizontalLines'
      },

      // 2. RİSK KÜTÜĞÜ
      { text: '2. Genel Risk Kütüğü ve 5 Boyutlu Skorlama', style: 'subHeader' },
      {
        table: {
          headerRows: 1,
          widths: ['12%', '30%', '13%', '13%', '14%', '18%'],
          body: riskBody
        },
        layout: 'grid',
        margin: [0, 0, 0, 15]
      },

      // 3. AKSİYON PLANLARI
      { text: '3. Önerilen Azaltma Aksiyonları ve Sorumluluk Matrisi', style: 'subHeader' },
      {
        table: {
          headerRows: 1,
          widths: ['45%', '25%', '15%', '15%'],
          body: mitBody
        },
        layout: 'grid'
      }
    ]
  };

  return new Promise((resolve, reject) => {
    try {
      const pdfDoc = printer.createPdfKitDocument(docDefinition);
      const chunks = [];
      pdfDoc.on('data', chunk => chunks.push(chunk));
      pdfDoc.on('end', () => resolve(Buffer.concat(chunks)));
      pdfDoc.on('error', err => reject(err));
      pdfDoc.end();
    } catch (e) {
      reject(e);
    }
  });
}
