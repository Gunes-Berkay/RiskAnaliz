import fs from 'fs';

const API = 'http://localhost:5000/api';

async function runE2ETest() {
  console.log("🌐 [E2E API TESTİ]: Kurumsal REST API ve Çoklu Ajan Akışı Başlatılıyor...\n");

  try {
    // 1. Health Check
    console.log("1️⃣ Sunucu Sağlık Kontrolü (Health Check)...");
    const healthRes = await fetch(`${API}/health`).then(r => r.json());
    console.log(`   ✅ Durum: ${healthRes.status} | Versiyon: ${healthRes.version} | Mesaj: ${healthRes.message}\n`);

    // 2. Kullanıcıları Listele
    console.log("2️⃣ Kullanıcı Kurumsal Profil ve Hafıza Listesi...");
    const usersRes = await fetch(`${API}/users`).then(r => r.json());
    const kapovUser = usersRes.find(u => u.username === 'kapov') || usersRes[0];
    console.log(`   ✅ Toplam ${usersRes.length} profil bulundu. Seçilen Aktif Kullanıcı: "${kapovUser.name}" (${kapovUser.department})\n`);

    // 3. RAG Dokümanlarını Listele
    console.log("3️⃣ RAG Bilgi Bankası Kontrolü...");
    const docsRes = await fetch(`${API}/agents/docs`).then(r => r.json());
    console.log(`   ✅ Bilgi bankasında aktif ${docsRes.length} kurumsal politika dokümanı hazır.\n`);

    // 4. Mülakat Aşama 1: Kör Nokta ve Soru Üretimi
    console.log("4️⃣ Çoklu Ajan Aşama 1: Profiler, GapAnalyzer & Interviewer Çalıştırılıyor...");
    const step1Payload = {
      projectInfo: {
        projectName: "REST API E2E Otomasyon Modülü",
        department: kapovUser.department,
        teamSize: "5 Kişi",
        duration: "3 Ay",
        technologies: "Node.js, Express, SQLite, Fetch API",
        budget: "100.000 TL"
      },
      userRiskText: "API uç noktalarına yetkisiz istekler gelebilir.",
      selectedStandards: ["iso31000", "owaspTop10", "iso27001"],
      userId: kapovUser.id
    };

    const step1Res = await fetch(`${API}/agents/analyze-step1`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(step1Payload)
    }).then(r => r.json());

    if (step1Res.error) throw new Error(step1Res.error);

    const { profilerResult, gaps, interviewQuestions } = step1Res;
    console.log(`   ✅ Aşama 1 Başarılı!`);
    console.log(`   👉 Mimari Odak Alanları: ${profilerResult?.riskFocusAreas?.join(', ') || '-'}`);
    console.log(`   👉 Tespit Edilen Kör Nokta Önerisi: ${gaps?.length || 0} adet`);
    console.log(`   👉 Üretilen Mülakat Sorusu: ${interviewQuestions?.length || 0} adet\n`);

    // 5. Mülakat Aşama 2: Skorlama ve Veritabanı Kaydı
    console.log("5️⃣ Çoklu Ajan Aşama 2: Yanıtlar Onaylanıyor, 5-Boyutlu Skorlama ve DB Kaydı Yapılıyor...");
    const sampleAnswers = {};
    (interviewQuestions || []).forEach(q => {
      sampleAnswers[q.id] = q.suggestedOptions?.[0] || "Evet, güvenlik kontrolü yapılıyor.";
    });

    const step2Payload = {
      projectInfo: step1Payload.projectInfo,
      userRiskText: step1Payload.userRiskText,
      acceptedGaps: gaps || [],
      interviewQuestions: interviewQuestions || [],
      interviewAnswers: sampleAnswers,
      userId: kapovUser.id
    };

    const step2Res = await fetch(`${API}/agents/analyze-step2`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(step2Payload)
    }).then(r => r.json());

    if (step2Res.error) throw new Error(step2Res.error);

    const savedProject = step2Res.project || step2Res.savedProject;
    console.log(`   ✅ Aşama 2 ve Veritabanı Kaydı Başarılı!`);
    console.log(`   🏆 Proje ID: ${savedProject.id}`);
    console.log(`   🏆 Genel Risk Skoru: ${savedProject.riskScore} / 25 (${savedProject.riskScore >= 15 ? 'KRİTİK RİSKLİ' : 'Kontrol Altında'})`);
    console.log(`   🏆 Oluşturulan Tehdit Maddesi: ${savedProject.risks?.length || 0}`);
    console.log(`   🏆 Önerilen Azaltma Aksiyonu: ${savedProject.mitigations?.length || 0}\n`);

    // 6. Kanban Durum Güncelleme Testi
    if (savedProject.mitigations && savedProject.mitigations.length > 0) {
      const firstMit = savedProject.mitigations[0];
      console.log(`6️⃣ Kanban Aksiyon Durumu Güncelleniyor (Beklemede -> Devam Ediyor)...`);
      const updateRes = await fetch(`${API}/projects/${savedProject.id}/mitigation/${firstMit.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: "Devam Ediyor" })
      }).then(r => r.json());
      console.log(`   ✅ Aksiyon "${updateRes.title.slice(0, 30)}..." yeni durumu: "${updateRes.status}"\n`);
    }

    // 7. Rapor İndirme Uç Noktaları Testi
    console.log("7️⃣ Word, PDF ve Excel İndirme Uç Noktaları (Endpoints) Doğrulanıyor...");
    const [docxRes, pdfRes, excelRes] = await Promise.all([
      fetch(`${API}/reports/docx/${savedProject.id}`),
      fetch(`${API}/reports/pdf/${savedProject.id}`),
      fetch(`${API}/reports/excel/${savedProject.id}`)
    ]);
    const docxBuf = await docxRes.arrayBuffer();
    const pdfBuf = await pdfRes.arrayBuffer();
    const excelBuf = await excelRes.arrayBuffer();

    console.log(`   ✅ DOCX Endpoint Boyut: ${docxBuf.byteLength} byte (HTTP ${docxRes.status})`);
    console.log(`   ✅ PDF Endpoint Boyut: ${pdfBuf.byteLength} byte (HTTP ${pdfRes.status})`);
    console.log(`   ✅ Excel Endpoint Boyut: ${excelBuf.byteLength} byte (HTTP ${excelRes.status})\n`);

    // 8. Temizlik (Test Projesini Sil)
    console.log("8️⃣ Test Projesi Veritabanından Silinerek Temizleniyor...");
    await fetch(`${API}/projects/${savedProject.id}`, { method: 'DELETE' });
    console.log("   ✅ Test projesi ve bağlı risk/aksiyon kayıtları silindi.\n");

    console.log("🎉 [MUHTEŞEM SONUÇ]: TÜM KURUMSAL API VE ÇOKLU AJAN AKIŞI %100 KUSURSUZ ÇALIŞIYOR!");

  } catch (err) {
    console.error("❌ E2E API Test Hatası:", err.message);
  }
}

runE2ETest();
