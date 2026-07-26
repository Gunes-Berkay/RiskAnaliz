import pdfmakePrinter from 'pdfmake/js/printer.js';
import urlResolverModule from 'pdfmake/js/URLResolver.js';
const PdfPrinter = pdfmakePrinter.default || pdfmakePrinter;
const URLResolver = urlResolverModule.default || urlResolverModule;

// Node.js ortamında harici TTF dosyası aramadan yerleşik PDF fontlarını (Helvetica vb.) kullanmak için tanım
const fonts = {
  Roboto: {
    normal: 'Helvetica',
    bold: 'Helvetica-Bold',
    italics: 'Helvetica-Oblique',
    bolditalics: 'Helvetica-BoldOblique'
  }
};

const printer = new PdfPrinter(fonts, null, new URLResolver());

/**
 * Risk Analiz JSON verisini Beyaz ve Mavi (Bootstrap) temalı şık bir PDF belgesine çevirir.
 */
export function createRiskPdf(reportData) {
  return new Promise(async (resolve, reject) => {
    try {
      const { projectName = 'Proje Risk Analizi', summary = '', risks = [], scenario = 'Risk Analizi' } = reportData;

      // Tablo başlık satırı
      const tableBody = [
        [
          { text: 'ID', style: 'tableHeader', alignment: 'center' },
          { text: 'Risk & Kategori', style: 'tableHeader' },
          { text: 'Açıklama', style: 'tableHeader' },
          { text: 'Olasılık', style: 'tableHeader', alignment: 'center' },
          { text: 'Etki', style: 'tableHeader', alignment: 'center' },
          { text: 'Skor', style: 'tableHeader', alignment: 'center' }
        ]
      ];

      // Risk satırlarını ekle
      risks.forEach((risk, idx) => {
        const fillColor = idx % 2 === 0 ? null : '#f8f9fa';
        const riskLevel = risk.riskLevel || (risk.score >= 13 ? 'Kritik' : risk.score >= 6 ? 'Orta' : 'Düşük');
        
        tableBody.push([
          { text: risk.id || `R0${idx+1}`, alignment: 'center', fillColor, margin: [0, 4] },
          { text: `${risk.name || '-'}\n[${risk.category || '-'}]`, bold: true, fillColor, margin: [0, 4] },
          { text: risk.description || '-', fillColor, margin: [0, 4] },
          { text: String(risk.likelihood || '-'), alignment: 'center', fillColor, margin: [0, 4] },
          { text: String(risk.impact || '-'), alignment: 'center', fillColor, margin: [0, 4] },
          { 
            text: `${risk.score || '-'}\n(${riskLevel})`, 
            alignment: 'center', 
            fillColor,
            bold: true,
            color: risk.score >= 13 ? '#dc3545' : risk.score >= 6 ? '#fd7e14' : '#198754',
            margin: [0, 4] 
          }
        ]);
      });

      // Çözüm önerileri listesi maddeleri
      const mitigationContent = [];
      risks.forEach((risk, i) => {
        mitigationContent.push({
          text: `${risk.id || `R0${i+1}`}: ${risk.name} (Skor: ${risk.score || '-'})`,
          style: 'mitigationTitle',
          margin: [0, 8, 0, 4]
        });

        if (Array.isArray(risk.mitigation) && risk.mitigation.length > 0) {
          mitigationContent.push({
            ul: risk.mitigation,
            margin: [10, 0, 0, 6],
            color: '#212529'
          });
        } else {
          mitigationContent.push({
            text: 'Belirtilen çözüm önerisi bulunmamaktadır.',
            italics: true,
            color: '#6c757d',
            margin: [10, 0, 0, 6]
          });
        }
      });

      const docDefinition = {
        pageSize: 'A4',
        pageMargins: [40, 60, 40, 60],
        header: {
          text: 'AI Destekli Risk Analizi ve Yönetimi Platformu',
          alignment: 'right',
          margin: [40, 20],
          color: '#adb5bd',
          fontSize: 9
        },
        footer: function(currentPage, pageCount) {
          return {
            text: `Sayfa ${currentPage} / ${pageCount} | Kurumsal Risk Analiz Raporu`,
            alignment: 'center',
            margin: [0, 20],
            color: '#6c757d',
            fontSize: 9
          };
        },
        content: [
          { text: 'KURUMSAL RİSK ANALİZİ RAPORU', style: 'docTitle' },
          { text: `${projectName.toUpperCase()} — ${scenario}`, style: 'docSubtitle' },
          { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 515, y2: 0, lineWidth: 2, lineColor: '#0d6efd' }] },
          { text: 'Yönetici Özeti (Executive Summary)', style: 'sectionHeader', margin: [0, 15, 0, 8] },
          { 
            text: summary || 'Bu rapor, projeye dair girilen risklerin ISO 31000 ve sektör standartlarına uygun olarak değerlendirildiği analizi içerir.', 
            style: 'bodyText',
            margin: [0, 0, 0, 15] 
          },
          { text: 'Risk Analiz Matrisi Tablosu', style: 'sectionHeader', margin: [0, 10, 0, 8] },
          {
            table: {
              headerRows: 1,
              widths: ['8%', '24%', '34%', '11%', '10%', '13%'],
              body: tableBody
            },
            layout: {
              hLineWidth: function () { return 0.5; },
              vLineWidth: function () { return 0.5; },
              hLineColor: function () { return '#dee2e6'; },
              vLineColor: function () { return '#dee2e6'; }
            },
            margin: [0, 0, 0, 20]
          },
          { text: 'Detaylı Çözüm ve Azaltma Planları (Mitigation Plans)', style: 'sectionHeader', margin: [0, 10, 0, 8] },
          ...mitigationContent
        ],
        styles: {
          docTitle: {
            fontSize: 22,
            bold: true,
            color: '#0d6efd', // Bootstrap Blue
            alignment: 'center',
            margin: [0, 0, 0, 5]
          },
          docSubtitle: {
            fontSize: 14,
            bold: true,
            color: '#495057',
            alignment: 'center',
            margin: [0, 0, 0, 10]
          },
          sectionHeader: {
            fontSize: 14,
            bold: true,
            color: '#0d6efd',
            margin: [0, 15, 0, 5]
          },
          tableHeader: {
            bold: true,
            fontSize: 10,
            color: '#ffffff',
            fillColor: '#0d6efd',
            margin: [0, 6]
          },
          bodyText: {
            fontSize: 10,
            color: '#212529',
            lineHeight: 1.4
          },
          mitigationTitle: {
            fontSize: 11,
            bold: true,
            color: '#0a58ca'
          }
        },
        defaultStyle: {
          font: 'Roboto',
          fontSize: 10
        }
      };

      const pdfDoc = await printer.createPdfKitDocument(docDefinition);
      const chunks = [];
      pdfDoc.on('data', chunk => chunks.push(chunk));
      pdfDoc.on('end', () => {
        const resultBuffer = Buffer.concat(chunks);
        resolve(resultBuffer);
      });
      pdfDoc.on('error', err => reject(err));
      pdfDoc.end();
    } catch (err) {
      reject(err);
    }
  });
}
