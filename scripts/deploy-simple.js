const { ethers } = require("hardhat");

async function main() {
  console.log("Deploying Simple VITA Coin System...");

  // 获取签名者
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with the account:", deployer.address);
  console.log("Account balance:", (await deployer.provider.getBalance(deployer.address)).toString());

  try {
    // 部署一个简单的 ERC20 代币作为 VITA Coin
    console.log("Deploying SimpleVITA Coin...");
    
    const SimpleVITACoin = await ethers.getContractFactory("SimpleVITACoin");
    const vitaCoin = await SimpleVITACoin.deploy(
      "VITA Coin",
      "VITA",
      ethers.parseEther("1000000") // 1M tokens max supply
    );
    
    await vitaCoin.waitForDeployment();
    const vitaCoinAddress = await vitaCoin.getAddress();
    
    console.log("SimpleVITACoin deployed to:", vitaCoinAddress);
    
    // 铸造一些初始代币
    console.log("Minting initial tokens...");
    await vitaCoin.mint(deployer.address, ethers.parseEther("10000"));
    
    console.log("Deployment completed successfully!");
    console.log("\n=== Contract Addresses ===");
    console.log("VITA Coin:", vitaCoinAddress);
    
    console.log("\n=== Token Info ===");
    console.log("Name:", await vitaCoin.name());
    console.log("Symbol:", await vitaCoin.symbol());
    console.log("Total Supply:", ethers.formatEther(await vitaCoin.totalSupply()));
    console.log("Deployer Balance:", ethers.formatEther(await vitaCoin.balanceOf(deployer.address)));
    
    return {
      vitaCoin: vitaCoinAddress
    };
    
  } catch (error) {
    console.error("Deployment failed:", error);
    throw error;
  }
}

// 如果直接运行此脚本，则执行main函数
if (require.main === module) {
  main()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}

module.exports = main;
