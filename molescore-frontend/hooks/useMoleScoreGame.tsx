/**
 * MoleScoreGame Contract Interaction Hook
 */

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { Contract, type BrowserProvider } from "ethers";
import { MoleScoreGameABI } from "@/abi/MoleScoreGameABI";
import { getMoleScoreGameAddress } from "@/abi/MoleScoreGameAddresses";
import { useFhevm } from "@/fhevm/useFhevm";
import { FhevmDecryptionSignature } from "@/fhevm/FhevmDecryptionSignature";
import { GenericStringInMemoryStorage } from "@/fhevm/GenericStringStorage";

export interface PlayerStats {
  gamesPlayed: bigint;
  totalScore: string; // encrypted handle
  bestScore: string; // encrypted handle
  achievementFlags: bigint;
  firstPlayTime: bigint;
  lastPlayTime: bigint;
}

export interface LeaderboardEntry {
  player: string;
  bestScore: string; // encrypted handle
  gamesPlayed: bigint;
}

export interface GameRecord {
  encryptedScore: string;
  timestamp: bigint;
  gameId: bigint;
}

export function useMoleScoreGame(
  provider: BrowserProvider | null,
  address: string | null,
  chainId: number | null
) {
  const { instance: fhevmInstance, mode } = useFhevm(provider, chainId);
  
  const [contract, setContract] = useState<Contract | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDecrypting, setIsDecrypting] = useState(false);
  const [playerStats, setPlayerStats] = useState<PlayerStats | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [gameRecords, setGameRecords] = useState<GameRecord[]>([]);
  const [decryptedScores, setDecryptedScores] = useState<Map<string, number>>(new Map());
  
  // Storage for decryption signatures
  const storageRef = useRef(new GenericStringInMemoryStorage());

  /**
   * Initialize contract
   */
  useEffect(() => {
    if (!provider || !chainId) {
      setContract(null);
      return;
    }

    const initContract = async () => {
      try {
        const networkName = chainId === 31337 ? "localhost" : "sepolia";
        const contractAddress = getMoleScoreGameAddress(networkName);
        
        const signer = await provider.getSigner();
        const contractInstance = new Contract(
          contractAddress,
          MoleScoreGameABI,
          signer
        );

        setContract(contractInstance);
        console.log("[MoleScoreGame] Contract initialized:", contractAddress);
      } catch (error) {
        console.error("[MoleScoreGame] Failed to initialize contract:", error);
        setContract(null);
      }
    };

    initContract();
  }, [provider, chainId]);

  /**
   * Submit encrypted score
   */
  const submitScore = useCallback(async (score: number): Promise<boolean> => {
    if (!contract || !address || !fhevmInstance) {
      console.error("[MoleScoreGame] Missing dependencies for submit");
      return false;
    }

    try {
      setIsSubmitting(true);
      console.log("[MoleScoreGame] Submitting score:", score);

      // Encrypt score
      const contractAddress = await contract.getAddress();
      const encryptedInput = await fhevmInstance
        .createEncryptedInput(contractAddress, address)
        .add32(score)
        .encrypt();

      console.log("[MoleScoreGame] Encrypted input:", encryptedInput);

      // Submit transaction
      const tx = await contract.submitScore(
        encryptedInput.handles[0],
        encryptedInput.inputProof
      );

      console.log("[MoleScoreGame] Transaction sent:", tx.hash);
      
      const receipt = await tx.wait();
      console.log("[MoleScoreGame] Transaction confirmed:", receipt.hash);

      // Refresh player stats
      await fetchPlayerStats(address);

      setIsSubmitting(false);
      return true;
    } catch (error: any) {
      console.error("[MoleScoreGame] Submit failed:", error);
      setIsSubmitting(false);
      throw error;
    }
  }, [contract, address, fhevmInstance]);

  /**
   * Fetch player stats
   */
  const fetchPlayerStats = useCallback(async (playerAddress?: string) => {
    if (!contract) return;
    
    const target = playerAddress || address;
    if (!target) return;

    try {
      const stats = await contract.getPlayerStats(target);
      setPlayerStats({
        gamesPlayed: stats.gamesPlayed,
        totalScore: stats.totalScore?.toString() || "0",
        bestScore: stats.bestScore?.toString() || "0",
        achievementFlags: stats.achievementFlags,
        firstPlayTime: stats.firstPlayTime,
        lastPlayTime: stats.lastPlayTime,
      });
      console.log("[MoleScoreGame] Player stats fetched:", stats);
    } catch (error) {
      console.error("[MoleScoreGame] Failed to fetch player stats:", error);
    }
  }, [contract, address]);

  /**
   * Fetch leaderboard (using individual getLeaderboardEntry calls)
   */
  const fetchLeaderboard = useCallback(async () => {
    if (!contract) {
      console.log("[MoleScoreGame] fetchLeaderboard: No contract");
      return;
    }

    try {
      console.log("[MoleScoreGame] Fetching leaderboard...");
      
      // Get leaderboard size first
      const size = await contract.getLeaderboardSize();
      const leaderboardSize = Number(size);
      
      console.log("[MoleScoreGame] Leaderboard size:", leaderboardSize);
      
      if (leaderboardSize === 0) {
        console.log("[MoleScoreGame] Leaderboard is empty");
        setLeaderboard([]);
        return;
      }
      
      // Fetch individual entries
      const entries: LeaderboardEntry[] = [];
      for (let i = 0; i < Math.min(leaderboardSize, 10); i++) {
        try {
          console.log(`[MoleScoreGame] Fetching entry ${i}...`);
          const entry = await contract.getLeaderboardEntry(i);
          
          console.log(`[MoleScoreGame] Raw entry ${i}:`, entry);
          
          // The contract returns LeaderboardEntry with fields:
          // - player (address)
          // - encryptedTopScore (euint32)
          // - totalGames (uint32)
          const bestScoreStr = entry.encryptedTopScore?.toString() || entry[1]?.toString() || "0";
          const gamesPlayedBigInt = entry.totalGames || entry[2] || 0n;
          
          console.log(`[MoleScoreGame] Leaderboard entry ${i}:`, {
            player: entry.player || entry[0],
            bestScore: bestScoreStr,
            gamesPlayed: gamesPlayedBigInt.toString(),
          });
          
          entries.push({
            player: entry.player || entry[0],
            bestScore: bestScoreStr,
            gamesPlayed: gamesPlayedBigInt,
          });
        } catch (err) {
          console.error(`[MoleScoreGame] Failed to fetch leaderboard entry ${i}:`, err);
        }
      }
      
      console.log("[MoleScoreGame] Setting leaderboard with", entries.length, "entries:", entries);
      setLeaderboard(entries);
    } catch (error) {
      console.error("[MoleScoreGame] Failed to fetch leaderboard:", error);
    }
  }, [contract]);

  /**
   * Fetch game records (using individual getPlayerRecord calls)
   */
  const fetchGameRecords = useCallback(async (playerAddress?: string) => {
    if (!contract) return;
    
    const target = playerAddress || address;
    if (!target) return;

    try {
      // Get player stats to know how many records exist
      const stats = await contract.getPlayerStats(target);
      const gamesPlayed = Number(stats.gamesPlayed);
      
      if (gamesPlayed === 0) {
        setGameRecords([]);
        return;
      }
      
      // Fetch individual records
      const records: GameRecord[] = [];
      for (let i = 0; i < gamesPlayed; i++) {
        try {
          const record = await contract.getPlayerRecord(target, i);
          records.push({
            encryptedScore: record.encryptedScore?.toString() || "0",
            timestamp: record.timestamp,
            gameId: record.gameId,
          });
        } catch (err) {
          console.warn(`[MoleScoreGame] Failed to fetch record ${i}:`, err);
        }
      }
      
      setGameRecords(records);
      console.log("[MoleScoreGame] Game records fetched:", records.length);
    } catch (error) {
      console.error("[MoleScoreGame] Failed to fetch game records:", error);
    }
  }, [contract, address]);

  /**
   * Decrypt score
   */
  const decryptScore = useCallback(async (
    encryptedScoreHandle: string
  ): Promise<number | null> => {
    if (!fhevmInstance || !address || !contract || !provider) {
      console.error("[MoleScoreGame] Missing dependencies for decrypt");
      return null;
    }

    // Validate handle
    if (!encryptedScoreHandle || encryptedScoreHandle === "0" || encryptedScoreHandle === "0x0") {
      console.warn("[MoleScoreGame] Invalid or zero handle, skipping decrypt");
      return 0;
    }

    // Check cache first
    if (decryptedScores.has(encryptedScoreHandle)) {
      return decryptedScores.get(encryptedScoreHandle)!;
    }

    try {
      setIsDecrypting(true);
      console.log("[MoleScoreGame] Decrypting score:", encryptedScoreHandle);

      const contractAddress = await contract.getAddress();
      const signer = await provider.getSigner();
      
      // Load or create decryption signature using FhevmDecryptionSignature
      const sig = await FhevmDecryptionSignature.loadOrSign(
        fhevmInstance,
        [contractAddress as `0x${string}`],
        signer,
        storageRef.current
      );

      if (!sig) {
        console.error("[MoleScoreGame] Failed to get decryption signature");
        setIsDecrypting(false);
        return null;
      }

      console.log("[MoleScoreGame] Got signature, calling userDecrypt...");

      // Call userDecrypt with all signature parameters
      const handleBigInt = BigInt(encryptedScoreHandle);
      const res = await fhevmInstance.userDecrypt(
        [{ handle: encryptedScoreHandle, contractAddress }],
        sig.privateKey,
        sig.publicKey,
        sig.signature,
        sig.contractAddresses,
        sig.userAddress,
        sig.startTimestamp,
        sig.durationDays
      );

      const score = Number(res[encryptedScoreHandle]);
      
      // Cache result
      setDecryptedScores(prev => new Map(prev).set(encryptedScoreHandle, score));
      
      console.log("[MoleScoreGame] Decrypted score:", score);
      setIsDecrypting(false);
      return score;
    } catch (error) {
      console.error("[MoleScoreGame] Decrypt failed:", error);
      setIsDecrypting(false);
      return null;
    }
  }, [fhevmInstance, address, contract, provider, decryptedScores]);

  /**
   * Get global stats
   */
  const fetchGlobalStats = useCallback(async () => {
    if (!contract) return null;

    try {
      const [totalScore, totalGames] = await contract.getGlobalAverage();
      const maxScore = await contract.globalMaxScore();
      const totalPlayers = await contract.totalPlayers();

      return {
        totalScore,
        totalGames,
        maxScore,
        totalPlayers,
      };
    } catch (error) {
      console.error("[MoleScoreGame] Failed to fetch global stats:", error);
      return null;
    }
  }, [contract]);

  /**
   * Auto-fetch on mount
   */
  useEffect(() => {
    if (contract && address) {
      fetchPlayerStats();
      fetchGameRecords();
      fetchLeaderboard();
    }
  }, [contract, address, fetchPlayerStats, fetchGameRecords, fetchLeaderboard]);

  return {
    contract,
    fhevmInstance,
    fhevmMode: mode,
    isSubmitting,
    isDecrypting,
    playerStats,
    leaderboard,
    gameRecords,
    decryptedScores,
    submitScore,
    fetchPlayerStats,
    fetchLeaderboard,
    fetchGameRecords,
    fetchGlobalStats,
    decryptScore,
  };
}

