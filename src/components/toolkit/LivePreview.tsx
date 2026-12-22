import React from 'react';

interface LivePreviewProps {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  onChangeTemplate?: () => void;
}

export default function LivePreview({
  title = 'Live Preview',
  subtitle,
  children,
  onChangeTemplate,
}: LivePreviewProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-medium text-white">{title}</h3>
          {subtitle && (
            <p className="text-sm text-white/50">{subtitle}</p>
          )}
        </div>
        {onChangeTemplate && (
          <button
            onClick={onChangeTemplate}
            className="text-sm text-violet-300 hover:text-violet-200"
          >
            Change Template
          </button>
        )}
      </div>

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-black/40">
        {children}
      </div>
    </div>
  );
}
