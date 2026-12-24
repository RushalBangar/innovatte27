import React from 'react';

export default function AmbientBackground() {
  return (
    <div
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none"
      style={{ transform: 'translateZ(0)' }}
    >
      {/* Pre-composited radial gradients: identical frosted-glass backdrop, zero blur repaint cost */}
      <div
        className="absolute inset-0"
        style={{
          backgroundColor: '#eef6ff',
          backgroundImage: `
            radial-gradient(circle at 12% 10%, rgba(125, 211, 252, 0.48) 0%, transparent 45%),
            radial-gradient(circle at 88% 22%, rgba(165, 180, 252, 0.42) 0%, transparent 48%),
            radial-gradient(circle at 30% 88%, rgba(94, 234, 212, 0.38) 0%, transparent 46%),
            linear-gradient(135deg, #eef6ff 0%, #f5f3ff 50%, #ecfeff 100%)
          `,
        }}
      />

      {/* Subtle light grid texture */}
      <div
        className="absolute inset-0 opacity-[0.28]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(148,163,184,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.12) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />
    </div>
  );
}
