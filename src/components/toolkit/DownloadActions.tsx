import React from 'react';

interface DownloadActionsProps {
  onDownloadImage?: () => void;
  onDownloadCaption?: () => void;
  onDownloadAll?: () => void;
  onEditInDesigner?: () => void;
  formats?: string[];
}

export default function DownloadActions({
  onDownloadImage,
  onDownloadCaption,
  onDownloadAll,
  onEditInDesigner,
  formats = ['PNG', 'JPG'],
}: DownloadActionsProps) {
  return (
    <div className="space-y-3">
      <div className="flex gap-3">
        <button
          onClick={onDownloadImage}
          className="flex-1 rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 py-3 text-sm font-medium text-white hover:opacity-90"
        >
          Download Image
        </button>
        <button
          onClick={onDownloadCaption}
          className="flex-1 rounded-xl border border-white/20 py-3 text-sm font-medium hover:bg-white/5"
        >
          Download Caption
        </button>
      </div>

      {onDownloadAll && (
        <button
          onClick={onDownloadAll}
          className="w-full rounded-xl border border-pink-500/50 py-3 text-sm font-medium text-pink-300 hover:bg-pink-500/10"
        >
          Download All (ZIP)
        </button>
      )}

      {onEditInDesigner && (
        <button
          onClick={onEditInDesigner}
          className="w-full rounded-xl border border-white/10 py-3 text-sm text-white/70 hover:bg-white/5"
        >
          Edit in Designer
        </button>
      )}

      {formats.length > 0 && (
        <p className="text-center text-xs text-white/40">
          Available formats: {formats.join(' · ')}
        </p>
      )}
    </div>
  );
}
