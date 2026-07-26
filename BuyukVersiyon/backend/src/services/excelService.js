import ExcelJS from 'exceljs';

/**
 * Kurumsal projeler için çok sekmeli (Multi-sheet), biçimlendirilmiş ve renkli Excel (XLSX) çalışma kitabı üretir.
 */
export async function generateEnterpriseExcel(project) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Antigravity RiskAI';
  workbook.created = new Date();

  // STİLLER
  const headerFill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF0D6EFD' } // Bootstrap Mavi
  };
  const headerFont = { name: 'Arial', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
  const borderStyle = {
    top: { style: 'thin', color: { argb: 'FFCCCCCC' } },
    left: { style: 'thin', color: { argb: 'FFCCCCCC' } },
    bottom: { style: 'thin', color: { argb: 'FFCCCCCC' } },
    right: { style: 'thin', color: { argb: 'FFCCCCCC' } }
  };

  // --- SAYFA 1: PROJE VE KÜNYE ÖZETİ ---
  const summarySheet = workbook.addWorksheet('Proje Özeti', { views: [{ showGridLines: true }] });
  summarySheet.columns = [
    { header: 'Parametre', key: 'param', width: 25 },
    { header: 'Değer', key: 'val', width: 60 }
  ];

  summarySheet.getRow(1).eachCell(cell => {
    cell.fill = headerFill;
    cell.font = headerFont;
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
  });

  const summaryData = [
    ['Proje Adı', project.projectName || '-'],
    ['Departman / Analist', `${project.department || '-'} (${project.user?.name || 'Analist'})`],
    ['Teknolojiler', project.technologies || '-'],
    ['Takım / Süre / Bütçe', `${project.teamSize || '-'} | ${project.duration || '-'} | ${project.budget || '-'}`],
    ['Genel Risk Skoru', `${project.riskScore || 0} / 25 (${project.riskScore >= 15 ? 'Kritik Risk' : 'Kontrol Altında'})`],
    ['Oluşturulma Tarihi', new Date(project.createdAt || Date.now()).toLocaleDateString("tr-TR")]
  ];

  summaryData.forEach((row, idx) => {
    const r = summarySheet.addRow(row);
    r.eachCell((cell, colIdx) => {
      cell.border = borderStyle;
      if (colIdx === 1) cell.font = { bold: true };
    });
  });

  // --- SAYFA 2: RİSK KÜTÜĞÜ ---
  const riskSheet = workbook.addWorksheet('Risk Kütüğü (Register)', { views: [{ showGridLines: true }] });
  riskSheet.columns = [
    { header: 'Kod', key: 'code', width: 12 },
    { header: 'Risk Adı', key: 'name', width: 35 },
    { header: 'Kategori', key: 'category', width: 25 },
    { header: 'Olasılık (1-5)', key: 'lik', width: 15 },
    { header: 'Finansal Etki', key: 'fin', width: 15 },
    { header: 'Operasyonel Etki', key: 'ops', width: 15 },
    { header: 'İtibar Etkisi', key: 'rep', width: 15 },
    { header: 'Algılanma', key: 'det', width: 15 },
    { header: 'Ham Skor', key: 'score', width: 15 },
    { header: 'Kalıntı Skor', key: 'res', width: 15 },
    { header: 'Risk Seviyesi', key: 'level', width: 18 }
  ];

  riskSheet.getRow(1).eachCell(cell => {
    cell.fill = headerFill;
    cell.font = headerFont;
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
  });

  (project.risks || []).forEach(r => {
    const row = riskSheet.addRow([
      r.code || '-',
      r.name || '-',
      r.category || '-',
      r.likelihood || 1,
      r.financialImpact || 1,
      r.operationalImpact || 1,
      r.reputationalImpact || 1,
      r.detectability || 1,
      r.score || 1,
      r.residualScore || 1,
      r.riskLevel || 'Düşük'
    ]);

    row.eachCell((cell, colIdx) => {
      cell.border = borderStyle;
      if (colIdx >= 4 && colIdx <= 10) cell.alignment = { horizontal: 'center' };
      if (colIdx === 11) {
        cell.alignment = { horizontal: 'center' };
        cell.font = { bold: true };
        if (r.riskLevel === 'Kritik') cell.font.color = { argb: 'FFDC3545' };
        else if (r.riskLevel === 'Yüksek') cell.font.color = { argb: 'FFFD7E14' };
        else cell.font.color = { argb: 'FF198754' };
      }
    });
  });

  // --- SAYFA 3: AZALTMA AKSİYONLARI ---
  const mitSheet = workbook.addWorksheet('Azaltma Aksiyonları', { views: [{ showGridLines: true }] });
  mitSheet.columns = [
    { header: 'Çözüm Aksiyon Maddesi', key: 'title', width: 50 },
    { header: 'Sorumlu Kişi / Rol', key: 'resp', width: 25 },
    { header: 'Hedef Tarih', key: 'date', width: 18 },
    { header: 'Durum', key: 'status', width: 15 },
    { header: 'Beklenen Düşüş', key: 'red', width: 18 }
  ];

  mitSheet.getRow(1).eachCell(cell => {
    cell.fill = headerFill;
    cell.font = headerFont;
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
  });

  (project.mitigations || []).forEach(m => {
    const row = mitSheet.addRow([
      m.title || '-',
      m.responsiblePerson || '-',
      m.targetDate || '-',
      m.status || 'Beklemede',
      `-${m.expectedRiskReduction || 0} Puan`
    ]);

    row.eachCell((cell, colIdx) => {
      cell.border = borderStyle;
      if (colIdx >= 3) cell.alignment = { horizontal: 'center' };
      if (colIdx === 5) cell.font = { bold: true, color: { argb: 'FF198754' } };
    });
  });

  // Buffer döndür
  return await workbook.xlsx.writeBuffer();
}
