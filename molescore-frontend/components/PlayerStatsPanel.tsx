/**
 * Player Stats Panel Component
 */

"use client";

import { useEffect, useState } from "react";
import type { PlayerStats } from "@/hooks/useMoleScoreGame";

interface PlayerStatsPanelProps {
  stats: PlayerStats | null;
  onDecryptScore: (handle: string) => Promise<number | null>;
  isDecrypting: boolean;
}

export function PlayerStatsPanel({
  stats,
  onDecryptScore,
  isDecrypting,
}: PlayerStatsPanelProps) {
  const [decryptedBest, setDecryptedBest] = useState<number | null>(null);
  const [decryptedTotal, setDecryptedTotal] = useState<number | null>(null);

  useEffect(() => {
    setDecryptedBest(null);
    setDecryptedTotal(null);
  }, [stats]);

  const handleDecryptBest = async () => {
    if (!stats || decryptedBest !== null) return;
    const score = await onDecryptScore(stats.bestScore);
    if (score !== null) {
      setDecryptedBest(score);
    }
  };

  const handleDecryptTotal = async () => {
    if (!stats || decryptedTotal !== null) return;
    const score = await onDecryptScore(stats.totalScore);
    if (score !== null) {
      setDecryptedTotal(score);
    }
  };

  const formatDate = (timestamp: bigint) => {
    if (timestamp === 0n) return "Never";
    const date = new Date(Number(timestamp) * 1000);
    return date.toLocaleDateString() + " " + date.toLocaleTimeString();
  };

  const getAchievementName = (flag: number) => {
    const achievements = [
      "🎮 First Game",
      "🎯 10 Games",
      "🏆 100 Games",
      "⭐ Best Score 10+",
      "💎 Best Score 50+",
      "👑 Best Score 100+",
    ];
    return achievements[flag] || `Achievement ${flag}`;
  };

  const getActiveAchievements = (flags: bigint) => {
    const achievements: string[] = [];
    const flagNum = Number(flags);
    for (let i = 0; i < 6; i++) {
      if (flagNum & (1 << i)) {
        achievements.push(getAchievementName(i));
      }
    }
    return achievements;
  };

  if (!stats) {
    return (
      <div className="glass dark:glass-dark rounded-xl p-8 border border-purple-200 dark:border-purple-800">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">
          📊 Your Stats
        </h2>
        <div className="text-center py-8">
          <div className="text-6xl mb-4">🎮</div>
          <p className="text-gray-600 dark:text-gray-400">
            Play your first game to see stats!
          </p>
        </div>
      </div>
    );
  }

  const achievements = getActiveAchievements(stats.achievementFlags);

  return (
    <div className="glass dark:glass-dark rounded-xl p-6 border border-purple-200 dark:border-purple-800">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">
        📊 Your Stats
      </h2>

      <div className="space-y-4">
        {/* Games Played */}
        <div className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
            Games Played
          </p>
          <p className="text-3xl font-bold text-purple-700 dark:text-purple-300">
            {Number(stats.gamesPlayed)}
          </p>
        </div>

        {/* Best Score */}
        <div className="p-4 bg-white dark:bg-slate-800/50 rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Best Score (Encrypted)
            </p>
            {decryptedBest === null && (
              <button
                onClick={handleDecryptBest}
                disabled={isDecrypting}
                className="px-3 py-1 bg-purple-500 text-white text-xs rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {isDecrypting ? "..." : "🔓 Decrypt"}
              </button>
            )}
          </div>
          {decryptedBest !== null ? (
            <p className="text-2xl font-bold text-purple-700 dark:text-purple-300">
              {decryptedBest}
            </p>
          ) : (
            <p className="text-sm font-mono text-gray-500">
              {stats.bestScore.slice(0, 10)}...
            </p>
          )}
        </div>

        {/* Total Score */}
        <div className="p-4 bg-white dark:bg-slate-800/50 rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Total Score (Encrypted)
            </p>
            {decryptedTotal === null && (
              <button
                onClick={handleDecryptTotal}
                disabled={isDecrypting}
                className="px-3 py-1 bg-purple-500 text-white text-xs rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {isDecrypting ? "..." : "🔓 Decrypt"}
              </button>
            )}
          </div>
          {decryptedTotal !== null ? (
            <p className="text-2xl font-bold text-purple-700 dark:text-purple-300">
              {decryptedTotal}
            </p>
          ) : (
            <p className="text-sm font-mono text-gray-500">
              {stats.totalScore.slice(0, 10)}...
            </p>
          )}
        </div>

        {/* Achievements */}
        {achievements.length > 0 && (
          <div className="p-4 bg-gradient-to-r from-yellow-50 to-amber-50 dark:from-yellow-900/20 dark:to-amber-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
              Achievements
            </p>
            <div className="flex flex-wrap gap-2">
              {achievements.map((achievement, i) => (
                <span
                  key={i}
                  className="px-3 py-1 bg-yellow-500 text-white text-sm rounded-full"
                >
                  {achievement}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Time Info */}
        <div className="text-xs text-gray-500 dark:text-gray-400 space-y-1">
          <p>First played: {formatDate(stats.firstPlayTime)}</p>
          <p>Last played: {formatDate(stats.lastPlayTime)}</p>
        </div>
      </div>
    </div>
  );
}

