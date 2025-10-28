import { task } from "hardhat/config";
import type { TaskArguments } from "hardhat/types";

task("molescore:submit", "Submit an encrypted score")
  .addParam("score", "Score value (plaintext)")
  .setAction(async function (taskArguments: TaskArguments, hre) {
    const { ethers, deployments } = hre;
    const [signer] = await ethers.getSigners();
    
    const gameDeployment = await deployments.get("MoleScoreGame");
    const game = await ethers.getContractAt("MoleScoreGame", gameDeployment.address);
    
    console.log(`Submitting score: ${taskArguments.score}`);
    console.log(`From: ${signer.address}`);
    
    // Check if running on mock
    const { fhevm } = hre;
    if (!fhevm || !fhevm.isMock) {
      console.error("This task requires FHEVM mock environment");
      console.error("Run: npx hardhat node");
      return;
    }
    
    // Encrypt score
    const encryptedScore = await fhevm
      .createEncryptedInput(gameDeployment.address, signer.address)
      .add32(parseInt(taskArguments.score))
      .encrypt();
    
    // Submit to contract
    const tx = await game.submitScore(
      encryptedScore.handles[0],
      encryptedScore.inputProof
    );
    
    const receipt = await tx.wait();
    console.log(`✅ Score submitted! TX: ${receipt.hash}`);
    
    // Get stats
    const stats = await game.getPlayerStats(signer.address);
    console.log(`Games played: ${stats.gamesPlayed}`);
    console.log(`Achievement flags: 0x${stats.achievementFlags.toString(16)}`);
  });

task("molescore:stats", "Get player statistics")
  .addOptionalParam("player", "Player address (defaults to current signer)")
  .setAction(async function (taskArguments: TaskArguments, hre) {
    const { ethers, deployments } = hre;
    const [signer] = await ethers.getSigners();
    
    const playerAddress = taskArguments.player || signer.address;
    
    const gameDeployment = await deployments.get("MoleScoreGame");
    const game = await ethers.getContractAt("MoleScoreGame", gameDeployment.address);
    
    console.log(`Player: ${playerAddress}`);
    
    const stats = await game.getPlayerStats(playerAddress);
    console.log(`\n📊 Statistics:`);
    console.log(`   Games played: ${stats.gamesPlayed}`);
    console.log(`   First play: ${new Date(Number(stats.firstPlayTime) * 1000).toLocaleString()}`);
    console.log(`   Last play: ${new Date(Number(stats.lastPlayTime) * 1000).toLocaleString()}`);
    console.log(`   Achievement flags: 0x${stats.achievementFlags.toString(16)}`);
    
    // Decode achievements
    const achievements = [];
    if (stats.achievementFlags & 1) achievements.push("First Game");
    if (stats.achievementFlags & 2) achievements.push("10x Combo");
    if (stats.achievementFlags & 4) achievements.push("100+ Score");
    if (stats.achievementFlags & 8) achievements.push("100 Games");
    if (stats.achievementFlags & 16) achievements.push("Perfect Score (150+)");
    
    if (achievements.length > 0) {
      console.log(`\n🏅 Achievements:`);
      achievements.forEach(a => console.log(`   - ${a}`));
    }
    
    // Get record count
    const recordCount = await game.getPlayerRecordCount(playerAddress);
    console.log(`\n📜 Total records: ${recordCount}`);
  });

