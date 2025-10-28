import { expect } from "chai";
import { ethers, deployments, fhevm } from "hardhat";
import { MoleScoreGame } from "../types";
import { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";

describe("MoleScoreGame", function () {
  let game: MoleScoreGame;
  let alice: HardhatEthersSigner;
  let bob: HardhatEthersSigner;
  let carol: HardhatEthersSigner;
  let gameAddress: string;

  beforeEach(async function () {
    // Check if running on mock
    if (!fhevm.isMock) {
      console.warn("This test suite requires FHEVM mock environment");
      this.skip();
    }

    [alice, bob, carol] = await ethers.getSigners();
    
    await deployments.fixture(["MoleScoreGame"]);
    const gameDeployment = await deployments.get("MoleScoreGame");
    gameAddress = gameDeployment.address;
    game = await ethers.getContractAt("MoleScoreGame", gameAddress);
  });

  describe("Score Submission", function () {
    it("should submit encrypted score successfully", async function () {
      const score = 42;
      const encryptedScore = await fhevm
        .createEncryptedInput(gameAddress, alice.address)
        .add32(score)
        .encrypt();
      
      await expect(
        game.connect(alice).submitScore(encryptedScore.handles[0], encryptedScore.inputProof)
      )
        .to.emit(game, "ScoreSubmitted")
        .to.emit(game, "AchievementUnlocked");
      
      const stats = await game.getPlayerStats(alice.address);
      expect(stats.gamesPlayed).to.equal(1);
      expect(await game.totalGamesPlayed()).to.equal(1);
      expect(await game.totalPlayers()).to.equal(1);
    });

    it("should handle multiple scores from same player", async function () {
      const score1 = 50;
      const score2 = 75;
      
      const encrypted1 = await fhevm
        .createEncryptedInput(gameAddress, alice.address)
        .add32(score1)
        .encrypt();
      const encrypted2 = await fhevm
        .createEncryptedInput(gameAddress, alice.address)
        .add32(score2)
        .encrypt();
      
      await game.connect(alice).submitScore(encrypted1.handles[0], encrypted1.inputProof);
      await game.connect(alice).submitScore(encrypted2.handles[0], encrypted2.inputProof);
      
      const stats = await game.getPlayerStats(alice.address);
      expect(stats.gamesPlayed).to.equal(2);
      
      const recordCount = await game.getPlayerRecordCount(alice.address);
      expect(recordCount).to.equal(2);
    });

    it("should handle multiple players", async function () {
      const aliceScore = 60;
      const bobScore = 40;
      
      const encryptedAlice = await fhevm
        .createEncryptedInput(gameAddress, alice.address)
        .add32(aliceScore)
        .encrypt();
      const encryptedBob = await fhevm
        .createEncryptedInput(gameAddress, bob.address)
        .add32(bobScore)
        .encrypt();
      
      await game.connect(alice).submitScore(encryptedAlice.handles[0], encryptedAlice.inputProof);
      await game.connect(bob).submitScore(encryptedBob.handles[0], encryptedBob.inputProof);
      
      expect(await game.totalPlayers()).to.equal(2);
      expect(await game.totalGamesPlayed()).to.equal(2);
      
      const aliceStats = await game.getPlayerStats(alice.address);
      const bobStats = await game.getPlayerStats(bob.address);
      
      expect(aliceStats.gamesPlayed).to.equal(1);
      expect(bobStats.gamesPlayed).to.equal(1);
    });
  });

  describe("Player Statistics", function () {
    it("should correctly track games played", async function () {
      const scores = [30, 45, 60];
      
      for (const score of scores) {
        const encrypted = await fhevm
          .createEncryptedInput(gameAddress, alice.address)
          .add32(score)
          .encrypt();
        await game.connect(alice).submitScore(encrypted.handles[0], encrypted.inputProof);
      }
      
      const stats = await game.getPlayerStats(alice.address);
      expect(stats.gamesPlayed).to.equal(scores.length);
    });

    it("should record first and last play time", async function () {
      const score = 50;
      const encrypted = await fhevm
        .createEncryptedInput(gameAddress, alice.address)
        .add32(score)
        .encrypt();
      
      await game.connect(alice).submitScore(encrypted.handles[0], encrypted.inputProof);
      
      const stats = await game.getPlayerStats(alice.address);
      expect(stats.firstPlayTime).to.be.gt(0);
      expect(stats.lastPlayTime).to.be.gt(0);
      expect(stats.firstPlayTime).to.equal(stats.lastPlayTime);
    });
  });

  describe("Leaderboard", function () {
    it("should add players to leaderboard", async function () {
      const score1 = 100;
      const score2 = 80;
      
      const encrypted1 = await fhevm
        .createEncryptedInput(gameAddress, alice.address)
        .add32(score1)
        .encrypt();
      const encrypted2 = await fhevm
        .createEncryptedInput(gameAddress, bob.address)
        .add32(score2)
        .encrypt();
      
      await game.connect(alice).submitScore(encrypted1.handles[0], encrypted1.inputProof);
      await game.connect(bob).submitScore(encrypted2.handles[0], encrypted2.inputProof);
      
      const leaderboardSize = await game.getLeaderboardSize();
      expect(leaderboardSize).to.equal(2);
      
      const entry0 = await game.getLeaderboardEntry(0);
      const entry1 = await game.getLeaderboardEntry(1);
      
      expect(entry0.player).to.equal(alice.address);
      expect(entry1.player).to.equal(bob.address);
    });

    it("should update player stats in leaderboard", async function () {
      const score1 = 50;
      const score2 = 70;
      
      const encrypted1 = await fhevm
        .createEncryptedInput(gameAddress, alice.address)
        .add32(score1)
        .encrypt();
      await game.connect(alice).submitScore(encrypted1.handles[0], encrypted1.inputProof);
      
      let leaderboardSize = await game.getLeaderboardSize();
      expect(leaderboardSize).to.equal(1);
      
      const encrypted2 = await fhevm
        .createEncryptedInput(gameAddress, alice.address)
        .add32(score2)
        .encrypt();
      await game.connect(alice).submitScore(encrypted2.handles[0], encrypted2.inputProof);
      
      leaderboardSize = await game.getLeaderboardSize();
      expect(leaderboardSize).to.equal(1); // Still 1 player
      
      const entry = await game.getLeaderboardEntry(0);
      expect(entry.totalGames).to.equal(2);
    });

    it("should track player rank index", async function () {
      const encrypted = await fhevm
        .createEncryptedInput(gameAddress, alice.address)
        .add32(90)
        .encrypt();
      await game.connect(alice).submitScore(encrypted.handles[0], encrypted.inputProof);
      
      const rankIndex = await game.playerRankIndex(alice.address);
      expect(rankIndex).to.equal(1); // 1-based index
    });
  });

  describe("Game Records", function () {
    it("should store game records correctly", async function () {
      const scores = [40, 55, 70];
      
      for (const score of scores) {
        const encrypted = await fhevm
          .createEncryptedInput(gameAddress, alice.address)
          .add32(score)
          .encrypt();
        await game.connect(alice).submitScore(encrypted.handles[0], encrypted.inputProof);
      }
      
      const recordCount = await game.getPlayerRecordCount(alice.address);
      expect(recordCount).to.equal(scores.length);
      
      const record0 = await game.getPlayerRecord(alice.address, 0);
      expect(record0.gameId).to.equal(0);
      expect(record0.timestamp).to.be.gt(0);
      
      const record2 = await game.getPlayerRecord(alice.address, 2);
      expect(record2.gameId).to.equal(2);
    });

    it("should revert for invalid record index", async function () {
      const encrypted = await fhevm
        .createEncryptedInput(gameAddress, alice.address)
        .add32(50)
        .encrypt();
      await game.connect(alice).submitScore(encrypted.handles[0], encrypted.inputProof);
      
      await expect(
        game.getPlayerRecord(alice.address, 5)
      ).to.be.revertedWith("Invalid index");
    });
  });

  describe("Achievements", function () {
    it("should unlock FIRST_GAME achievement", async function () {
      const encrypted = await fhevm
        .createEncryptedInput(gameAddress, alice.address)
        .add32(50)
        .encrypt();
      
      await expect(game.connect(alice).submitScore(encrypted.handles[0], encrypted.inputProof))
        .to.emit(game, "AchievementUnlocked")
        .withArgs(alice.address, 1); // ACHIEVEMENT_FIRST_GAME = 0x01
      
      const stats = await game.getPlayerStats(alice.address);
      expect(Number(stats.achievementFlags) & 1).to.equal(1);
    });
  });

  describe("Global Statistics", function () {
    it("should track total games played globally", async function () {
      const encrypted1 = await fhevm
        .createEncryptedInput(gameAddress, alice.address)
        .add32(50)
        .encrypt();
      const encrypted2 = await fhevm
        .createEncryptedInput(gameAddress, bob.address)
        .add32(60)
        .encrypt();
      const encrypted3 = await fhevm
        .createEncryptedInput(gameAddress, alice.address)
        .add32(70)
        .encrypt();
      
      await game.connect(alice).submitScore(encrypted1.handles[0], encrypted1.inputProof);
      await game.connect(bob).submitScore(encrypted2.handles[0], encrypted2.inputProof);
      await game.connect(alice).submitScore(encrypted3.handles[0], encrypted3.inputProof);
      
      expect(await game.totalGamesPlayed()).to.equal(3);
    });

    it("should allow users to access global stats", async function () {
      const encrypted = await fhevm
        .createEncryptedInput(gameAddress, alice.address)
        .add32(80)
        .encrypt();
      await game.connect(alice).submitScore(encrypted.handles[0], encrypted.inputProof);
      
      await game.allowGlobalStats(bob.address);
      
      // Bob should now be able to access global stats
      const globalMax = await game.globalMaxScore();
      const globalTotal = await game.globalTotalScore();
      
      // Verify values exist (encrypted)
      expect(globalMax).to.not.equal(0);
      expect(globalTotal).to.not.equal(0);
    });
  });
});
