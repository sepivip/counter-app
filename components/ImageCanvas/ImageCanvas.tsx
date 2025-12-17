'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { DetectedObject } from '@/lib/gemini';
import { drawAnnotations, highlightObject, downloadCanvas } from '@/lib/canvas';

interface ImageCanvasProps {
  imageSrc: string;
  objects?: DetectedObject[];
  highlightedId?: number | null;
  showMarkers?: boolean;
}

export function ImageCanvas({
  imageSrc,
  objects = [],
  highlightedId = null,
  showMarkers = true,
}: ImageCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      imageRef.current = img;
      if (canvasRef.current) {
        if (highlightedId !== null) {
          highlightObject(canvasRef.current, img, objects, highlightedId);
        } else {
          drawAnnotations(canvasRef.current, img, objects, showMarkers);
        }
      }
    };
    img.src = imageSrc;
  }, [imageSrc, objects, highlightedId, showMarkers]);

  const handleDownload = () => {
    if (canvasRef.current) {
      downloadCanvas(canvasRef.current, 'annotated-image.png');
    }
  };

  const toggleMarkers = () => {
    if (canvasRef.current && imageRef.current) {
      drawAnnotations(canvasRef.current, imageRef.current, objects, !showMarkers);
    }
  };

  return (
    <motion.div
      className="relative bg-background-surface rounded-lg overflow-hidden border border-border"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <div className="relative overflow-auto max-h-[600px]">
        <canvas
          ref={canvasRef}
          className="w-full h-auto"
          style={{ transform: `scale(${zoom})`, transformOrigin: 'top left' }}
        />
      </div>

      {objects.length > 0 && (
        <div className="absolute bottom-4 left-4 flex gap-2">
          <button
            onClick={() => setZoom((z) => Math.min(z + 0.25, 3))}
            className="px-3 py-2 bg-background-surface/90 backdrop-blur-sm border border-border
              rounded-md text-sm font-medium text-text-primary
              hover:bg-background-surface-hover transition-all duration-150"
          >
            🔍+
          </button>

          <button
            onClick={() => setZoom((z) => Math.max(z - 0.25, 0.5))}
            className="px-3 py-2 bg-background-surface/90 backdrop-blur-sm border border-border
              rounded-md text-sm font-medium text-text-primary
              hover:bg-background-surface-hover transition-all duration-150"
          >
            🔍-
          </button>

          <button
            onClick={toggleMarkers}
            className="px-3 py-2 bg-background-surface/90 backdrop-blur-sm border border-border
              rounded-md text-sm font-medium text-text-primary
              hover:bg-background-surface-hover transition-all duration-150"
            title={showMarkers ? 'Hide markers' : 'Show markers'}
          >
            {showMarkers ? '👁️ Hide' : '👁️‍🗨️ Show'}
          </button>

          <button
            onClick={handleDownload}
            className="px-3 py-2 bg-primary/90 backdrop-blur-sm border border-primary
              rounded-md text-sm font-medium text-white
              hover:bg-primary-hover transition-all duration-150"
          >
            ↓ Download
          </button>
        </div>
      )}
    </motion.div>
  );
}