task("molescore:history", "Get player game history")
  .addOptionalParam("player", "Player address (defaults to current signer)")
  .addOptionalParam("limit", "Number of recent records to show", "10")
  .setAction(async function (taskArguments: TaskArguments, hre) {
    const { ethers, deployments } = hre;
    const [signer] = await ethers.getSigners();
    
    const playerAddress = taskArguments.player || signer.address;
    const limit = parseInt(taskArguments.limit);
    
    const gameDeployment = await deployments.get("MoleScoreGame");
    const game = await ethers.getContractAt("MoleScoreGame", gameDeployment.address);
    
    const recordCount = await game.getPlayerRecordCount(playerAddress);
    console.log(`Player: ${playerAddress}`);
    console.log(`Total records: ${recordCount}\n`);
    
    if (recordCount === 0n) {
      console.log("No game records found.");
      return;
    }
    
    const start = recordCount > BigInt(limit) ? Number(recordCount) - limit : 0;
    const end = Number(recordCount);
    
    console.log("📜 Recent Games:");
    for (let i = start; i < end; i++) {
      const record = await game.getPlayerRecord(playerAddress, i);
      const date = new Date(Number(record.timestamp) * 1000);
      console.log(`   Game #${record.gameId} - ${date.toLocaleString()}`);
      console.log(`      Encrypted score: ${record.encryptedScore}`);
    }
  });

task("molescore:leaderboard", "Show leaderboard")
  .addOptionalParam("limit", "Number of entries to show", "10")
  .setAction(async function (taskArguments: TaskArguments, hre) {
    const { ethers, deployments } = hre;
    
    const limit = parseInt(taskArguments.limit);
    
    const gameDeployment = await deployments.get("MoleScoreGame");
    const game = await ethers.getContractAt("MoleScoreGame", gameDeployment.address);
    
    const size = await game.getLeaderboardSize();
    console.log(`🏆 Leaderboard (Total: ${size} players)\n`);
    
    if (size === 0n) {
      console.log("Leaderboard is empty.");
      return;
    }
    
    const end = size > BigInt(limit) ? limit : Number(size);
    
    for (let i = 0; i < end; i++) {
      const entry = await game.getLeaderboardEntry(i);
      console.log(`Rank ${i + 1}:`);
      console.log(`   Player: ${entry.player}`);
      console.log(`   Games: ${entry.totalGames}`);
      console.log(`   Top Score (encrypted): ${entry.encryptedTopScore}\n`);
    }
  });

task("molescore:global", "Show global statistics")
  .setAction(async function (taskArguments: TaskArguments, hre) {
    const { ethers, deployments } = hre;
    
    const gameDeployment = await deployments.get("MoleScoreGame");
    const game = await ethers.getContractAt("MoleScoreGame", gameDeployment.address);
    
    const totalPlayers = await game.totalPlayers();
    const totalGames = await game.totalGamesPlayed();
    const globalTotal = await game.globalTotalScore();
    const globalMax = await game.globalMaxScore();
    
    console.log("🌍 Global Statistics:\n");
    console.log(`   Total Players: ${totalPlayers}`);
    console.log(`   Total Games: ${totalGames}`);
    console.log(`   Global Total Score (encrypted): ${globalTotal}`);
    console.log(`   Global Max Score (encrypted): ${globalMax}`);
    
    if (totalGames > 0) {
      const average = await game.getGlobalAverage();
      console.log(`   Global Average (encrypted): ${average}`);
    }
  });

task("molescore:decrypt", "Decrypt a player's score")
  .addParam("player", "Player address")
  .addParam("index", "Game record index")
  .setAction(async function (taskArguments: TaskArguments, hre) {
    const { ethers, deployments, fhevm } = hre;
    const [signer] = await ethers.getSigners();
    
    if (!fhevm || !fhevm.isMock) {
      console.error("This task requires FHEVM mock environment");
      return;
    }
    
    const gameDeployment = await deployments.get("MoleScoreGame");
    const game = await ethers.getContractAt("MoleScoreGame", gameDeployment.address);
    
    const playerAddress = taskArguments.player;
    const index = parseInt(taskArguments.index);
    
    const record = await game.getPlayerRecord(playerAddress, index);
    
    console.log(`Decrypting Game #${record.gameId} for ${playerAddress}...`);
    
    try {
      const decrypted = await fhevm.userDecryptEuint(
        1, // FhevmType.euint32
        record.encryptedScore,
        gameDeployment.address,
        signer
      );
      
      console.log(`✅ Score: ${decrypted}`);
    } catch (error) {
      console.error("Failed to decrypt. You may not have permission.");
      console.error(error);
    }
  });

