'use client';

import { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { DetectedObject } from '@/lib/gemini';
import { cropObject, getMarkerColor } from '@/lib/canvas';

interface ObjectGridProps {
  objects: DetectedObject[];
  imageSrc: string;
  onObjectClick?: (id: number) => void;
  selectedId?: number | null;
}

export function ObjectGrid({ objects, imageSrc, onObjectClick, selectedId }: ObjectGridProps) {
  const [thumbnails, setThumbnails] = useState<Map<number, string>>(new Map());
  const imageRef = useRef<HTMLImageElement | null>(null);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      imageRef.current = img;
      generateThumbnails(img);
    };
    img.src = imageSrc;
  }, [imageSrc, objects]);

  const generateThumbnails = (img: HTMLImageElement) => {
    const newThumbnails = new Map<number, string>();

    objects.forEach((obj) => {
      const canvas = cropObject(img, obj.bbox);
      const dataUrl = canvas.toDataURL('image/png');
      newThumbnails.set(obj.id, dataUrl);
    });

    setThumbnails(newThumbnails);
  };

  const displayedObjects = showAll ? objects : objects.slice(0, 6);

  if (objects.length === 0) return null;

  return (
    <motion.div
      className="bg-background-surface border border-border rounded-lg p-4"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.2 }}
    >
      <h3 className="text-sm font-semibold text-text-primary mb-4">
        Detected Objects ({objects.length})
      </h3>

      <div className="grid grid-cols-6 gap-2 mb-4">
        {displayedObjects.map((obj, index) => {
          const thumbnail = thumbnails.get(obj.id);
          const color = getMarkerColor(index);

          return (
            <motion.button
              key={obj.id}
              className={`
                relative aspect-square rounded-sm overflow-hidden
                border-2 transition-all duration-150
                ${
                  selectedId === obj.id
                    ? 'border-primary shadow-focus-marker scale-105'
                    : 'border-transparent hover:border-primary hover:scale-105'
                }
              `}
              onClick={() => onObjectClick?.(obj.id)}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: selectedId === obj.id ? 1.05 : 1 }}
              transition={{ duration: 0.2, delay: index * 0.05 }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              {thumbnail && (
                <img
                  src={thumbnail}
                  alt={`Object ${obj.id}`}
                  className="w-full h-full object-cover"
                />
              )}

              {/* ID Badge */}
              <div
                className="absolute top-1 left-1 min-w-[18px] h-[18px] rounded flex items-center justify-center
                  text-[10px] font-bold px-1"
                style={{ backgroundColor: color, color: '#0A0A0B' }}
              >
                {obj.id}
              </div>

              {/* Confidence Badge */}
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent
                px-1 py-0.5 text-[10px] text-text-muted">
                {obj.confidence}%
              </div>
            </motion.button>
          );
        })}
      </div>

      {objects.length > 6 && (
        <button
          onClick={() => setShowAll(!showAll)}
          className="w-full px-3 py-2 bg-background-surface-hover border border-border
            rounded-md text-sm font-medium text-text-secondary
            hover:bg-[#2A2A2E] hover:text-text-primary hover:border-border-focus
            transition-all duration-150"
        >
          {showAll ? 'Show Less ↑' : `Show All ${objects.length} →`}
        </button>
      )}
    </motion.div>
  );
}
