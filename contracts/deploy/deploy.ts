import { DeployFunction } from "hardhat-deploy/types";
import { HardhatRuntimeEnvironment } from "hardhat/types";

const func: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();
  const { deploy } = hre.deployments;

  const deployedFamePoints = await deploy("FamePoints", {
    from: deployer,
    log: true,
    waitConfirmations: 1,
  });

  console.log(`FamePoints contract: `, deployedFamePoints.address);
};
export default func;
func.id = "deploy_famePoints"; // id required to prevent reexecution
func.tags = ["FamePoints"];

