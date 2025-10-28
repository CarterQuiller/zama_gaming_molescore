/**
 * Utility Functions
 */

import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Combine class names with Tailwind merge
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format address to short form
 */
export function formatAddress(address: string, chars = 4): string {
  if (!address) return "";
  return `${address.slice(0, chars + 2)}...${address.slice(-chars)}`;
}

/**
 * Format timestamp to readable date
 */
export function formatDate(timestamp: number): string {
  return new Date(timestamp * 1000).toLocaleString();
}

/**
 * Format time remaining
 */
export function formatTimeRemaining(seconds: number): string {
  if (seconds <= 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

/**
 * Delay promise
 */
export function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Parse achievement flags
 */
export function parseAchievements(flags: number): string[] {
  const achievements: string[] = [];
  
  if (flags & 0x01) achievements.push("First Blood");
  if (flags & 0x02) achievements.push("Combo Master");
  if (flags & 0x04) achievements.push("Century Club");
  if (flags & 0x08) achievements.push("Marathon Runner");
  if (flags & 0x10) achievements.push("Perfect Score");
  
  return achievements;
}

/**
 * Get combo color based on combo count
 */
export function getComboColor(combo: number): string {
  if (combo >= 15) return "#EF4444"; // Red
  if (combo >= 10) return "#F59E0B"; // Amber
  if (combo >= 5) return "#10B981";  // Green
  return "#14B8A6"; // Teal
}

/**
 * Generate random int between min and max (inclusive)
 */
export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Shuffle array (Fisher-Yates)
 */
export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

