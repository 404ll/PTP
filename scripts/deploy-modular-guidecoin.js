const { ethers, upgrades } = require("hardhat");
const { keccak256, toUtf8Bytes } = require("ethers");

async function main() {
  console.log("Deploying VITA Coin Modular System...");

  // 定义角色常量
  const MINTER_ROLE = keccak256(toUtf8Bytes("MINTER_ROLE"));
  const BURNER_ROLE = keccak256(toUtf8Bytes("BURNER_ROLE"));
  const PAUSER_ROLE = keccak256(toUtf8Bytes("PAUSER_ROLE"));
  const RESUME_ROLE = keccak256(toUtf8Bytes("RESUME_ROLE"));
  const FREEZER_ROLE = keccak256(toUtf8Bytes("FREEZER_ROLE"));
  const WHITELISTER_ROLE = keccak256(toUtf8Bytes("WHITELISTER_ROLE"));
  const BLACKLISTER_ROLE = keccak256(toUtf8Bytes("BLACKLISTER_ROLE"));
  const UPGRADER_ROLE = keccak256(toUtf8Bytes("UPGRADER_ROLE"));
  const PATENT_MANAGER_ROLE = keccak256(toUtf8Bytes("PATENT_MANAGER_ROLE"));
  const REVENUE_MANAGER_ROLE = keccak256(toUtf8Bytes("REVENUE_MANAGER_ROLE"));
  const RESERVE_MANAGER_ROLE = keccak256(toUtf8Bytes("RESERVE_MANAGER_ROLE"));
  const REDEMPTION_PROCESSOR_ROLE = keccak256(toUtf8Bytes("REDEMPTION_PROCESSOR_ROLE"));

  // 获取签名者
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with the account:", deployer.address);
  console.log("Account balance:", (await deployer.provider.getBalance(deployer.address)).toString());
  const multisig = "0xeb710c59a1331e10363115776a8E53E8869D71C8";
  const multisigAddresses = {
    admin: multisig,
    minter: multisig,
    burner: multisig,
    pauser: multisig,
    resumer: multisig,
    freezer: multisig,
    whitelister: multisig,
    blacklister: multisig,
    upgrader: multisig,
    patentManager: multisig,
    revenueManager: multisig,
    reserveManager: multisig,
    redemptionProcessor: multisig,
    treasury: multisig,
    feeRecipient: multisig,
  };

  console.log("\n=== 部署模块合约 ===");

  // 1. 部署角色管理器
  console.log("部署 RoleManager...");
  const RoleManager = await ethers.getContractFactory("RoleManager");
  // 使用部署者作为初始管理员与占位 guideCoin 合约地址，部署完成后再切换
  const roleManager = await upgrades.deployProxy(
    RoleManager,
    [
      deployer.address, // 占位 _guideCoinContract（需非零），稍后更新为主合约地址
      deployer.address, // admin 先设为部署者，完成配置后移交给 multisig
    ],
    { initializer: "initialize", kind: "transparent" }
  );
  await roleManager.waitForDeployment();
  console.log("RoleManager deployed to:", await roleManager.getAddress());
  
  // 设置所有角色的多签钱包地址
  console.log("设置 RoleManager 角色多签钱包...");
  await roleManager.setAllRoleMultisigs(
    multisigAddresses.minter,
    multisigAddresses.burner,
    multisigAddresses.pauser,
    multisigAddresses.resumer,
    multisigAddresses.freezer,
    multisigAddresses.whitelister,
    multisigAddresses.blacklister,
    multisigAddresses.upgrader,
    multisigAddresses.patentManager,
    multisigAddresses.revenueManager,
    multisigAddresses.reserveManager,
    multisigAddresses.redemptionProcessor
  );

  // 分配角色给多签钱包（部署后单独配置，避免初始化时的外部调用问题）
  console.log("配置 RoleManager 角色...");
  await roleManager.assignInitialRoles();

  // 2. 部署合规管理器
  console.log("部署 ComplianceManager...");
  const ComplianceManager = await ethers.getContractFactory("ComplianceManager");
  const complianceManager = await upgrades.deployProxy(
    ComplianceManager,
    [deployer.address, deployer.address],
    { initializer: "initialize", kind: "transparent" }
  );
  await complianceManager.waitForDeployment();
  console.log("ComplianceManager deployed to:", await complianceManager.getAddress());

  // 3. 部署专利资产管理器
  console.log("部署 PatentAssetManager...");
  const PatentAssetManager = await ethers.getContractFactory("PatentAssetManager");
  const patentAssetManager = await upgrades.deployProxy(
    PatentAssetManager,
    [deployer.address, deployer.address],
    { initializer: "initialize", kind: "transparent" }
  );
  await patentAssetManager.waitForDeployment();
  console.log("PatentAssetManager deployed to:", await patentAssetManager.getAddress());

  // 4. 部署储备资产管理器
  console.log("部署 ReserveAssetManager...");
  const ReserveAssetManager = await ethers.getContractFactory("ReserveAssetManager");
  const reserveAssetManager = await upgrades.deployProxy(
    ReserveAssetManager,
    [deployer.address, deployer.address],
    { initializer: "initialize", kind: "transparent" }
  );
  await reserveAssetManager.waitForDeployment();
  console.log("ReserveAssetManager deployed to:", await reserveAssetManager.getAddress());

  // 5. 部署收益分配器
  console.log("部署 RevenueDistributor...");
  const RevenueDistributor = await ethers.getContractFactory("RevenueDistributor");
  const revenueDistributor = await upgrades.deployProxy(
    RevenueDistributor,
    [deployer.address, deployer.address, multisigAddresses.treasury],
    { initializer: "initialize", kind: "transparent" }
  );
  await revenueDistributor.waitForDeployment();
  console.log("RevenueDistributor deployed to:", await revenueDistributor.getAddress());

  // 6. 部署赎回管理器
  console.log("部署 RedemptionManager...");
  const RedemptionManager = await ethers.getContractFactory("RedemptionManager");
  const redemptionManager = await upgrades.deployProxy(
    RedemptionManager,
    [deployer.address, deployer.address, multisigAddresses.feeRecipient],
    { initializer: "initialize", kind: "transparent" }
  );
  await redemptionManager.waitForDeployment();
  console.log("RedemptionManager deployed to:", await redemptionManager.getAddress());

  // 7. 部署审计日志器
  console.log("部署 AuditLogger...");
  const AuditLogger = await ethers.getContractFactory("AuditLogger");
  const auditLogger = await upgrades.deployProxy(
    AuditLogger,
    [deployer.address, deployer.address],
    { initializer: "initialize", kind: "transparent" }
  );
  await auditLogger.waitForDeployment();
  console.log("AuditLogger deployed to:", await auditLogger.getAddress());

  console.log("\n=== 部署主合约 ===");

  // 8. 部署主合约
  console.log("部署 VITACoinModular...");
  const VITACoinModular = await ethers.getContractFactory("VITACoinModular");
  const vitaCoin = await upgrades.deployProxy(
    VITACoinModular,
    [
      deployer.address, // 先由部署者作为 admin，完成配置后移交给 multisig
      await roleManager.getAddress(),
      await complianceManager.getAddress(),
      await patentAssetManager.getAddress(),
      await reserveAssetManager.getAddress(),
      await revenueDistributor.getAddress(),
      await redemptionManager.getAddress(),
      await auditLogger.getAddress(),
      multisigAddresses.treasury,
    ],
    { initializer: "initialize", kind: "uups" }
  );
  await vitaCoin.waitForDeployment();
  console.log("VITACoinModular deployed to:", await vitaCoin.getAddress());

  console.log("\n=== 更新模块引用 ===");

  // 9. 更新所有模块的GuideCoin合约地址
  const vitaCoinAddress = await vitaCoin.getAddress();
  
  console.log("更新 RoleManager 引用...");
  await roleManager.setGuideCoinContract(vitaCoinAddress);
  
  console.log("更新 ComplianceManager 引用...");
  await complianceManager.setGuideCoinContract(vitaCoinAddress);
  
  console.log("更新 PatentAssetManager 引用...");
  await patentAssetManager.setGuideCoinContract(vitaCoinAddress);
  
  console.log("更新 ReserveAssetManager 引用...");
  await reserveAssetManager.setGuideCoinContract(vitaCoinAddress);
  
  console.log("更新 RevenueDistributor 引用...");
  await revenueDistributor.setGuideCoinContract(vitaCoinAddress);
  
  console.log("更新 RedemptionManager 引用...");
  await redemptionManager.setGuideCoinContract(vitaCoinAddress);
  
  console.log("更新 AuditLogger 引用...");
  await auditLogger.setGuideCoinContract(vitaCoinAddress);

  // 将管理员角色从部署者移交给 multisig
  const DEFAULT_ADMIN_ROLE = await roleManager.DEFAULT_ADMIN_ROLE();
  console.log("移交模块管理员到 multisig...");
  await roleManager.grantRole(DEFAULT_ADMIN_ROLE, multisigAddresses.admin);
  await roleManager.revokeRole(DEFAULT_ADMIN_ROLE, deployer.address);
  await complianceManager.grantRole(DEFAULT_ADMIN_ROLE, multisigAddresses.admin);
  await complianceManager.revokeRole(DEFAULT_ADMIN_ROLE, deployer.address);
  await patentAssetManager.grantRole(DEFAULT_ADMIN_ROLE, multisigAddresses.admin);
  await patentAssetManager.revokeRole(DEFAULT_ADMIN_ROLE, deployer.address);
  await reserveAssetManager.grantRole(DEFAULT_ADMIN_ROLE, multisigAddresses.admin);
  await reserveAssetManager.revokeRole(DEFAULT_ADMIN_ROLE, deployer.address);
  await revenueDistributor.grantRole(DEFAULT_ADMIN_ROLE, multisigAddresses.admin);
  await revenueDistributor.revokeRole(DEFAULT_ADMIN_ROLE, deployer.address);
  await redemptionManager.grantRole(DEFAULT_ADMIN_ROLE, multisigAddresses.admin);
  await redemptionManager.revokeRole(DEFAULT_ADMIN_ROLE, deployer.address);
  await auditLogger.grantRole(DEFAULT_ADMIN_ROLE, multisigAddresses.admin);
  await auditLogger.revokeRole(DEFAULT_ADMIN_ROLE, deployer.address);

  // 主合约管理员移交
  console.log("移交主合约管理员到 multisig...");
  await vitaCoin.grantRole(DEFAULT_ADMIN_ROLE, multisigAddresses.admin);
  await vitaCoin.revokeRole(DEFAULT_ADMIN_ROLE, deployer.address);

  console.log("\n=== 部署完成 ===");
  console.log("VITA Coin Modular System deployed successfully!");
  console.log("\n合约地址:");
  console.log("VITACoinModular:", vitaCoinAddress);
  console.log("RoleManager:", await roleManager.getAddress());
  console.log("ComplianceManager:", await complianceManager.getAddress());
  console.log("PatentAssetManager:", await patentAssetManager.getAddress());
  console.log("ReserveAssetManager:", await reserveAssetManager.getAddress());
  console.log("RevenueDistributor:", await revenueDistributor.getAddress());
  console.log("RedemptionManager:", await redemptionManager.getAddress());
  console.log("AuditLogger:", await auditLogger.getAddress());

  console.log("\n=== 验证部署 ===");
  console.log("Token Name:", await vitaCoin.name());
  console.log("Token Symbol:", await vitaCoin.symbol());
  console.log("Version:", await vitaCoin.version());
  console.log("Max Supply:", ethers.formatEther(await vitaCoin.maxSupply()));

  return {
    guideCoin: vitaCoinAddress,
    roleManager: await roleManager.getAddress(),
    complianceManager: await complianceManager.getAddress(),
    patentAssetManager: await patentAssetManager.getAddress(),
    reserveAssetManager: await reserveAssetManager.getAddress(),
    revenueDistributor: await revenueDistributor.getAddress(),
    redemptionManager: await redemptionManager.getAddress(),
    auditLogger: await auditLogger.getAddress()
  };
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
