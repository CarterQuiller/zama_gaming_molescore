// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {FHE, euint32, ebool, externalEuint32} from "@fhevm/solidity/lib/FHE.sol";
import {SepoliaConfig} from "@fhevm/solidity/config/ZamaConfig.sol";

/// @title Encrypted MoleScore Game
/// @notice Privacy-preserving whack-a-mole game with encrypted scores
/// @dev Uses FHEVM for homomorphic encryption of player scores
contract MoleScoreGame is SepoliaConfig {
    // ==================== Constants ====================
    
    uint32 constant ACHIEVEMENT_FIRST_GAME = 1 << 0;  // 0x01
    uint32 constant ACHIEVEMENT_10X_COMBO = 1 << 1;   // 0x02
    uint32 constant ACHIEVEMENT_100_SCORE = 1 << 2;   // 0x04
    uint32 constant ACHIEVEMENT_100_GAMES = 1 << 3;   // 0x08
    uint32 constant ACHIEVEMENT_PERFECT = 1 << 4;     // 0x10
    
    uint256 constant MAX_LEADERBOARD_SIZE = 100;
    
    // ==================== Data Structures ====================
    
    /// @notice Individual game record with encrypted score
    struct GameRecord {
        euint32 encryptedScore;
        uint256 timestamp;
        uint32 gameId;
    }
    
    /// @notice Player statistics
    struct PlayerStats {
        euint32 totalScore;       // Cumulative encrypted total score
        euint32 bestScore;        // Encrypted best score
        uint32 gamesPlayed;       // Number of games played (plaintext)
        uint32 achievementFlags;  // Achievement bit flags (plaintext)
        uint256 firstPlayTime;    // First game timestamp
        uint256 lastPlayTime;     // Last game timestamp
    }
    
    /// @notice Leaderboard entry
    struct LeaderboardEntry {
        address player;
        euint32 encryptedTopScore;
        uint32 totalGames;
    }
    
    // ==================== State Variables ====================
    
    /// @notice Player game records
    mapping(address => GameRecord[]) public playerRecords;
    
    /// @notice Player statistics
    mapping(address => PlayerStats) public playerStats;
    
    /// @notice Leaderboard (Top 100)
    LeaderboardEntry[] public leaderboard;
    
    /// @notice Player rank index in leaderboard (1-based, 0 = not on board)
    mapping(address => uint256) public playerRankIndex;
    
    /// @notice Global statistics
    euint32 public globalTotalScore;
    euint32 public globalMaxScore;
    uint32 public totalGamesPlayed;
    uint32 public totalPlayers;
    
    /// @notice Next game ID
    uint32 public nextGameId;
    
    // ==================== Events ====================
    
    /// @notice Emitted when a score is submitted
    event ScoreSubmitted(
        address indexed player,
        uint32 indexed gameId,
        uint256 timestamp
    );
    
    /// @notice Emitted when a player achieves a new high score
    event NewHighScore(address indexed player, uint32 gameId);
    
    /// @notice Emitted when an achievement is unlocked
    event AchievementUnlocked(
        address indexed player,
        uint32 achievementFlag
    );
    
    // ==================== Constructor ====================
    
    constructor() {
        // Initialize global statistics
        globalMaxScore = FHE.asEuint32(0);
        globalTotalScore = FHE.asEuint32(0);
        
        // Grant contract access to global stats
        FHE.allowThis(globalMaxScore);
        FHE.allowThis(globalTotalScore);
    }
    
    // ==================== Core Functions ====================
    
    /// @notice Submit an encrypted game score
    /// @param inputEuint32 External encrypted score from the game
    /// @param inputProof Proof for the encrypted input
    function submitScore(externalEuint32 inputEuint32, bytes calldata inputProof) external {
        euint32 score = FHE.fromExternal(inputEuint32, inputProof);
        uint32 gameId = nextGameId++;
        
        // Record game
        playerRecords[msg.sender].push(GameRecord({
            encryptedScore: score,
            timestamp: block.timestamp,
            gameId: gameId
        }));
        
        // Update player statistics
        PlayerStats storage stats = playerStats[msg.sender];
        
        // First game logic
        if (stats.gamesPlayed == 0) {
            stats.firstPlayTime = block.timestamp;
            stats.totalScore = score;
            stats.bestScore = score;
            totalPlayers++;
            
            // Grant contract access to player's encrypted stats
            FHE.allowThis(stats.totalScore);
            FHE.allowThis(stats.bestScore);
            
            // Unlock first game achievement
            stats.achievementFlags |= ACHIEVEMENT_FIRST_GAME;
            emit AchievementUnlocked(msg.sender, ACHIEVEMENT_FIRST_GAME);
        } else {
            // Add to total score
            stats.totalScore = FHE.add(stats.totalScore, score);
            FHE.allowThis(stats.totalScore);
            
            // Update best score if current score is higher
            ebool isNewBest = FHE.gt(score, stats.bestScore);
            stats.bestScore = FHE.select(isNewBest, score, stats.bestScore);
            FHE.allowThis(stats.bestScore);
        }
        
        stats.gamesPlayed++;
        stats.lastPlayTime = block.timestamp;
        
        // Check achievements
        _checkAchievements(msg.sender, stats);
        
        // Update global statistics
        globalTotalScore = FHE.add(globalTotalScore, score);
        FHE.allowThis(globalTotalScore);
        
        ebool isGlobalMax = FHE.gt(score, globalMaxScore);
        globalMaxScore = FHE.select(isGlobalMax, score, globalMaxScore);
        FHE.allowThis(globalMaxScore);
        
        totalGamesPlayed++;
        
        // Update leaderboard
        _updateLeaderboard(msg.sender, stats.bestScore, stats.gamesPlayed);
        
        // Grant access permissions to player
        FHE.allow(score, msg.sender);
        FHE.allow(stats.totalScore, msg.sender);
        FHE.allow(stats.bestScore, msg.sender);
        
        emit ScoreSubmitted(msg.sender, gameId, block.timestamp);
    }
    
    /// @notice Check and unlock achievements based on score and stats
    /// @param player Player address
    /// @param stats Player statistics
    /// @dev Achievement checks based on plaintext game count
    function _checkAchievements(
        address player,
        PlayerStats storage stats
    ) internal {
        // Check 100 games achievement
        if ((stats.achievementFlags & ACHIEVEMENT_100_GAMES) == 0) {
            if (stats.gamesPlayed >= 100) {
                stats.achievementFlags |= ACHIEVEMENT_100_GAMES;
                emit AchievementUnlocked(player, ACHIEVEMENT_100_GAMES);
            }
        }
        
        // Note: Score-based achievements (100+ score, 150+ score) would require
        // decryption oracle or client-side verification, which is omitted for simplicity.
        // In production, use Zama's decryption oracle for threshold-based achievements.
    }
    
    /// @notice Update leaderboard with player's best score
    /// @param player Player address
    /// @param bestScore Player's best encrypted score
    /// @param gamesPlayed Total games played
    function _updateLeaderboard(
        address player,
        euint32 bestScore,
        uint32 gamesPlayed
    ) internal {
        uint256 index = playerRankIndex[player];
        
        if (index > 0) {
            // Player already on leaderboard, update stats
            leaderboard[index - 1].encryptedTopScore = bestScore;
            leaderboard[index - 1].totalGames = gamesPlayed;
        } else if (leaderboard.length < MAX_LEADERBOARD_SIZE) {
            // Add new player to leaderboard if not full
            leaderboard.push(LeaderboardEntry({
                player: player,
                encryptedTopScore: bestScore,
                totalGames: gamesPlayed
            }));
            playerRankIndex[player] = leaderboard.length;
        }
        // Note: Full sorting implementation would require off-chain sorting
        // or complex on-chain insertion sort with FHE comparisons
    }
    
    // ==================== Query Functions ====================
    
    /// @notice Get number of game records for a player
    /// @param player Player address
    /// @return Number of game records
    function getPlayerRecordCount(address player) 
        external 
        view 
        returns (uint256) 
    {
        return playerRecords[player].length;
    }
    
    /// @notice Get a specific game record for a player
    /// @param player Player address
    /// @param index Record index
    /// @return Game record
    function getPlayerRecord(address player, uint256 index)
        external
        view
        returns (GameRecord memory)
    {
        require(index < playerRecords[player].length, "Invalid index");
        return playerRecords[player][index];
    }
    
    /// @notice Get leaderboard size
    /// @return Number of players on leaderboard
    function getLeaderboardSize() external view returns (uint256) {
        return leaderboard.length;
    }
    
    /// @notice Get leaderboard entry at index
    /// @param index Leaderboard index
    /// @return Leaderboard entry
    function getLeaderboardEntry(uint256 index)
        external
        view
        returns (LeaderboardEntry memory)
    {
        require(index < leaderboard.length, "Invalid index");
        return leaderboard[index];
    }
    
    /// @notice Get encrypted global average score (approximate)
    /// @return Encrypted total score (divide by totalGamesPlayed off-chain for average)
    /// @dev Division is not supported in FHE, so return total score for off-chain calculation
    function getGlobalAverage() external view returns (euint32, uint32) {
        return (globalTotalScore, totalGamesPlayed);
    }
    
    /// @notice Grant access to global statistics for a user
    /// @param user User address to grant access
    function allowGlobalStats(address user) external {
        FHE.allow(globalTotalScore, user);
        FHE.allow(globalMaxScore, user);
    }
    
    /// @notice Grant access to player's own statistics
    /// @dev Called by player to enable decryption of their stats
    function allowMyStats() external {
        PlayerStats storage stats = playerStats[msg.sender];
        FHE.allow(stats.totalScore, msg.sender);
        FHE.allow(stats.bestScore, msg.sender);
    }
    
    /// @notice Get player statistics (encrypted values require allowMyStats first)
    /// @param player Player address
    /// @return Player statistics
    function getPlayerStats(address player) 
        external 
        view 
        returns (PlayerStats memory) 
    {
        return playerStats[player];
    }
}

