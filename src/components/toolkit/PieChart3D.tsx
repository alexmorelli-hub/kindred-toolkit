import React from 'react';

interface Slice {
  label: string;
  value: number;
  color: string;
}

interface Props {
  data: Slice[];
  title?: string;
}

const PieChart3D: React.FC<Props> = ({ data, title }) => {
  const total = data.reduce((sum, s) => sum + s.value, 0) || 1;
  let cumulative = 0;

  const slices = data.map((slice) => {
    const start = cumulative;
    const percent = slice.value / total;
    cumulative += percent;
    return { ...slice, start, percent };
  });

  return (
    <div style={{ textAlign: 'center', margin: '20px 0' }}>
      {title && <h3 style={{ margin: '0 0 16px', fontSize: '18px' }}>{title}</h3>}
      <div style={{ position: 'relative', width: '220px', height: '160px', margin: '0 auto' }}>
        {/* 3D base */}
        <div style={{
          position: 'absolute',
          width: '220px',
          height: '80px',
          borderRadius: '110px',
          background: 'linear-gradient(#1f2937, #111827)',
          bottom: 0,
          left: 0,
          transform: 'rotateX(60deg)',
          boxShadow: '0 10px 20px rgba(0,0,0,0.5)',
        }} />

        {/* Pie slices */}
        <svg width="220" height="220" viewBox="0 0 220 220" style={{ position: 'absolute', top: '-30px' }}>
          {slices.map((slice, i) => {
            const startAngle = slice.start * 360;
            const endAngle = (slice.start + slice.percent) * 360;
            const largeArc = slice.percent > 0.5 ? 1 : 0;

            const startX = 110 + 100 * Math.cos((Math.PI * (startAngle - 90)) / 180);
            const startY = 110 + 100 * Math.sin((Math.PI * (startAngle - 90)) / 180);
            const endX = 110 + 100 * Math.cos((Math.PI * (endAngle - 90)) / 180);
            const endY = 110 + 100 * Math.sin((Math.PI * (endAngle - 90)) / 180);

            const path = `M 110 110 L ${startX} ${startY} A 100 100 0 ${largeArc} 1 ${endX} ${endY} Z`;

            return <path key={i} d={path} fill={slice.color} stroke="#111827" strokeWidth="1" />;
          })}
        </svg>
      </div>

      {/* Labels */}
      <div style={{ marginTop: '12px', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '12px' }}>
        {data.map((slice) => (
          <div key={slice.label} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px' }}>
            <div style={{ width: 12, height: 12, borderRadius: 2, background: slice.color }} />
            <span>{slice.label} {Math.round((slice.value / total) * 100)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PieChart3D;
