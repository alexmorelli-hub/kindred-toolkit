import React from 'react';

interface GeneratorShellProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  onBack?: () => void;
}

export default function GeneratorShell({
  title,
  subtitle,
  children,
  onBack,
}: GeneratorShellProps) {
  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      {/* Header */}
      <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-white/10 bg-[#0a0a0f]/80 px-4 py-3 backdrop-blur">
        {onBack && (
          <button
            onClick={onBack}
            className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/10"
            aria-label="Back"
          >
            ←
          </button>
        )}
        <div>
          <h1 className="text-lg font-semibold">{title}</h1>
          {subtitle && (
            <p className="text-sm text-white/60">{subtitle}</p>
          )}
        </div>
      </header>

      {/* Content */}
      <main className="mx-auto max-w-lg space-y-6 px-4 py-6">
        {children}
      </main>
    </div>
  );
}
