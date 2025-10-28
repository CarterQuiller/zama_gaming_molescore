"use client";

import { useState } from "react";
import { useGameEngine } from "@/hooks/useGameEngine";
import { useWallet } from "@/hooks/wallet/useWallet";
import { useMoleScoreGame } from "@/hooks/useMoleScoreGame";
import { Navigation } from "@/components/Navigation";
import { SubmitScorePanel } from "@/components/SubmitScorePanel";
import { Leaderboard } from "@/components/Leaderboard";
import { PlayerStatsPanel } from "@/components/PlayerStatsPanel";
import { GameHistory } from "@/components/GameHistory";
import { formatTimeRemaining, getComboColor } from "@/lib/utils";

export default function HomePage() {
  const { gameState, startGame, hitMole } = useGameEngine();
  const { provider, address, chainId, isConnected } = useWallet();
  const gameContract = useMoleScoreGame(provider, address, chainId);

  const [activeTab, setActiveTab] = useState<"game" | "leaderboard" | "history">("game");
  const [lastFinalScore, setLastFinalScore] = useState(0);

  // Track game end
  const isGameEnded = !gameState.isPlaying && gameState.timeLeft === 0 && gameState.score > 0;
  
  // Update last final score when game ends
  if (isGameEnded && lastFinalScore !== gameState.score) {
    setLastFinalScore(gameState.score);
  }

  const handleSubmitScore = async () => {
    if (lastFinalScore === 0) {
      throw new Error("No score to submit");
    }
    await gameContract.submitScore(lastFinalScore);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 dark:from-slate-900 dark:to-slate-800">
      {/* Navigation */}
      <Navigation />

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Tab Navigation */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab("game")}
            className={`
              px-6 py-3 rounded-lg font-semibold transition-all
              ${activeTab === "game"
                ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg"
                : "bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700"
              }
            `}
          >
            🎮 Play Game
          </button>
          <button
            onClick={() => setActiveTab("leaderboard")}
            className={`
              px-6 py-3 rounded-lg font-semibold transition-all
              ${activeTab === "leaderboard"
                ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg"
                : "bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700"
              }
            `}
          >
            🏆 Leaderboard
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={`
              px-6 py-3 rounded-lg font-semibold transition-all
              ${activeTab === "history"
                ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg"
                : "bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700"
              }
            `}
          >
            📜 History
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content Area */}
          <div className="lg:col-span-2 space-y-6">
            {/* Game Tab */}
            {activeTab === "game" && (
              <>
                {/* Game Stats */}
                <div className="glass dark:glass-dark rounded-xl p-6">
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center">
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Time</p>
                      <p className="text-3xl font-bold text-purple-700 dark:text-purple-300">
                        {formatTimeRemaining(gameState.timeLeft)}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Score</p>
                      <p className="text-3xl font-bold text-pink-600 dark:text-pink-400">
                        {gameState.score}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Combo</p>
                      <p 
                        className="text-3xl font-bold"
                        style={{ color: getComboColor(gameState.combo) }}
                      >
                        {gameState.combo}x
                      </p>
                    </div>
                  </div>
                </div>

                {/* Game Board */}
                <div className="glass dark:glass-dark rounded-xl p-8">
                  <div className="grid grid-cols-3 gap-4 mb-8">
                    {gameState.holes.map((hole) => (
                      <button
                        key={hole.id}
                        onClick={() => hitMole(hole.id)}
                        disabled={!hole.hasMole || !gameState.isPlaying}
                        className={`
                          relative h-32 rounded-lg border-2 transition-all
                          ${hole.hasMole 
                            ? hole.isBomb 
                              ? "bg-red-100 dark:bg-red-900/20 border-red-500 cursor-pointer hover:scale-105 shadow-lg shadow-red-500/50" 
                              : "bg-purple-100 dark:bg-purple-900/20 border-purple-500 cursor-pointer hover:scale-105 shadow-lg shadow-purple-500/50"
                            : "bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-700"}
                          ${!gameState.isPlaying && "opacity-50"}
                        `}
                      >
                        {hole.hasMole && (
                          <div className="absolute inset-0 flex items-center justify-center text-6xl mole-animation-appear">
                            {hole.isBomb ? "💣" : "🐹"}
                          </div>
                        )}
                        {!hole.hasMole && (
                          <div className="absolute inset-0 flex items-center justify-center text-4xl opacity-30">
                            🕳️
                          </div>
                        )}
                      </button>
                    ))}
                  </div>

                  {/* Game Controls */}
                  <div className="flex justify-center gap-4">
                    {!gameState.isPlaying ? (
                      <button
                        onClick={startGame}
                        className="px-8 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg font-semibold hover:opacity-90 transition-opacity shadow-lg"
                      >
                        {gameState.timeLeft === 0 && gameState.score > 0 ? "Play Again" : "Start Game"}
                      </button>
                    ) : (
                      <div className="text-center">
                        <p className="text-lg font-semibold text-gray-700 dark:text-gray-300">
                          Game in Progress!
                        </p>
                        <p className="text-sm text-gray-500">
                          Hit the moles 🐹 | Avoid the bombs 💣
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Game Over */}
                  {isGameEnded && (
                    <div className="mt-6 p-6 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg text-white text-center shadow-xl">
                      <p className="text-2xl font-bold mb-2">🎉 Game Over!</p>
                      <p className="text-4xl font-bold mb-3">Score: {gameState.score}</p>
                      <div className="flex justify-center gap-6 text-sm">
                        <div>
                          <p className="opacity-90">Hits</p>
                          <p className="text-2xl font-bold">{gameState.totalHits}</p>
                        </div>
                        <div>
                          <p className="opacity-90">Best Combo</p>
                          <p className="text-2xl font-bold">{gameState.combo}x</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Combo Guide */}
                <div className="glass dark:glass-dark rounded-xl p-4">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2 font-semibold">
                    💡 Combo System:
                  </p>
                  <div className="text-xs text-gray-500 dark:text-gray-400 space-y-1">
                    <p>• Hit moles consecutively to build combo</p>
                    <p>• Each combo level adds +0.5 points (Combo 2 = 2 points, Combo 4 = 3 points)</p>
                    <p>• Missing or hitting bombs resets combo to 0</p>
                    <p>• Bombs give -3 points penalty</p>
                  </div>
                </div>
              </>
            )}

            {/* Leaderboard Tab */}
            {activeTab === "leaderboard" && (
              <Leaderboard
                entries={gameContract.leaderboard}
                currentAddress={address}
                onDecryptScore={gameContract.decryptScore}
                isDecrypting={gameContract.isDecrypting}
              />
            )}

            {/* History Tab */}
            {activeTab === "history" && (
              <GameHistory
                records={gameContract.gameRecords}
                onDecryptScore={gameContract.decryptScore}
                isDecrypting={gameContract.isDecrypting}
              />
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Submit Score */}
            <SubmitScorePanel
              score={lastFinalScore}
              isSubmitting={gameContract.isSubmitting}
              canSubmit={isConnected && !!gameContract.contract}
              onSubmit={handleSubmitScore}
            />

            {/* Player Stats */}
            {isConnected && (
              <PlayerStatsPanel
                stats={gameContract.playerStats}
                onDecryptScore={gameContract.decryptScore}
                isDecrypting={gameContract.isDecrypting}
              />
            )}

            {/* Info Card */}
            <div className="glass dark:glass-dark rounded-xl p-6 border border-purple-200 dark:border-purple-800">
              <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3">
                🔒 Privacy First
              </h3>
              <div className="text-sm text-gray-600 dark:text-gray-400 space-y-2">
                <p>✓ All scores encrypted with FHEVM</p>
                <p>✓ Only you can decrypt your scores</p>
                <p>✓ On-chain leaderboard with privacy</p>
                <p>✓ Verifiable achievements</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
