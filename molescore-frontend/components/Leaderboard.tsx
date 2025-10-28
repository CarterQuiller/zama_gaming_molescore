/**
 * Leaderboard Component
 */

"use client";

import { useEffect, useState } from "react";
import type { LeaderboardEntry } from "@/hooks/useMoleScoreGame";

interface LeaderboardProps {
  entries: LeaderboardEntry[];
  currentAddress: string | null;
  onDecryptScore: (handle: string) => Promise<number | null>;
  isDecrypting: boolean;
}

export function Leaderboard({
  entries,
  currentAddress,
  onDecryptScore,
  isDecrypting,
}: LeaderboardProps) {
  const [decryptedScores, setDecryptedScores] = useState<Map<string, number>>(new Map());
  const [decryptingHandles, setDecryptingHandles] = useState<Set<string>>(new Set());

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

  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  const isCurrentUser = (addr: string) => {
    return currentAddress && addr.toLowerCase() === currentAddress.toLowerCase();
  };

  if (entries.length === 0) {
    return (
      <div className="glass dark:glass-dark rounded-xl p-8 border border-purple-200 dark:border-purple-800">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">
          🏆 Leaderboard
        </h2>
        <div className="text-center py-8">
          <div className="text-6xl mb-4">🎮</div>
          <p className="text-gray-600 dark:text-gray-400">
            No players yet. Be the first to submit a score!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="glass dark:glass-dark rounded-xl p-6 border border-purple-200 dark:border-purple-800">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6 flex items-center gap-2">
        <span>🏆</span>
        Leaderboard
        <span className="text-sm font-normal text-gray-500">
          (Top {entries.length})
        </span>
      </h2>

      <div className="space-y-2">
        {entries.map((entry, index) => {
          const isDecrypted = decryptedScores.has(entry.bestScore);
          const isDecryptingThis = decryptingHandles.has(entry.bestScore);
          const score = decryptedScores.get(entry.bestScore);

          return (
            <div
              key={`${entry.player}-${index}`}
              className={`
                p-4 rounded-lg border-2 transition-all
                ${isCurrentUser(entry.player)
                  ? "bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-900/30 dark:to-pink-900/30 border-purple-400 dark:border-purple-600"
                  : "bg-white dark:bg-slate-800/50 border-gray-200 dark:border-gray-700"
                }
              `}
            >
              <div className="flex items-center justify-between">
                {/* Rank & Player */}
                <div className="flex items-center gap-4">
                  <div className={`
                    text-2xl font-bold w-8 text-center
                    ${index === 0 ? "text-yellow-500" : ""}
                    ${index === 1 ? "text-gray-400" : ""}
                    ${index === 2 ? "text-amber-600" : ""}
                    ${index >= 3 ? "text-gray-500" : ""}
                  `}>
                    {index === 0 && "🥇"}
                    {index === 1 && "🥈"}
                    {index === 2 && "🥉"}
                    {index >= 3 && `#${index + 1}`}
                  </div>
                  
                  <div>
                    <p className="font-mono text-sm text-gray-900 dark:text-gray-100 flex items-center gap-2">
                      {formatAddress(entry.player)}
                      {isCurrentUser(entry.player) && (
                        <span className="px-2 py-0.5 bg-purple-500 text-white text-xs rounded-full">
                          You
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {Number(entry.gamesPlayed)} games played
                    </p>
                  </div>
                </div>

                {/* Score */}
                <div className="text-right">
                  {isDecrypted && score !== undefined ? (
                    <p className="text-2xl font-bold text-purple-700 dark:text-purple-300">
                      {score}
                    </p>
                  ) : (
                    <button
                      onClick={() => handleDecrypt(entry.bestScore)}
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
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

