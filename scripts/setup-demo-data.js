const { ethers } = require("hardhat");

async function main() {
  console.log("Setting up demo data...");

  // 合约地址（从部署输出中获取）
  const GUIDECOIN_ADDRESS = "0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9";
  
  // 获取签名者
  const [deployer] = await ethers.getSigners();
  console.log("Setting up with account:", deployer.address);

  // 获取合约实例
  const guideCoin = await ethers.getContractAt("SimpleGuideCoin", GUIDECOIN_ADDRESS);

  try {
    console.log("Adding patent assets...");
    
    // 添加专利资产 1
    await guideCoin.addPatentAsset(
      "US10123456B2",
      "mRNA疫苗递送系统",
      ["Dr. Sarah Chen", "Dr. Michael Johnson"],
      25000000, // $25M valuation
      30, // 30% weight
      "QmYwAPJzv5CZsnA8rdHaSmKRvBohr5sFGvweJ6wGsHp7vy"
    );
    
    // 添加专利资产 2
    await guideCoin.addPatentAsset(
      "US10234567B2", 
      "癌症免疫治疗方法",
      ["Dr. Lisa Wang", "Dr. Robert Smith"],
      18000000, // $18M valuation
      25, // 25% weight
      "QmPChd2hVbrJ1bfo675WPtgBAeUpSBccR8ks2DxAY6CYxr"
    );
    
    // 添加专利资产 3
    await guideCoin.addPatentAsset(
      "US10345678B2",
      "基因编辑CRISPR技术",
      ["Dr. Emily Davis", "Dr. James Wilson"],
      32000000, // $32M valuation
      35, // 35% weight
      "QmNLei78zWmzUdbeRB3CiUfAizWUrbeeZh5K1rhAQKCh51"
    );
    
    // 添加专利资产 4
    await guideCoin.addPatentAsset(
      "US10456789B2",
      "干细胞治疗技术",
      ["Dr. David Brown", "Dr. Jennifer Lee"],
      15000000, // $15M valuation
      10, // 10% weight
      "QmRAQB6YaCyidP37UdDnjFY5vQuiBrcqdyoW1CuDgwxkD4"
    );

    console.log("Setting up revenue data...");
    
    // 设置一些用户的可领取收益
    const users = [
      deployer.address,
      "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
      "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC"
    ];
    
    for (let i = 0; i < users.length; i++) {
      const amount = ethers.parseEther((0.1 + i * 0.05).toString()); // 0.1, 0.15, 0.2 ETH
      await guideCoin.setClaimableRevenue(users[i], amount);
    }
    
    // 分配一些收益
    await guideCoin.distributeRevenue(ethers.parseEther("5.0")); // 5 ETH total revenue
    
    console.log("Demo data setup completed!");
    
    // 验证数据
    console.log("\n=== Verification ===");
    console.log("Patent Count:", await guideCoin.getPatentCount());
    console.log("Total Patent Valuation:", ethers.formatEther(await guideCoin.totalPatentValuation()));
    console.log("Total Distributed Revenue:", ethers.formatEther(await guideCoin.getTotalRevenue()));
    console.log("Current Round:", await guideCoin.currentRound());
    console.log("Backing Ratio:", await guideCoin.getBackingRatio(), "%");
    
    const patentNumbers = await guideCoin.getPatentNumbers();
    console.log("\nPatent Assets:");
    for (const patentNumber of patentNumbers) {
      const info = await guideCoin.getPatentInfo(patentNumber);
      console.log(`- ${patentNumber}: ${info.title} (${ethers.formatEther(info.valuationUSD)} USD)`);
    }
    
    console.log("\nClaimable Revenue:");
    for (let i = 0; i < users.length; i++) {
      const claimable = await guideCoin.getClaimableRevenue(users[i]);
      console.log(`- ${users[i]}: ${ethers.formatEther(claimable)} ETH`);
    }
    
  } catch (error) {
    console.error("Setup failed:", error);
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
