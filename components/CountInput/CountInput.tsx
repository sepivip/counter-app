'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface CountInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
}

const PLACEHOLDER_EXAMPLES = [
  'cars',
  'people',
  'apples',
  'screws',
  'cells',
  'birds',
  'coins',
  'bottles',
];

export function CountInput({ value, onChange, onSubmit, disabled }: CountInputProps) {
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    if (isFocused) return;

    const interval = setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % PLACEHOLDER_EXAMPLES.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [isFocused]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !disabled && value.trim()) {
      onSubmit();
    }
  };

  return (
    <div className="relative">
      <div className="relative">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          disabled={disabled}
          className="w-full bg-background-surface border border-border rounded-md
            px-5 py-4 text-base text-text-primary
            focus:border-primary focus:shadow-focus-primary focus:outline-none
            transition-all duration-150
            disabled:opacity-50 disabled:cursor-not-allowed"
          placeholder="" // We'll handle placeholder manually
        />

        {!value && (
          <div className="absolute left-5 top-1/2 -translate-y-1/2 pointer-events-none">
            <AnimatePresence mode="wait">
              <motion.span
                key={placeholderIndex}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="text-text-muted"
              >
                e.g., &quot;{PLACEHOLDER_EXAMPLES[placeholderIndex]}&quot;
              </motion.span>
            </AnimatePresence>
          </div>
        )}
      </div>

      <motion.button
        onClick={onSubmit}
        disabled={disabled || !value.trim()}
        className="absolute right-2 top-1/2 -translate-y-1/2
          px-6 py-2 bg-gradient-to-br from-primary to-[#4F46E5] rounded-md
          text-white font-semibold text-sm
          hover:shadow-glow-primary-strong hover:-translate-y-[calc(50%+1px)]
          active:translate-y-1/2
          disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none
          disabled:hover:translate-y-[-50%]
          transition-all duration-150"
        whileHover={!disabled && value.trim() ? { scale: 1.02 } : {}}
        whileTap={!disabled && value.trim() ? { scale: 0.98 } : {}}
      >
        Count →
      </motion.button>
    </div>
  );
}
