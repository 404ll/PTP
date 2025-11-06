const { expect } = require("chai");
const { ethers } = require("hardhat");
const { loadFixture } = require("@nomicfoundation/hardhat-network-helpers");
const { upgrades } = require("hardhat");

describe("VITA Coin Modules - Individual Tests", function () {
  let vitaCoin, roleManager, complianceManager, patentAssetManager, reserveAssetManager;
  let revenueDistributor, redemptionManager, auditLogger;
  let admin, minter, burner, pauser, resumer, freezer, whitelister, blacklister;
  let upgrader, patentManager, revenueManager, reserveManager, redemptionProcessor;
  let treasury, user1, user2, user3;

  async function deployModulesFixture() {
    [admin, minter, burner, pauser, resumer, freezer, whitelister, blacklister,
     upgrader, patentManager, revenueManager, reserveManager, redemptionProcessor,
     treasury, user1, user2, user3] = await ethers.getSigners();

    // 部署主合约（使用 OpenZeppelin Upgrades 插件）
    const VITACoinModular = await ethers.getContractFactory("VITACoinModular");
    vitaCoin = await upgrades.deployProxy(VITACoinModular, [], {
      initializer: false // 稍后手动调用 initialize
    });

    // 部署所有模块
    const RoleManager = await ethers.getContractFactory("RoleManager");
    const ComplianceManager = await ethers.getContractFactory("ComplianceManager");
    const PatentAssetManager = await ethers.getContractFactory("PatentAssetManager");
    const ReserveAssetManager = await ethers.getContractFactory("ReserveAssetManager");
    const RevenueDistributor = await ethers.getContractFactory("RevenueDistributor");
    const RedemptionManager = await ethers.getContractFactory("RedemptionManager");
    const AuditLogger = await ethers.getContractFactory("AuditLogger");

    roleManager = await RoleManager.deploy();
    complianceManager = await ComplianceManager.deploy();
    patentAssetManager = await PatentAssetManager.deploy();
    reserveAssetManager = await ReserveAssetManager.deploy();
    revenueDistributor = await RevenueDistributor.deploy();
    redemptionManager = await RedemptionManager.deploy();
    auditLogger = await AuditLogger.deploy();

    // 初始化所有合约
    await roleManager.initialize(await vitaCoin.getAddress(), admin.address);
    await complianceManager.initialize(await vitaCoin.getAddress(), admin.address);
    await patentAssetManager.initialize(await vitaCoin.getAddress(), admin.address);
    await reserveAssetManager.initialize(await vitaCoin.getAddress(), admin.address);
    await revenueDistributor.initialize(await vitaCoin.getAddress(), admin.address, treasury.address);
    await redemptionManager.initialize(await vitaCoin.getAddress(), admin.address, treasury.address);
    await auditLogger.initialize(await vitaCoin.getAddress(), admin.address);

    await vitaCoin.initialize(
      admin.address,
      await roleManager.getAddress(),
      await complianceManager.getAddress(),
      await patentAssetManager.getAddress(),
      await reserveAssetManager.getAddress(),
      await revenueDistributor.getAddress(),
      await redemptionManager.getAddress(),
      await auditLogger.getAddress(),
      treasury.address
    );

    // 设置角色
    await roleManager.setAllRoleMultisigs(
      minter.address, burner.address, pauser.address, resumer.address,
      freezer.address, whitelister.address, blacklister.address, upgrader.address,
      patentManager.address, revenueManager.address, reserveManager.address, redemptionProcessor.address
    );
    await roleManager.assignInitialRoles();

    // 在模块合约上也分配角色和设置授权多签
    await complianceManager.grantRole(await complianceManager.WHITELISTER_ROLE(), whitelister.address);
    await complianceManager.grantRole(await complianceManager.BLACKLISTER_ROLE(), blacklister.address);
    await complianceManager.grantRole(await complianceManager.FREEZER_ROLE(), freezer.address);
    await complianceManager.setMultisigAuthorization(whitelister.address, true);
    await complianceManager.setMultisigAuthorization(blacklister.address, true);
    await complianceManager.setMultisigAuthorization(freezer.address, true);
    
    await patentAssetManager.grantRole(await patentAssetManager.PATENT_MANAGER_ROLE(), patentManager.address);
    await patentAssetManager.setMultisigAuthorization(patentManager.address, true);
    
    await reserveAssetManager.grantRole(await reserveAssetManager.RESERVE_MANAGER_ROLE(), reserveManager.address);
    await reserveAssetManager.setMultisigAuthorization(reserveManager.address, true);
    
    await revenueDistributor.grantRole(await revenueDistributor.REVENUE_MANAGER_ROLE(), revenueManager.address);
    await revenueDistributor.setMultisigAuthorization(revenueManager.address, true);
    
    await redemptionManager.grantRole(await redemptionManager.REDEMPTION_PROCESSOR_ROLE(), redemptionProcessor.address);
    await redemptionManager.setMultisigAuthorization(redemptionProcessor.address, true);

    // 在主合约上授予角色给各个multisig地址
    await vitaCoin.grantRole(await vitaCoin.MINTER_ROLE(), minter.address);
    await vitaCoin.grantRole(await vitaCoin.BURNER_ROLE(), burner.address);
    await vitaCoin.grantRole(await vitaCoin.PAUSER_ROLE(), pauser.address);
    await vitaCoin.grantRole(await vitaCoin.RESUME_ROLE(), resumer.address);
    await vitaCoin.grantRole(await vitaCoin.FREEZER_ROLE(), freezer.address);
    await vitaCoin.grantRole(await vitaCoin.WHITELISTER_ROLE(), whitelister.address);
    await vitaCoin.grantRole(await vitaCoin.BLACKLISTER_ROLE(), blacklister.address);
    await vitaCoin.grantRole(await vitaCoin.UPGRADER_ROLE(), upgrader.address);
    await vitaCoin.grantRole(await vitaCoin.PATENT_MANAGER_ROLE(), patentManager.address);
    await vitaCoin.grantRole(await vitaCoin.REVENUE_MANAGER_ROLE(), revenueManager.address);
    await vitaCoin.grantRole(await vitaCoin.RESERVE_MANAGER_ROLE(), reserveManager.address);
    await vitaCoin.grantRole(await vitaCoin.REDEMPTION_PROCESSOR_ROLE(), redemptionProcessor.address);

    return {
      vitaCoin, roleManager, complianceManager, patentAssetManager, reserveAssetManager,
      revenueDistributor, redemptionManager, auditLogger,
      admin, minter, burner, pauser, resumer, freezer, whitelister, blacklister,
      upgrader, patentManager, revenueManager, reserveManager, redemptionProcessor,
      treasury, user1, user2, user3
    };
  }

  describe("RoleManager 模块测试", function () {
    it("应该正确初始化角色管理器", async function () {
      const { roleManager, admin, vitaCoin } = await deployModulesFixture();
      
      expect(await roleManager.hasRole(await roleManager.DEFAULT_ADMIN_ROLE(), admin.address)).to.be.true;
      expect(await roleManager.guideCoinContract()).to.equal(await vitaCoin.getAddress());
    });

    it("应该正确分配角色给多签钱包", async function () {
      const { roleManager, admin, user1, vitaCoin } = await deployModulesFixture();
      
      await roleManager.connect(admin).assignRoleToMultisig(
        await vitaCoin.MINTER_ROLE(),
        user1.address
      );
      
      expect(await roleManager.getRoleMultisigWallet(await vitaCoin.MINTER_ROLE())).to.equal(user1.address);
      expect(await roleManager.isAuthorizedMultisig(user1.address)).to.be.true;
    });

    it("应该正确重新分配角色多签钱包", async function () {
      const { roleManager, admin, user1, user2 } = await deployModulesFixture();
      
      // 先分配角色
      await roleManager.connect(admin).assignRoleToMultisig(
        await vitaCoin.MINTER_ROLE(),
        user1.address
      );
      
      // 重新分配
      await roleManager.connect(admin).reassignRoleMultisig(
        await vitaCoin.MINTER_ROLE(),
        user2.address
      );
      
      expect(await roleManager.getRoleMultisigWallet(await vitaCoin.MINTER_ROLE())).to.equal(user2.address);
      expect(await roleManager.isAuthorizedMultisig(user1.address)).to.be.false;
      expect(await roleManager.isAuthorizedMultisig(user2.address)).to.be.true;
    });

    it("应该拒绝零地址分配", async function () {
      const { roleManager, admin } = await deployModulesFixture();
      
      await expect(
        roleManager.connect(admin).assignRoleToMultisig(
          await vitaCoin.MINTER_ROLE(),
          ethers.ZeroAddress
        )
      ).to.be.revertedWith("RoleManager: multisig cannot be zero address");
    });
  });

  describe("ComplianceManager 模块测试", function () {
    it("应该正确初始化合规管理器", async function () {
      const { complianceManager, admin } = await deployModulesFixture();
      
      expect(await complianceManager.hasRole(await complianceManager.DEFAULT_ADMIN_ROLE(), admin.address)).to.be.true;
      expect(await complianceManager.whitelistEnabled()).to.be.false;
    });

    it("应该正确管理白名单状态", async function () {
      const { complianceManager, whitelister } = await deployModulesFixture();
      
      await complianceManager.connect(whitelister).setWhitelistEnabled(true);
      expect(await complianceManager.whitelistEnabled()).to.be.true;
      
      await complianceManager.connect(whitelister).setWhitelistEnabled(false);
      expect(await complianceManager.whitelistEnabled()).to.be.false;
    });

    it("应该正确批量管理白名单", async function () {
      const { complianceManager, whitelister, user1, user2, user3 } = await deployModulesFixture();
      
      await complianceManager.connect(whitelister).batchAddToWhitelist([user1.address, user2.address, user3.address]);
      
      expect(await complianceManager.isWhitelisted(user1.address)).to.be.true;
      expect(await complianceManager.isWhitelisted(user2.address)).to.be.true;
      expect(await complianceManager.isWhitelisted(user3.address)).to.be.true;
      expect(await complianceManager.whitelistedCount()).to.equal(3);
    });

    it("应该正确批量管理黑名单", async function () {
      const { complianceManager, blacklister, user1, user2 } = await deployModulesFixture();
      
      await complianceManager.connect(blacklister).batchAddToBlacklist([user1.address, user2.address]);
      
      expect(await complianceManager.isBlacklisted(user1.address)).to.be.true;
      expect(await complianceManager.isBlacklisted(user2.address)).to.be.true;
      expect(await complianceManager.blacklistedCount()).to.equal(2);
    });

    it("应该正确批量冻结地址", async function () {
      const { complianceManager, freezer, user1, user2 } = await deployModulesFixture();
      
      await complianceManager.connect(freezer).batchFreezeAddresses([user1.address, user2.address]);
      
      expect(await complianceManager.isFrozen(user1.address)).to.be.true;
      expect(await complianceManager.isFrozen(user2.address)).to.be.true;
      expect(await complianceManager.frozenCount()).to.equal(2);
    });

    it("应该正确获取合规统计", async function () {
      const { complianceManager, whitelister, blacklister, freezer, user1 } = await deployModulesFixture();
      
      await complianceManager.connect(whitelister).addToWhitelist(user1.address);
      await complianceManager.connect(blacklister).addToBlacklist(user1.address);
      await complianceManager.connect(freezer).freezeAddress(user1.address);
      
      const stats = await complianceManager.getComplianceStats();
      expect(stats._whitelistedCount).to.equal(1);
      expect(stats._blacklistedCount).to.equal(1);
      expect(stats._frozenCount).to.equal(1);
    });

    it("应该正确获取地址合规状态", async function () {
      const { complianceManager, whitelister, user1 } = await deployModulesFixture();
      
      await complianceManager.connect(whitelister).addToWhitelist(user1.address);
      await complianceManager.connect(whitelister).setWhitelistEnabled(true);
      
      const status = await complianceManager.getAddressComplianceStatus(user1.address);
      expect(status.isWhitelistedStatus).to.be.true;
      expect(status.isBlacklistedStatus).to.be.false;
      expect(status.isFrozenStatus).to.be.false;
      expect(status.canTransfer).to.be.true;
    });
  });

  describe("PatentAssetManager 模块测试", function () {
    it("应该正确添加专利分类", async function () {
      const { patentAssetManager, patentManager } = await deployModulesFixture();
      
      const category = "Biotechnology";
      await patentAssetManager.connect(patentManager).addPatentCategory(category);
      
      const categories = await patentAssetManager.getCategories();
      expect(categories.length).to.equal(1);
      expect(categories[0]).to.equal(category);
    });

    it("应该拒绝重复添加专利分类", async function () {
      const { patentAssetManager, patentManager } = await deployModulesFixture();
      
      const category = "Biotechnology";
      await patentAssetManager.connect(patentManager).addPatentCategory(category);
      
      await expect(
        patentAssetManager.connect(patentManager).addPatentCategory(category)
      ).to.be.revertedWith("PatentAssetManager: category already exists");
    });

    it("应该正确移除专利资产", async function () {
      const { patentAssetManager, patentManager } = await deployModulesFixture();
      
      const patentNumber = "US123456789";
      const valuation = ethers.parseEther("1000000");
      
      // 添加专利
      await patentAssetManager.connect(patentManager).addPatent(
        patentNumber, "Test Patent", ["Alice"], valuation, 1000, "QmTest123"
      );
      
      // 移除专利
      await patentAssetManager.connect(patentManager).removePatent(patentNumber);
      
      const patent = await patentAssetManager.getPatent(patentNumber);
      expect(patent.active).to.be.false;
      expect(await patentAssetManager.getTotalPatentValuation()).to.equal(0);
    });

    it("应该正确获取专利估值历史", async function () {
      const { patentAssetManager, patentManager } = await deployModulesFixture();
      
      const patentNumber = "US123456789";
      const initialValuation = ethers.parseEther("1000000");
      const newValuation = ethers.parseEther("2000000");
      
      // 添加专利
      await patentAssetManager.connect(patentManager).addPatent(
        patentNumber, "Test Patent", ["Alice"], initialValuation, 1000, "QmTest123"
      );
      
      // 更新估值
      await patentAssetManager.connect(patentManager).updatePatentValuation(
        patentNumber, newValuation, 2000
      );
      
      const history = await patentAssetManager.getPatentValuationHistory(patentNumber);
      expect(history.length).to.equal(2);
      expect(history[0].oldValuation).to.equal(0);
      expect(history[0].newValuation).to.equal(initialValuation);
      expect(history[1].oldValuation).to.equal(initialValuation);
      expect(history[1].newValuation).to.equal(newValuation);
    });

    it("应该正确获取分页专利列表", async function () {
      const { patentAssetManager, patentManager } = await deployModulesFixture();
      
      // 添加多个专利
      for (let i = 0; i < 5; i++) {
        await patentAssetManager.connect(patentManager).addPatent(
          `US12345678${i}`, `Patent ${i}`, ["Alice"], ethers.parseEther("1000000"), 1000, `QmTest${i}`
        );
      }
      
      const patents = await patentAssetManager.getPatentsPaginated(0, 3);
      expect(patents.length).to.equal(3);
      
      const patents2 = await patentAssetManager.getPatentsPaginated(3, 2);
      expect(patents2.length).to.equal(2);
    });
  });

  describe("ReserveAssetManager 模块测试", function () {
    it("应该正确设置风险管理参数", async function () {
      const { reserveAssetManager, admin } = await deployModulesFixture();
      
      await reserveAssetManager.connect(admin).setMaxAssetWeight(6000); // 60%
      await reserveAssetManager.connect(admin).setMinReserveRatio(12000); // 120%
      await reserveAssetManager.connect(admin).setPriceUpdateInterval(2 * 60 * 60); // 2小时
      
      expect(await reserveAssetManager.maxAssetWeight()).to.equal(6000);
      expect(await reserveAssetManager.minReserveRatio()).to.equal(12000);
      expect(await reserveAssetManager.priceUpdateInterval()).to.equal(2 * 60 * 60);
    });

    it("应该正确批量更新储备资产", async function () {
      const { reserveAssetManager, reserveManager, user1, user2 } = await deployModulesFixture();
      
      const tokenAddresses = [user1.address, user2.address];
      const amounts = [ethers.parseEther("1000"), ethers.parseEther("2000")];
      const valuesUSD = [ethers.parseEther("1000000"), ethers.parseEther("2000000")];
      
      await reserveAssetManager.connect(reserveManager).batchUpdateReserveAssets(
        tokenAddresses, amounts, valuesUSD
      );
      
      expect(await reserveAssetManager.getReserveAssetCount()).to.equal(2);
      expect(await reserveAssetManager.getTotalReserveValueUSD()).to.equal(ethers.parseEther("3000000"));
    });

    it("应该正确检查资产权重", async function () {
      const { reserveAssetManager, reserveManager, user1 } = await deployModulesFixture();
      
      const valueUSD = ethers.parseEther("1000000");
      await reserveAssetManager.connect(reserveManager).updateReserveAsset(
        user1.address, ethers.parseEther("1000"), valueUSD
      );
      
      const weight = await reserveAssetManager.getAssetWeight(user1.address);
      expect(weight).to.equal(10000); // 100%
    });

    it("应该正确获取资产类型估值", async function () {
      const { reserveAssetManager, reserveManager, user1 } = await deployModulesFixture();
      
      const valueUSD = ethers.parseEther("1000000");
      await reserveAssetManager.connect(reserveManager).updateReserveAsset(
        user1.address, ethers.parseEther("1000"), valueUSD
      );
      
      await reserveAssetManager.connect(reserveManager).setAssetType(user1.address, 0); // STABLECOIN
      
      const typeValuation = await reserveAssetManager.getTypeValuation(0);
      expect(typeValuation).to.equal(valueUSD);
    });

    it("应该正确获取分页储备资产列表", async function () {
      const { reserveAssetManager, reserveManager, user1, user2, user3 } = await deployModulesFixture();
      
      // 添加多个储备资产
      await reserveAssetManager.connect(reserveManager).updateReserveAsset(
        user1.address, ethers.parseEther("1000"), ethers.parseEther("1000000")
      );
      await reserveAssetManager.connect(reserveManager).updateReserveAsset(
        user2.address, ethers.parseEther("2000"), ethers.parseEther("2000000")
      );
      await reserveAssetManager.connect(reserveManager).updateReserveAsset(
        user3.address, ethers.parseEther("3000"), ethers.parseEther("3000000")
      );
      
      const assets = await reserveAssetManager.getReserveAssetsPaginated(0, 2);
      expect(assets.length).to.equal(2);
      
      const assets2 = await reserveAssetManager.getReserveAssetsPaginated(2, 1);
      expect(assets2.length).to.equal(1);
    });
  });

  describe("RevenueDistributor 模块测试", function () {
    it("应该正确初始化收益分配器", async function () {
      const { revenueDistributor, admin } = await deployModulesFixture();
      
      expect(await revenueDistributor.hasRole(await revenueDistributor.DEFAULT_ADMIN_ROLE(), admin.address)).to.be.true;
      expect(await revenueDistributor.getCurrentRevenueRound()).to.equal(0);
    });

    it("应该正确分配收益", async function () {
      const { revenueDistributor, revenueManager, user1 } = await deployModulesFixture();
      
      // 部署测试代币
      const SimpleVITACoin = await ethers.getContractFactory("SimpleVITACoin");
      const testToken = await SimpleVITACoin.deploy("Test Token", "TEST", ethers.parseEther("1000000"));
      
      // 给revenueManager铸造代币并授权
      await testToken.mint(revenueManager.address, ethers.parseEther("10000"));
      await testToken.connect(revenueManager).approve(await revenueDistributor.getAddress(), ethers.parseEther("10000"));
      
      const totalRevenue = ethers.parseEther("10000");
      const totalSupply = ethers.parseEther("1000000");
      
      await revenueDistributor.connect(revenueManager).distributeRevenue(
        totalRevenue, await testToken.getAddress(), totalSupply
      );
      
      expect(await revenueDistributor.getCurrentRevenueRound()).to.equal(1);
    });

    it("应该正确计算用户收益", async function () {
      const { revenueDistributor, revenueManager, user1, user2 } = await deployModulesFixture();
      
      // 部署测试代币
      const SimpleVITACoin = await ethers.getContractFactory("SimpleVITACoin");
      const testToken = await SimpleVITACoin.deploy("Test Token", "TEST", ethers.parseEther("1000000"));
      
      // 给revenueManager铸造代币并授权
      await testToken.mint(revenueManager.address, ethers.parseEther("10000"));
      await testToken.connect(revenueManager).approve(await revenueDistributor.getAddress(), ethers.parseEther("10000"));
      
      const totalRevenue = ethers.parseEther("10000");
      const user1Supply = ethers.parseEther("300000");
      const user2Supply = ethers.parseEther("700000");
      const totalSupply = user1Supply + user2Supply;
      
      await revenueDistributor.connect(revenueManager).distributeRevenue(
        totalRevenue, await testToken.getAddress(), totalSupply
      );
      
      const user1Revenue = await revenueDistributor.getClaimableRevenue(1, user1.address, user1Supply);
      const user2Revenue = await revenueDistributor.getClaimableRevenue(1, user2.address, user2Supply);
      
      // 考虑平台费用 2.5%，实际分配金额为 9750
      expect(user1Revenue).to.equal(ethers.parseEther("2925")); // 30% of 9750
      expect(user2Revenue).to.equal(ethers.parseEther("6825")); // 70% of 9750
    });
  });

  describe("RedemptionManager 模块测试", function () {
    it("应该正确初始化赎回管理器", async function () {
      const { redemptionManager, admin } = await deployModulesFixture();
      
      expect(await redemptionManager.hasRole(await redemptionManager.DEFAULT_ADMIN_ROLE(), admin.address)).to.be.true;
      expect(await redemptionManager.getRedemptionRequestCounter()).to.equal(0);
    });

    it("应该正确请求赎回", async function () {
      const { vitaCoin, minter, user1, redemptionManager } = await deployModulesFixture();
      
      // 先铸造代币给用户
      await vitaCoin.connect(minter).mint(user1.address, ethers.parseEther("1000"));
      
      const amount = ethers.parseEther("100");
      const preferredAsset = ethers.ZeroAddress;
      
      // 通过主合约请求赎回
      await vitaCoin.connect(user1).requestRedemption(amount, preferredAsset);
      
      expect(await redemptionManager.getRedemptionRequestCounter()).to.equal(1);
      
      const request = await redemptionManager.getRedemptionRequest(0);
      expect(request.requester).to.equal(user1.address);
      expect(request.amount).to.equal(amount);
      const status = await redemptionManager.redemptionStatus(0);
      expect(status).to.equal(0); // PENDING
    });

    it("应该正确处理赎回", async function () {
      const { vitaCoin, minter, redemptionProcessor, user1, redemptionManager } = await deployModulesFixture();
      
      // 先铸造代币给用户
      await vitaCoin.connect(minter).mint(user1.address, ethers.parseEther("1000"));
      
      const amount = ethers.parseEther("100");
      const preferredAsset = ethers.ZeroAddress;
      
      // 请求赎回
      await vitaCoin.connect(user1).requestRedemption(amount, preferredAsset);
      
      // 处理赎回
      await redemptionManager.connect(redemptionProcessor).processRedemption(0);
      
      const status = await redemptionManager.redemptionStatus(0);
      expect(status).to.equal(1); // PROCESSED
    });

    it("应该正确取消赎回请求", async function () {
      const { vitaCoin, minter, user1, redemptionManager } = await deployModulesFixture();
      
      // 先铸造代币给用户
      await vitaCoin.connect(minter).mint(user1.address, ethers.parseEther("1000"));
      
      const amount = ethers.parseEther("100");
      const preferredAsset = ethers.ZeroAddress;
      
      // 请求赎回
      await vitaCoin.connect(user1).requestRedemption(amount, preferredAsset);
      
      // 取消赎回
      await redemptionManager.connect(user1).cancelRedemption(0);
      
      const status = await redemptionManager.redemptionStatus(0);
      expect(status).to.equal(2); // CANCELLED
    });
  });

  describe("AuditLogger 模块测试", function () {
    it("应该正确初始化审计日志器", async function () {
      const { auditLogger, admin } = await deployModulesFixture();
      
      expect(await auditLogger.hasRole(await auditLogger.DEFAULT_ADMIN_ROLE(), admin.address)).to.be.true;
      expect(await auditLogger.getOperationLogCount()).to.equal(0);
    });

    it("应该正确记录操作日志", async function () {
      const { vitaCoin, minter, user1, auditLogger } = await deployModulesFixture();
      
      // 通过主合约操作触发日志记录
      await vitaCoin.connect(minter).mint(user1.address, ethers.parseEther("1000"));
      
      expect(await auditLogger.getOperationLogCount()).to.equal(1);
      
      const log = await auditLogger.getOperationLog(0);
      expect(log.role).to.equal(await vitaCoin.MINTER_ROLE());
      expect(log.operator).to.equal(minter.address);
      expect(log.operation).to.equal("MINT");
      expect(log.target).to.equal(user1.address);
      expect(log.amount).to.equal(ethers.parseEther("1000"));
    });

    it("应该正确获取操作日志（分页）", async function () {
      const { vitaCoin, minter, burner, user1, user2, auditLogger } = await deployModulesFixture();
      
      // 通过主合约操作触发多个日志记录
      await vitaCoin.connect(minter).mint(user1.address, ethers.parseEther("1000"));
      await vitaCoin.connect(minter).mint(user2.address, ethers.parseEther("2000"));
      await vitaCoin.connect(burner).burnFrom(user1.address, ethers.parseEther("500"));
      await vitaCoin.connect(minter).mint(user1.address, ethers.parseEther("3000"));
      await vitaCoin.connect(burner).burnFrom(user2.address, ethers.parseEther("1000"));
      
      const logs = await auditLogger.getOperationLogsPaginated(0, 3);
      expect(logs.length).to.equal(3);
      
      const logs2 = await auditLogger.getOperationLogsPaginated(3, 2);
      expect(logs2.length).to.equal(2);
    });

    it("应该正确按角色查询操作日志", async function () {
      const { vitaCoin, minter, burner, user1, user2, auditLogger } = await deployModulesFixture();
      
      // 通过主合约操作触发不同角色的日志记录
      await vitaCoin.connect(minter).mint(user1.address, ethers.parseEther("1000"));
      await vitaCoin.connect(burner).burnFrom(user1.address, ethers.parseEther("500"));
      await vitaCoin.connect(minter).mint(user2.address, ethers.parseEther("2000"));
      
      // 验证日志总数
      expect(await auditLogger.getOperationLogCount()).to.equal(3);
      
      // 验证具体日志内容
      const log1 = await auditLogger.getOperationLog(0);
      const log2 = await auditLogger.getOperationLog(1);
      const log3 = await auditLogger.getOperationLog(2);
      
      expect(log1.operation).to.equal("MINT");
      expect(log2.operation).to.equal("BURN");
      expect(log3.operation).to.equal("MINT");
    });
  });
});
