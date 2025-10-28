/**
 * Submit Score Panel Component
 */

"use client";

import { useState } from "react";

interface SubmitScorePanelProps {
  score: number;
  isSubmitting: boolean;
  canSubmit: boolean;
  onSubmit: () => Promise<void>;
}

export function SubmitScorePanel({
  score,
  isSubmitting,
  canSubmit,
  onSubmit,
}: SubmitScorePanelProps) {
  const [showSuccess, setShowSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    try {
      setError(null);
      await onSubmit();
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message || "Failed to submit score");
    }
  };

  if (!canSubmit) {
    return (
      <div className="glass dark:glass-dark rounded-xl p-6 border border-purple-200 dark:border-purple-800">
        <div className="text-center">
          <div className="text-4xl mb-3">🔒</div>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Connect your wallet to submit encrypted scores
          </p>
        </div>
      </div>
    );
  }

  if (score === 0) {
    return (
      <div className="glass dark:glass-dark rounded-xl p-6 border border-purple-200 dark:border-purple-800">
        <div className="text-center">
          <div className="text-4xl mb-3">🎮</div>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Play a game to submit your score!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="glass dark:glass-dark rounded-xl p-6 border border-purple-200 dark:border-purple-800">
      <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-4">
        Submit Score to Blockchain
      </h3>

      <div className="space-y-4">
        {/* Score Display */}
        <div className="p-4 bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-900/30 dark:to-pink-900/30 rounded-lg">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
            Your Score
          </p>
          <p className="text-3xl font-bold text-purple-700 dark:text-purple-300">
            {score}
          </p>
        </div>

        {/* Submit Button */}
        <button
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="w-full px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg font-semibold hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
        >
          {isSubmitting ? (
            <span className="flex items-center justify-center gap-2">
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Encrypting & Submitting...
            </span>
          ) : (
            <span className="flex items-center justify-center gap-2">
              <span>🔐</span>
              Submit Encrypted Score
            </span>
          )}
        </button>

        {/* Info */}
        <div className="text-xs text-gray-500 dark:text-gray-400 space-y-1">
          <p>✓ Score encrypted locally using FHEVM</p>
          <p>✓ Only you can decrypt your own scores</p>
          <p>✓ Blockchain records encrypted values only</p>
        </div>

        {/* Success Message */}
        {showSuccess && (
          <div className="p-3 bg-green-100 dark:bg-green-900/30 border border-green-300 dark:border-green-700 rounded-lg text-center">
            <p className="text-sm font-medium text-green-800 dark:text-green-300">
              ✅ Score submitted successfully!
            </p>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="p-3 bg-red-100 dark:bg-red-900/30 border border-red-300 dark:border-red-700 rounded-lg">
            <p className="text-sm text-red-800 dark:text-red-300">
              ❌ {error}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

