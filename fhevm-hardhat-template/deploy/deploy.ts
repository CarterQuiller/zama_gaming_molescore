import { DeployFunction } from "hardhat-deploy/types";
import { HardhatRuntimeEnvironment } from "hardhat/types";

const func: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();
  const { deploy } = hre.deployments;

  // Deploy FHECounter
  const deployedFHECounter = await deploy("FHECounter", {
    from: deployer,
    log: true,
  });

  console.log(`FHECounter contract: `, deployedFHECounter.address);
  
  // Deploy MoleScoreGame
  const deployedMoleScore = await deploy("MoleScoreGame", {
    from: deployer,
    log: true,
  });

  console.log(`MoleScoreGame contract: `, deployedMoleScore.address);
};
export default func;
func.id = "deploy_contracts";
func.tags = ["FHECounter", "MoleScoreGame"];
