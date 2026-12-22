import React, { useState } from 'react';

interface SecondaryPromoControlProps {
  value: string;
  onChange: (value: string) => void;
  suggestions?: string[];
  maxLength?: number;
}

const defaultSuggestions = [
  '2-for-1 Cocktails',
  'Quiz Night',
  'Happy Hour',
];

export default function SecondaryPromoControl({
  value,
  onChange,
  suggestions = defaultSuggestions,
  maxLength = 60,
}: SecondaryPromoControlProps) {
  const [showCustom, setShowCustom] = useState(false);

  const handleChipClick = (text: string) => {
    onChange(text);
    setShowCustom(false);
  };

  const handleCustomToggle = () => {
    setShowCustom(true);
    if (!value) onChange('');
  };

  return (
    <div className="space-y-3 rounded-2xl border border-white/10 bg-white/5 p-4">
      <div className="flex items-center justify-between">
        <h3 className="font-medium text-white">Add secondary promo (optional)</h3>
        {value && (
          <button
            onClick={() => onChange('')}
            className="text-xs text-white/40 hover:text-white/70"
          >
            Clear
          </button>
        )}
      </div>

      <p className="text-sm text-white/50">
        Add a second offer or note to highlight alongside the main promo.
      </p>

      {/* Quick chips */}
      <div className="flex flex-wrap gap-2">
        {suggestions.map((suggestion) => (
          <button
            key={suggestion}
            onClick={() => handleChipClick(suggestion)}
            className={`rounded-full border px-3 py-1.5 text-sm transition-all ${
              value === suggestion
                ? 'border-violet-500 bg-violet-500/30 text-white'
                : 'border-white/10 bg-white/5 text-white/70 hover:border-white/20'
            }`}
          >
            {suggestion}
          </button>
        ))}
        <button
          onClick={handleCustomToggle}
          className={`rounded-full border px-3 py-1.5 text-sm ${
            showCustom
              ? 'border-violet-500 bg-violet-500/20 text-white'
              : 'border-white/10 bg-white/5 text-white/70 hover:border-white/20'
          }`}
        >
          + Custom
        </button>
      </div>

      {/* Free-text field */}
      {(showCustom || (value && !suggestions.includes(value))) && (
        <div className="relative">
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value.slice(0, maxLength))}
            placeholder="Add custom promo text"
            rows={2}
            className="w-full resize-none rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white placeholder:text-white/30 focus:border-violet-500 focus:outline-none"
          />
          <span className="absolute bottom-2 right-3 text-xs text-white/30">
            {value.length} / {maxLength}
          </span>
        </div>
      )}
    </div>
  );
}
