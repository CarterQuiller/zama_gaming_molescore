/**
 * Game History Component
 */

"use client";

import { useState } from "react";
import type { GameRecord } from "@/hooks/useMoleScoreGame";

interface GameHistoryProps {
  records: GameRecord[];
  onDecryptScore: (handle: string) => Promise<number | null>;
  isDecrypting: boolean;
}

export function GameHistory({
  records,
  onDecryptScore,
  isDecrypting,
}: GameHistoryProps) {
  const [decryptedScores, setDecryptedScores] = useState<Map<string, number>>(new Map());
  const [decryptingHandles, setDecryptingHandles] = useState<Set<string>>(new Set());
  const [expandedRecords, setExpandedRecords] = useState<Set<string>>(new Set());

  const handleDecrypt = async (handle: string) => {
    if (decryptedScores.has(handle) || decryptingHandles.has(handle)) {
      return;
    }

    setDecryptingHandles(prev => new Set(prev).add(handle));
    const score = await onDecryptScore(handle);
    setDecryptingHandles(prev => {
      const next = new Set(prev);
      next.delete(handle);
      return next;
    });

    if (score !== null) {
      setDecryptedScores(prev => new Map(prev).set(handle, score));
    }
  };

  const toggleExpand = (recordId: string) => {
    setExpandedRecords(prev => {
      const next = new Set(prev);
      if (next.has(recordId)) {
        next.delete(recordId);
      } else {
        next.add(recordId);
      }
      return next;
    });
  };

  const formatDate = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) * 1000);
    return date.toLocaleDateString() + " " + date.toLocaleTimeString();
  };

  if (records.length === 0) {
    return (
      <div className="glass dark:glass-dark rounded-xl p-8 border border-purple-200 dark:border-purple-800">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">
          📜 Game History
        </h2>
        <div className="text-center py-8">
          <div className="text-6xl mb-4">🎮</div>
          <p className="text-gray-600 dark:text-gray-400">
            No games played yet. Start playing to build your history!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="glass dark:glass-dark rounded-xl p-6 border border-purple-200 dark:border-purple-800">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6 flex items-center gap-2">
        <span>📜</span>
        Game History
        <span className="text-sm font-normal text-gray-500">
          ({records.length} games)
        </span>
      </h2>

      <div className="space-y-2 max-h-96 overflow-y-auto">
        {records.map((record, index) => {
          const recordId = `${record.gameId}-${index}`;
          const isExpanded = expandedRecords.has(recordId);
          const isDecrypted = decryptedScores.has(record.encryptedScore);
          const isDecryptingThis = decryptingHandles.has(record.encryptedScore);
          const score = decryptedScores.get(record.encryptedScore);

          return (
            <div
              key={recordId}
              className="p-4 bg-white dark:bg-slate-800/50 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-purple-300 dark:hover:border-purple-700 transition-colors"
            >
              <div className="flex items-center justify-between">
                {/* Game Info */}
                <div className="flex items-center gap-3">
                  <div className="text-2xl">
                    {isDecrypted && score !== undefined && score > 50 ? "🏆" : "🎮"}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-gray-100">
                      Game #{Number(record.gameId)}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {formatDate(record.timestamp)}
                    </p>
                  </div>
                </div>

                {/* Score */}
                <div className="flex items-center gap-3">
                  {isDecrypted && score !== undefined ? (
                    <div className="text-right">
                      <p className="text-2xl font-bold text-purple-700 dark:text-purple-300">
                        {score}
                      </p>
                      <p className="text-xs text-gray-500">points</p>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleDecrypt(record.encryptedScore)}
                      disabled={isDecryptingThis || isDecrypting}
                      className="px-3 py-1.5 bg-purple-500 text-white text-sm rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isDecryptingThis ? (
                        <span className="flex items-center gap-2">
                          <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          Decrypting...
                        </span>
                      ) : (
                        "🔓 Decrypt"
                      )}
                    </button>
                  )}

                  {/* Expand Button */}
                  <button
                    onClick={() => toggleExpand(recordId)}
                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                  >
                    {isExpanded ? "▲" : "▼"}
                  </button>
                </div>
              </div>

              {/* Expanded Details */}
              {isExpanded && (
                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 text-sm">
                  <div className="space-y-2">
                    <div>
                      <p className="text-gray-500 dark:text-gray-400">Encrypted Score Handle:</p>
                      <p className="font-mono text-xs text-purple-700 dark:text-purple-300 break-all">
                        {record.encryptedScore}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-500 dark:text-gray-400">Game ID:</p>
                      <p className="text-gray-900 dark:text-gray-100">{Number(record.gameId)}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

