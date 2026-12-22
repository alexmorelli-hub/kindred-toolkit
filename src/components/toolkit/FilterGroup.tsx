import React from 'react';

interface Option {
  id: string;
  label: string;
  description?: string;
}

interface FilterGroupProps {
  title: string;
  subtitle?: string;
  options: Option[];
  selected: string;
  onSelect: (id: string) => void;
  columns?: number;
}

export default function FilterGroup({
  title,
  subtitle,
  options,
  selected,
  onSelect,
  columns = 2,
}: FilterGroupProps) {
  return (
    <div className="space-y-3">
      <div>
        <h3 className="font-medium text-white">{title}</h3>
        {subtitle && (
          <p className="text-sm text-white/50">{subtitle}</p>
        )}
      </div>

      <div
        className="grid gap-2"
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      >
        {options.map((option) => {
          const isSelected = selected === option.id;
          return (
            <button
              key={option.id}
              onClick={() => onSelect(option.id)}
              className={`rounded-xl border px-3 py-3 text-left text-sm transition-all ${
                isSelected
                  ? 'border-violet-500 bg-violet-500/20 text-white'
                  : 'border-white/10 bg-white/5 text-white/70 hover:border-white/20 hover:bg-white/10'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-medium">{option.label}</span>
                {isSelected && (
                  <span className="text-violet-300">✓</span>
                )}
              </div>
              {option.description && (
                <p className="mt-1 text-xs text-white/40">{option.description}</p>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
