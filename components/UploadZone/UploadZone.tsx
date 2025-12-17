'use client';

import { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCamera } from '@/hooks/useCamera';

interface UploadZoneProps {
  onFileSelect: (file: File) => void;
  disabled?: boolean;
}

export function UploadZone({ onFileSelect, disabled }: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const camera = useCamera();

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    if (disabled) return;

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      onFileSelect(files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      onFileSelect(files[0]);
    }
  };

  const handleClick = () => {
    if (!disabled) {
      fileInputRef.current?.click();
    }
  };

  const handleCameraCapture = async () => {
    const file = await camera.capture();
    if (file) {
      onFileSelect(file);
      camera.closeCamera();
    }
  };

  return (
    <>
      <motion.div
        className={`
          relative border-2 border-dashed rounded-lg min-h-[400px]
          flex flex-col items-center justify-center
          transition-all duration-200
          ${
            isDragging
              ? 'border-primary bg-gradient-to-b from-[#1a1a2e] to-background-surface scale-[1.01] shadow-glow-primary'
              : 'border-border bg-gradient-to-b from-background-surface to-[#0F0F10]'
          }
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:border-primary hover:shadow-glow-primary cursor-pointer'}
        `}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleClick}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/heic"
          onChange={handleFileInput}
          className="hidden"
          disabled={disabled}
        />

        <motion.div
          className="text-center px-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <div className="mb-4">
            <svg
              className="w-16 h-16 mx-auto text-text-muted"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>

          <h3 className="text-lg font-semibold text-text-primary mb-2">
            Drop image, paste, or take photo
          </h3>

          <p className="text-sm text-text-muted mb-6">
            Supports JPG, PNG, WebP, HEIC up to 20MB
          </p>

          <div className="flex gap-3 justify-center" onClick={(e) => e.stopPropagation()}>
            <button
              className="px-4 py-2 bg-background-surface border border-border rounded-md
                hover:bg-background-surface-hover hover:border-border-focus
                transition-all duration-150 text-sm font-medium text-text-secondary"
              onClick={handleClick}
              disabled={disabled}
            >
              Upload
            </button>

            <button
              className="px-4 py-2 bg-background-surface border border-border rounded-md
                hover:bg-background-surface-hover hover:border-border-focus
                transition-all duration-150 text-sm font-medium text-text-secondary"
              onClick={(e) => {
                e.stopPropagation();
                camera.openCamera();
              }}
              disabled={disabled}
            >
              Camera
            </button>
          </div>
        </motion.div>
      </motion.div>

      <AnimatePresence>
        {camera.isOpen && (
          <motion.div
            className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="relative w-full max-w-4xl mx-4">
              <video
                ref={camera.videoRef}
                autoPlay
                playsInline
                className="w-full rounded-lg"
              />

              <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-4">
                <button
                  className="px-6 py-3 bg-primary rounded-full text-white font-medium
                    hover:bg-primary-hover transition-all duration-150"
                  onClick={handleCameraCapture}
                >
                  Capture
                </button>

                <button
                  className="px-6 py-3 bg-background-surface border border-border rounded-full
                    text-text-primary font-medium hover:bg-background-surface-hover
                    transition-all duration-150"
                  onClick={camera.switchCamera}
                >
                  Flip
                </button>

                <button
                  className="px-6 py-3 bg-background-surface border border-border rounded-full
                    text-text-primary font-medium hover:bg-background-surface-hover
                    transition-all duration-150"
                  onClick={camera.closeCamera}
                >
                  Cancel
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
