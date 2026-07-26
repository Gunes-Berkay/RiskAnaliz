import React from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, ZAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceArea, Cell } from 'recharts';

export default function RiskMatrixChart({ risks = [] }) {
  // Veriyi recharts için hazırla
  const chartData = risks.map((r, i) => ({
    id: r.id || `R0${i+1}`,
    name: r.name || 'Risk',
    category: r.category || 'Genel',
    x: Number(r.likelihood) || 1, // Olasılık (1-5)
    y: Number(r.impact) || 1,     // Etki (1-5)
    z: Number(r.score) || (Number(r.likelihood) * Number(r.impact)) || 1,
    mitigationCount: Array.isArray(r.mitigation) ? r.mitigation.length : 0
  }));

  // Nokta renk belirleme fonksiyonu
  const getDotColor = (score) => {
    if (score >= 13) return '#dc3545'; // Kritik Kırmızı
    if (score >= 6) return '#fd7e14';  // Orta Turuncu
    return '#198754';                  // Düşük Yeşil
  };

  // Custom Tooltip
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div style={{ backgroundColor: '#ffffff', border: '1px solid #dee2e6', borderRadius: '8px', padding: '12px 16px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)', maxWidth: '280px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
            <strong style={{ color: '#0d6efd', fontSize: '1rem' }}>{data.id}</strong>
            <span className="badge" style={{ backgroundColor: getDotColor(data.z), color: '#fff', fontSize: '0.75rem' }}>
              Skor: {data.z}
            </span>
          </div>
          <p style={{ fontWeight: 700, fontSize: '0.9rem', color: '#212529', margin: '0 0 6px', lineHeight: 1.3 }}>
            {data.name}
          </p>
          <p style={{ fontSize: '0.8rem', color: '#6c757d', margin: '0 0 4px' }}>
            <strong>Kategori:</strong> {data.category}
          </p>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#495057', marginTop: '6px', paddingTop: '6px', borderTop: '1px solid #f8f9fa' }}>
            <span>Olasılık (X): <strong>{data.x}/5</strong></span>
            <span>Etki (Y): <strong>{data.y}/5</strong></span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div style={{ width: '100%', height: 420, backgroundColor: '#ffffff', padding: '1.5rem', borderRadius: '12px', border: '1px solid #dee2e6', boxShadow: '0 2px 6px rgba(0,0,0,0.05)' }}>
      <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#212529', marginBottom: '0.25rem', textAlign: 'center' }}>
        📊 Olasılık ve Etki Dağılım Matrisi (5x5 Scatter Grid)
      </h3>
      <p style={{ fontSize: '0.85rem', color: '#6c757d', textAlign: 'center', marginBottom: '1.5rem' }}>
        X Ekseni: Olasılık (Likelihood 1-5) | Y Ekseni: Etki (Impact 1-5) | Noktaların rengi risk derecesini gösterir.
      </p>

      <ResponsiveContainer width="100%" height="82%">
        <ScatterChart margin={{ top: 20, right: 30, bottom: 20, left: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e9ecef" />
          
          {/* Arka Plan Alanları (Matris Zone Renklendirme) */}
          <ReferenceArea x1={0.5} x2={2.5} y1={0.5} y2={2.5} fill="#d1e7dd" fillOpacity={0.3} /> {/* Düşük Bölge */}
          <ReferenceArea x1={2.5} x2={5.5} y1={2.5} y2={5.5} fill="#f8d7da" fillOpacity={0.35} /> {/* Yüksek Bölge */}

          <XAxis 
            type="number" 
            dataKey="x" 
            name="Olasılık" 
            domain={[0.5, 5.5]} 
            ticks={[1, 2, 3, 4, 5]} 
            label={{ value: 'Olasılık (Likelihood)', position: 'insideBottom', offset: -10, fill: '#495057', fontSize: 13, fontWeight: 600 }}
            stroke="#6c757d"
          />
          <YAxis 
            type="number" 
            dataKey="y" 
            name="Etki" 
            domain={[0.5, 5.5]} 
            ticks={[1, 2, 3, 4, 5]} 
            label={{ value: 'Etki (Impact)', angle: -90, position: 'insideLeft', offset: 10, fill: '#495057', fontSize: 13, fontWeight: 600 }}
            stroke="#6c757d"
          />
          <ZAxis type="number" dataKey="z" range={[150, 450]} name="Skor" />
          <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '3 3' }} />
          
          <Scatter name="Riskler" data={chartData}>
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={getDotColor(entry.z)} stroke="#ffffff" strokeWidth={2} />
            ))}
          </Scatter>
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}
