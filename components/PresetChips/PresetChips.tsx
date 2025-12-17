'use client';

import { motion } from 'framer-motion';

interface PresetChipsProps {
  onSelect: (preset: string) => void;
  selected?: string;
  disabled?: boolean;
}

const PRESETS = [
  { label: 'People', value: 'people', icon: '👤' },
  { label: 'Cars', value: 'cars', icon: '🚗' },
  { label: 'Items', value: 'items', icon: '📦' },
  { label: 'Animals', value: 'animals', icon: '🐾' },
  { label: 'Food', value: 'food', icon: '🍎' },
];

export function PresetChips({ onSelect, selected, disabled }: PresetChipsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      <span className="text-sm text-text-muted self-center mr-2">Quick:</span>
      {PRESETS.map((preset, index) => (
        <motion.button
          key={preset.value}
          onClick={() => onSelect(preset.value)}
          disabled={disabled}
          className={`
            px-4 py-2 rounded-full text-sm font-medium
            border transition-all duration-150
            ${
              selected === preset.value
                ? 'bg-primary/15 border-primary text-primary-hover'
                : 'bg-background-surface-hover border-border text-text-secondary hover:bg-[#2A2A2E] hover:text-text-primary hover:border-border-focus'
            }
            ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          `}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, delay: index * 0.05 }}
          whileHover={!disabled ? { scale: 1.05 } : {}}
          whileTap={!disabled ? { scale: 0.95 } : {}}
        >
          <span className="mr-1.5">{preset.icon}</span>
          {preset.label}
        </motion.button>
      ))}
    </div>
  );
}
