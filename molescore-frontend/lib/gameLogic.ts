/**
 * Game Logic Constants and Helpers
 */

export const GAME_CONFIG = {
  DURATION: 60, // seconds
  HOLES_COUNT: 9, // 3x3 grid
  MOLE_APPEAR_MIN: 600, // ms - slightly slower for easier combo
  MOLE_APPEAR_MAX: 1200, // ms
  MOLE_DISPLAY_MIN: 1000, // ms - longer display for easier hits
  MOLE_DISPLAY_MAX: 1800, // ms
  BOMB_PROBABILITY: 0.15, // 15% - more bombs for challenge
  COMBO_MULTIPLIER: 0.5, // Each combo adds 50% more points
  BOMB_PENALTY: -3,
  NORMAL_SCORE: 1,
} as const;

export interface HoleState {
  id: number;
  hasMole: boolean;
  isBomb: boolean;
  appearTime: number;
  hideTime: number;
}

export interface GameState {
  score: number;
  timeLeft: number;
  combo: number;
  isPlaying: boolean;
  isPaused: boolean;
  holes: HoleState[];
  totalHits: number;
  totalMisses: number;
}

export const initialGameState: GameState = {
  score: 0,
  timeLeft: GAME_CONFIG.DURATION,
  combo: 0,
  isPlaying: false,
  isPaused: false,
  holes: Array.from({ length: GAME_CONFIG.HOLES_COUNT }, (_, i) => ({
    id: i,
    hasMole: false,
    isBomb: false,
    appearTime: 0,
    hideTime: 0,
  })),
  totalHits: 0,
  totalMisses: 0,
};

/**
 * Calculate score for a hit
 */
export function calculateHitScore(isBomb: boolean, combo: number): number {
  if (isBomb) {
    return GAME_CONFIG.BOMB_PENALTY;
  }
  
  // Base score + combo multiplier (starts from combo 1!)
  // combo 0: 1 point
  // combo 1: 1.5 points (1 + 1*0.5)
  // combo 2: 2 points (1 + 2*0.5)
  // combo 3: 2.5 points (1 + 3*0.5)
  const comboBonus = Math.floor(combo * GAME_CONFIG.COMBO_MULTIPLIER);
  
  return GAME_CONFIG.NORMAL_SCORE + comboBonus;
}

/**
 * Generate random mole appearance delay
 */
export function getRandomAppearDelay(): number {
  return Math.random() * (GAME_CONFIG.MOLE_APPEAR_MAX - GAME_CONFIG.MOLE_APPEAR_MIN) + GAME_CONFIG.MOLE_APPEAR_MIN;
}

/**
 * Generate random mole display duration
 */
export function getRandomDisplayDuration(): number {
  return Math.random() * (GAME_CONFIG.MOLE_DISPLAY_MAX - GAME_CONFIG.MOLE_DISPLAY_MIN) + GAME_CONFIG.MOLE_DISPLAY_MIN;
}

/**
 * Determine if mole should be a bomb
 */
export function shouldBeBomb(): boolean {
  return Math.random() < GAME_CONFIG.BOMB_PROBABILITY;
}

/**
 * Select random hole that doesn't have a mole
 */
export function selectRandomEmptyHole(holes: HoleState[]): number {
  const emptyHoles = holes.filter(h => !h.hasMole).map(h => h.id);
  if (emptyHoles.length === 0) return -1;
  return emptyHoles[Math.floor(Math.random() * emptyHoles.length)];
}

