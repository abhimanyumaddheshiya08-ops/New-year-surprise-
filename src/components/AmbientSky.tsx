import React, { useMemo } from 'react';

interface AmbientSkyProps {
  theme?: 'dark' | 'light';
  accent?: string;
}

/** Adaptive GPU-composited luxury bokeh + drifting gold starlight layer across every realm. */
export const AmbientSky: React.FC<AmbientSkyProps> = ({
  theme = 'dark',
  accent = '#f2c46d',
}) => {
  const isDark = theme === 'dark';

  const specks = useMemo(
    () =>
      Array.from({ length: 22 }).map((_, i) => ({
        id: i,
        left: `${(i * 17 + 7) % 94}%`,
        top: `${(i * 23 + 9) % 88}%`,
        size: i % 4 === 0 ? 5 : i % 3 === 0 ? 3.5 : 2.5,
        delay: `${(i * 0.45) % 6}s`,
        duration: `${4.6 + (i % 5) * 1.15}s`,
        isAccent: i % 3 === 0,
      })),
    []
  );

  const bokehs = useMemo(
    () => [
      { left: '8%', top: '16%', size: 220, delay: '0s', accent: true },
      { left: '78%', top: '22%', size: 260, delay: '-4s', accent: false },
      { left: '24%', top: '76%', size: 240, delay: '-8s', accent: false },
      { left: '72%', top: '74%', size: 210, delay: '-2s', accent: true },
    ],
    []
  );

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-[1]"
      aria-hidden="true"
    >
      {/* Soft breathing aurora bokeh orbs */}
      {bokehs.map((b, i) => (
        <span
          key={i}
          className="absolute rounded-full blur-3xl animate-orb-drift"
          style={{
            left: b.left,
            top: b.top,
            width: `${b.size}px`,
            height: `${b.size}px`,
            animationDelay: b.delay,
            background: b.accent
              ? `radial-gradient(circle, ${accent}${isDark ? '26' : '22'} 0%, transparent 70%)`
              : isDark
              ? 'radial-gradient(circle, rgba(255,228,158,0.16) 0%, transparent 70%)'
              : 'radial-gradient(circle, rgba(255,214,140,0.22) 0%, transparent 70%)',
          }}
        />
      ))}

      {/* Delicate twinkling champagne-gold & realm-accent stardust */}
      {specks.map((s) => (
        <span
          key={s.id}
          className="absolute rounded-full animate-gold-sparkle"
          style={{
            left: s.left,
            top: s.top,
            width: `${s.size}px`,
            height: `${s.size}px`,
            animationDelay: s.delay,
            animationDuration: s.duration,
            backgroundColor: s.isAccent
              ? accent
              : isDark
              ? '#fff1c9'
              : '#d9a441',
            boxShadow: isDark
              ? `0 0 ${s.size * 3}px ${s.isAccent ? accent : '#ffe6a8'}`
              : `0 0 ${s.size * 2.5}px ${s.isAccent ? `${accent}aa` : 'rgba(217,164,65,0.65)'}`,
            opacity: isDark ? 0.65 : 0.42,
          }}
        />
      ))}
    </div>
  );
};
