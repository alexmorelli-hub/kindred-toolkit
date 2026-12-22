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
    <div style={{ textAlign: 'center', margin: '24px 0' }}>
      {title && <h3 style={{ margin: '0 0 20px', fontSize: '18px' }}>{title}</h3>}

      <div style={{ position: 'relative', width: '200px', height: '200px', margin: '0 auto' }}>
        <svg width="200" height="200" viewBox="0 0 200 200">
          {slices.map((slice, i) => {
            const startAngle = slice.start * 360 - 90;
            const endAngle = (slice.start + slice.percent) * 360 - 90;
            const largeArc = slice.percent > 0.5 ? 1 : 0;

            const startX = 100 + 90 * Math.cos((Math.PI * startAngle) / 180);
            const startY = 100 + 90 * Math.sin((Math.PI * startAngle) / 180);
            const endX = 100 + 90 * Math.cos((Math.PI * endAngle) / 180);
            const endY = 100 + 90 * Math.sin((Math.PI * endAngle) / 180);

            const path = `M 100 100 L ${startX} ${startY} A 90 90 0 ${largeArc} 1 ${endX} ${endY} Z`;

            return (
              <path
                key={i}
                d={path}
                fill={slice.color}
                stroke="#0f172a"
                strokeWidth="2"
              />
            );
          })}
        </svg>
      </div>

      <div style={{ marginTop: '16px', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '16px' }}>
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
