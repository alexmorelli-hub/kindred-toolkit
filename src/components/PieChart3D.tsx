import React from 'react';

type Props = {
  data: { name: string; revenue: number; color: string }[];
};

const PieChart3D: React.FC<Props> = ({ data }) => {
  const total = data.reduce((sum, d) => sum + d.revenue, 0);
  const size = 180;
  const center = size / 2;
  const radius = 70;

  let currentAngle = -Math.PI / 2;

  const slices = data.map((d) => {
    const angle = (d.revenue / total) * 2 * Math.PI;
    const start = currentAngle;
    const end = currentAngle + angle;
    currentAngle = end;

    const x1 = center + radius * Math.cos(start);
    const y1 = center + radius * Math.sin(start);
    const x2 = center + radius * Math.cos(end);
    const y2 = center + radius * Math.sin(end);
    const large = angle > Math.PI ? 1 : 0;

    return {
      ...d,
      path: `M ${center} ${center} L ${x1} ${y1} A ${radius} ${radius} 0 ${large} 1 ${x2} ${y2} Z`,
      percent: Math.round((d.revenue / total) * 100),
    };
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {slices.map((s) => (
          <path key={s.name} d={s.path} fill={s.color} />
        ))}
      </svg>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '12px', fontSize: '13px' }}>
        {slices.map((s) => (
          <div key={s.name} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <div style={{ width: 10, height: 10, borderRadius: 2, background: s.color }} />
            <span>{s.name} {s.percent}%</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PieChart3D;
