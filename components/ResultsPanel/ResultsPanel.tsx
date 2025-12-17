'use client';

import { motion } from 'framer-motion';
import { AnalysisResult } from '@/lib/gemini';
import { exportAsJSON, exportAsCSV, exportAsPDF, copyCountToClipboard, shareResults } from '@/lib/export';
import { useState } from 'react';

interface ResultsPanelProps {
  result: AnalysisResult;
  annotatedImageDataUrl?: string;
}

export function ResultsPanel({ result, annotatedImageDataUrl }: ResultsPanelProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyCount = async () => {
    await copyCountToClipboard(result.total);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    try {
      await shareResults(result);
    } catch (err) {
      console.error('Share failed:', err);
    }
  };

  const handleExportPDF = () => {
    if (annotatedImageDataUrl) {
      exportAsPDF(result, annotatedImageDataUrl);
    }
  };

  // Calculate size breakdown
  const sizeBreakdown = result.objects.reduce(
    (acc, obj) => {
      acc[obj.size] = (acc[obj.size] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  return (
    <motion.div
      className="bg-background-surface border border-border rounded-lg p-6 space-y-6"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Main Count Display */}
      <div className="text-center pb-6 border-b border-border">
        <h3 className="text-sm uppercase tracking-wider text-text-muted mb-2 font-medium">
          {result.query.toUpperCase()}
        </h3>
        <motion.div
          className="text-hero bg-gradient-to-br from-success to-[#34D399] bg-clip-text text-transparent"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {result.total}
        </motion.div>
        <p className="text-text-secondary text-sm mt-2">detected</p>
      </div>

      {/* Confidence */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm text-text-muted">Confidence:</span>
          <span className={`text-sm font-semibold ${
            result.confidence >= 90 ? 'text-success' :
            result.confidence >= 70 ? 'text-warning' :
            'text-error'
          }`}>
            {result.confidence}%
          </span>
        </div>
        <div className="w-full bg-background h-2 rounded-full overflow-hidden">
          <motion.div
            className={`h-full ${
              result.confidence >= 90 ? 'bg-success' :
              result.confidence >= 70 ? 'bg-warning' :
              'bg-error'
            }`}
            initial={{ width: 0 }}
            animate={{ width: `${result.confidence}%` }}
            transition={{ duration: 0.8, delay: 0.2 }}
          />
        </div>
      </div>

      {/* Size Breakdown */}
      {Object.keys(sizeBreakdown).length > 1 && (
        <div>
          <h4 className="text-sm font-semibold text-text-primary mb-3">Breakdown</h4>
          <div className="space-y-2">
            {Object.entries(sizeBreakdown).map(([size, count]) => (
              <div key={size} className="flex justify-between items-center text-sm">
                <span className="text-text-secondary capitalize">{size}:</span>
                <span className="text-text-primary font-medium">{count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Analysis Summary */}
      <div>
        <h4 className="text-sm font-semibold text-text-primary mb-2">Summary</h4>
        <p className="text-sm text-text-secondary leading-relaxed">
          {result.analysis.summary}
        </p>
      </div>

      {/* Distribution */}
      {result.distribution && (
        <div>
          <h4 className="text-sm font-semibold text-text-primary mb-2">Distribution</h4>
          <p className="text-sm text-text-secondary leading-relaxed">
            {result.distribution}
          </p>
        </div>
      )}

      {/* Export Actions */}
      <div className="space-y-2 pt-4 border-t border-border">
        <button
          onClick={handleCopyCount}
          className="w-full px-4 py-3 bg-background-surface-hover border border-border
            rounded-md text-sm font-medium text-text-primary
            hover:bg-[#2A2A2E] hover:border-border-focus
            transition-all duration-150"
        >
          {copied ? '✓ Copied!' : '📋 Copy Count'}
        </button>

        <button
          onClick={() => exportAsJSON(result)}
          className="w-full px-4 py-3 bg-background-surface-hover border border-border
            rounded-md text-sm font-medium text-text-primary
            hover:bg-[#2A2A2E] hover:border-border-focus
            transition-all duration-150"
        >
          ↓ Download JSON
        </button>

        <button
          onClick={() => exportAsCSV(result)}
          className="w-full px-4 py-3 bg-background-surface-hover border border-border
            rounded-md text-sm font-medium text-text-primary
            hover:bg-[#2A2A2E] hover:border-border-focus
            transition-all duration-150"
        >
          ↓ Download CSV
        </button>

        {annotatedImageDataUrl && (
          <button
            onClick={handleExportPDF}
            className="w-full px-4 py-3 bg-background-surface-hover border border-border
              rounded-md text-sm font-medium text-text-primary
              hover:bg-[#2A2A2E] hover:border-border-focus
              transition-all duration-150"
          >
            📄 Print Report
          </button>
        )}

        <button
          onClick={handleShare}
          className="w-full px-4 py-3 bg-primary/10 border border-primary
            rounded-md text-sm font-medium text-primary-hover
            hover:bg-primary/20
            transition-all duration-150"
        >
          📤 Share
        </button>
      </div>

      {/* Recommendations */}
      {result.analysis.recommendations && (
        <div className="bg-info/10 border border-info/30 rounded-md p-4">
          <h4 className="text-sm font-semibold text-info mb-2">💡 Tip</h4>
          <p className="text-sm text-text-secondary leading-relaxed">
            {result.analysis.recommendations}
          </p>
        </div>
      )}
    </motion.div>
  );
}
