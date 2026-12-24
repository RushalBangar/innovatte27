import React from 'react';

export default function AmbientBackground() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      {/* Soft airy light gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#eef6ff] via-[#f5f3ff] to-[#ecfeff]" />

      {/* Pastel frosted glass ambient blobs */}
      <div className="absolute -top-28 -left-24 w-[28rem] h-[28rem] rounded-full bg-sky-300/40 blur-[110px] animate-blob-slow" />
      <div
        className="absolute top-1/4 -right-24 w-[30rem] h-[30rem] rounded-full bg-indigo-300/35 blur-[120px] animate-blob-slow"
        style={{ animationDelay: '4s' }}
      />
      <div
        className="absolute -bottom-32 left-1/4 w-[26rem] h-[26rem] rounded-full bg-teal-300/35 blur-[110px] animate-blob-slow"
        style={{ animationDelay: '8s' }}
      />

      {/* Subtle light grid texture */}
      <div
        className="absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(148,163,184,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.12) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />
    </div>
  );
}
