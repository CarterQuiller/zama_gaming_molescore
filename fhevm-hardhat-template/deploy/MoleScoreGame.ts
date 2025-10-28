import { DeployFunction } from "hardhat-deploy/types";
import { HardhatRuntimeEnvironment } from "hardhat/types";

const func: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();
  const { deploy } = hre.deployments;

  const deployed = await deploy("MoleScoreGame", {
    from: deployer,
    args: [],
    log: true,
    skipIfAlreadyDeployed: false,
  });

  console.log(`✅ MoleScoreGame deployed at: ${deployed.address}`);
  console.log(`   Network: ${hre.network.name}`);
  console.log(`   Deployer: ${deployer}`);
};

export default func;
func.id = "deploy_molescore_game";
func.tags = ["MoleScoreGame"];

