/**
 * Game Engine Hook
 * Manages whack-a-mole game state and logic
 */

import { useState, useEffect, useCallback, useRef } from "react";
import {
  type GameState,
  type HoleState,
  initialGameState,
  calculateHitScore,
  getRandomAppearDelay,
  getRandomDisplayDuration,
  shouldBeBomb,
  selectRandomEmptyHole,
  GAME_CONFIG,
} from "@/lib/gameLogic";

export function useGameEngine() {
  const [gameState, setGameState] = useState<GameState>(initialGameState);
  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);
  const moleTimersRef = useRef<Map<number, NodeJS.Timeout>>(new Map());
  
  // Start game
  const startGame = useCallback(() => {
    console.log("[GameEngine] Starting game...");
    
    setGameState({
      ...initialGameState,
      isPlaying: true,
      timeLeft: GAME_CONFIG.DURATION,
    });
  }, []);
  
  // Pause game
  const pauseGame = useCallback(() => {
    setGameState(prev => ({ ...prev, isPaused: !prev.isPaused }));
  }, []);
  
  // End game
  const endGame = useCallback(() => {
    console.log("[GameEngine] Ending game...");
    
    // Clear all timers
    if (gameLoopRef.current) {
      clearInterval(gameLoopRef.current);
      gameLoopRef.current = null;
    }
    
    moleTimersRef.current.forEach(timer => clearTimeout(timer));
    moleTimersRef.current.clear();
    
    setGameState(prev => ({
      ...prev,
      isPlaying: false,
      isPaused: false,
    }));
  }, []);
  
  // Hit mole
  const hitMole = useCallback((holeId: number) => {
    setGameState(prev => {
      const hole = prev.holes[holeId];
      
      // Ignore if no mole or already finished
      if (!hole.hasMole || !prev.isPlaying) {
        return prev;
      }
      
      // Calculate score
      const points = calculateHitScore(hole.isBomb, prev.combo);
      const newScore = Math.max(0, prev.score + points);
      
      // Update combo
      const newCombo = hole.isBomb ? 0 : prev.combo + 1;
      
      // Update holes
      const newHoles = prev.holes.map((h, i) =>
        i === holeId
          ? { ...h, hasMole: false, isBomb: false }
          : h
      );
      
      return {
        ...prev,
        score: newScore,
        combo: newCombo,
        holes: newHoles,
        totalHits: prev.totalHits + 1,
      };
    });
  }, []);
  
  // Spawn mole
  const spawnMole = useCallback(() => {
    setGameState(prev => {
      if (!prev.isPlaying || prev.isPaused) {
        return prev;
      }
      
      // Select random empty hole
      const holeId = selectRandomEmptyHole(prev.holes);
      if (holeId === -1) {
        return prev; // All holes occupied
      }
      
      const isBomb = shouldBeBomb();
      const displayDuration = getRandomDisplayDuration();
      
      // Schedule mole hiding
      const timer = setTimeout(() => {
        setGameState(current => {
          const newHoles = current.holes.map((h, i) =>
            i === holeId
              ? { ...h, hasMole: false, isBomb: false }
              : h
          );
          
          return {
            ...current,
            holes: newHoles,
            totalMisses: current.totalMisses + 1,
            combo: 0, // Reset combo on miss
          };
        });
        
        moleTimersRef.current.delete(holeId);
      }, displayDuration);
      
      moleTimersRef.current.set(holeId, timer);
      
      // Update hole state
      const newHoles = prev.holes.map((h, i) =>
        i === holeId
          ? {
              ...h,
              hasMole: true,
              isBomb,
              appearTime: Date.now(),
              hideTime: Date.now() + displayDuration,
            }
          : h
      );
      
      return {
        ...prev,
        holes: newHoles,
      };
    });
  }, []);
  
  // Game loop effect
  useEffect(() => {
    if (!gameState.isPlaying || gameState.isPaused) {
      return;
    }
    
    console.log("[GameEngine] Starting game loop...");
    
    // Timer countdown
    const timerInterval = setInterval(() => {
      setGameState(prev => {
        const newTimeLeft = prev.timeLeft - 1;
        
        if (newTimeLeft <= 0) {
          // Game over
          setTimeout(() => endGame(), 100);
          return { ...prev, timeLeft: 0 };
        }
        
        return { ...prev, timeLeft: newTimeLeft };
      });
    }, 1000);
    
    // Mole spawning loop
    const spawnMoles = () => {
      if (gameState.isPlaying && !gameState.isPaused) {
        spawnMole();
        const nextDelay = getRandomAppearDelay();
        gameLoopRef.current = setTimeout(spawnMoles, nextDelay);
      }
    };
    
    // Start spawning after initial delay
    gameLoopRef.current = setTimeout(spawnMoles, getRandomAppearDelay());
    
    return () => {
      clearInterval(timerInterval);
      if (gameLoopRef.current) {
        clearTimeout(gameLoopRef.current);
      }
    };
  }, [gameState.isPlaying, gameState.isPaused, endGame, spawnMole]);
  
  // Reset game
  const resetGame = useCallback(() => {
    endGame();
    setGameState(initialGameState);
  }, [endGame]);
  
  return {
    gameState,
    startGame,
    pauseGame,
    endGame,
    resetGame,
    hitMole,
  };
}

