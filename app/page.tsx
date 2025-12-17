'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UploadZone } from '@/components/UploadZone';
import { CountInput } from '@/components/CountInput';
import { PresetChips } from '@/components/PresetChips';
import { ImageCanvas } from '@/components/ImageCanvas';
import { ResultsPanel } from '@/components/ResultsPanel';
import { ObjectGrid } from '@/components/ObjectGrid';
import { useImageUpload } from '@/hooks/useImageUpload';
import { useClipboardPaste } from '@/hooks/useClipboardPaste';
import { analyzeImage, imageToBase64, getMediaType, AnalysisResult } from '@/lib/gemini';

export default function Home() {
  const [query, setQuery] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [highlightedObjectId, setHighlightedObjectId] = useState<number | null>(null);
  const [showMarkers, setShowMarkers] = useState(true);

  const { image, file, error: uploadError, handleFile, reset: resetUpload } = useImageUpload();

  useClipboardPaste(handleFile);

  const handleAnalyze = async () => {
    if (!file || !query.trim()) return;

    setIsAnalyzing(true);
    setError(null);
    setResult(null);

    try {
      const base64 = await imageToBase64(file);
      const mediaType = getMediaType(file);
      const analysisResult = await analyzeImage(base64, query.trim(), mediaType);
      setResult(analysisResult);
    } catch (err) {
      console.error('Analysis error:', err);
      setError(err instanceof Error ? err.message : 'Failed to analyze image');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleNewCount = () => {
    resetUpload();
    setResult(null);
    setQuery('');
    setError(null);
    setHighlightedObjectId(null);
  };

  const handlePresetSelect = (preset: string) => {
    setQuery(preset);
  };

  const handleObjectClick = (id: number) => {
    setHighlightedObjectId(highlightedObjectId === id ? null : id);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-background-surface/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <motion.div
              className="flex items-center gap-3"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="text-2xl">🔢</div>
              <h1 className="text-xl font-semibold text-text-primary">Counter</h1>
            </motion.div>

            {result && (
              <motion.button
                onClick={handleNewCount}
                className="px-4 py-2 bg-primary rounded-md text-white text-sm font-medium
                  hover:bg-primary-hover transition-all duration-150"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                New Count
              </motion.button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          {!image ? (
            /* Upload State */
            <motion.div
              key="upload"
              className="max-w-3xl mx-auto space-y-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <UploadZone onFileSelect={handleFile} disabled={isAnalyzing} />
              {uploadError && (
                <div className="bg-error/10 border border-error/30 rounded-md px-4 py-3 text-sm text-error">
                  {uploadError}
                </div>
              )}
            </motion.div>
          ) : !result ? (
            /* Input State */
            <motion.div
              key="input"
              className="max-w-3xl mx-auto space-y-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="bg-background-surface border border-border rounded-lg p-2">
                <img src={image} alt="Uploaded" className="w-full h-auto rounded" />
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    What do you want to count?
                  </label>
                  <CountInput
                    value={query}
                    onChange={setQuery}
                    onSubmit={handleAnalyze}
                    disabled={isAnalyzing}
                  />
                </div>

                <PresetChips
                  onSelect={handlePresetSelect}
                  selected={query}
                  disabled={isAnalyzing}
                />

                {error && (
                  <div className="bg-error/10 border border-error/30 rounded-md px-4 py-3 text-sm text-error">
                    {error}
                  </div>
                )}

                {isAnalyzing && (
                  <div className="bg-info/10 border border-info/30 rounded-md px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="animate-spin rounded-full h-5 w-5 border-2 border-info border-t-transparent" />
                      <span className="text-sm text-info">Analyzing image...</span>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          ) : (
            /* Results State */
            <motion.div
              key="results"
              className="space-y-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="grid lg:grid-cols-3 gap-6">
                {/* Image and Objects Grid */}
                <div className="lg:col-span-2 space-y-4">
                  <ImageCanvas
                    imageSrc={image}
                    objects={result.objects}
                    highlightedId={highlightedObjectId}
                    showMarkers={showMarkers}
                  />

                  <ObjectGrid
                    objects={result.objects}
                    imageSrc={image}
                    onObjectClick={handleObjectClick}
                    selectedId={highlightedObjectId}
                  />
                </div>

                {/* Results Panel */}
                <div className="lg:col-span-1">
                  <ResultsPanel
                    result={result}
                    annotatedImageDataUrl={image}
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-sm text-text-muted">
            Powered by Google Gemini 2.0 Flash
          </p>
        </div>
      </footer>
    </div>
  );
}
