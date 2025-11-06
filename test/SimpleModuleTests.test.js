const { expect } = require("chai");
const { ethers } = require("hardhat");
const { upgrades } = require("hardhat");

describe("VITA Coin - Simple Module Tests", function () {
  let vitaCoin, roleManager, complianceManager, patentAssetManager, reserveAssetManager;
  let revenueDistributor, redemptionManager, auditLogger;
  let admin, minter, burner, pauser, resumer, freezer, whitelister, blacklister;
  let upgrader, patentManager, revenueManager, reserveManager, redemptionProcessor;
  let treasury, user1, user2, user3;

  beforeEach(async function () {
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

    // 在模块合约上授予角色并设置多签授权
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
  });

  describe("合约部署与初始化", function () {
    it("应该正确部署所有合约", async function () {
      expect(await vitaCoin.getAddress()).to.not.equal(ethers.ZeroAddress);
      expect(await roleManager.getAddress()).to.not.equal(ethers.ZeroAddress);
      expect(await complianceManager.getAddress()).to.not.equal(ethers.ZeroAddress);
      expect(await patentAssetManager.getAddress()).to.not.equal(ethers.ZeroAddress);
    });

    it("应该正确设置合约版本", async function () {
      expect(await vitaCoin.version()).to.equal("2.0.0-modular");
    });

    it("应该正确设置初始配置", async function () {
      expect(await vitaCoin.treasuryAddress()).to.equal(treasury.address);
      expect(await vitaCoin.platformFeeRate()).to.equal(250); // 2.5%
      expect(await vitaCoin.maxSupply()).to.equal(ethers.parseEther("1000000000"));
    });
  });

  describe("角色管理测试", function () {
    it("应该正确分配角色给多签钱包", async function () {
      expect(await roleManager.getRoleMultisigWallet(await vitaCoin.MINTER_ROLE())).to.equal(minter.address);
      expect(await roleManager.getRoleMultisigWallet(await vitaCoin.BURNER_ROLE())).to.equal(burner.address);
    });

    it("应该正确检查多签钱包授权", async function () {
      expect(await roleManager.isAuthorizedMultisig(minter.address)).to.be.true;
      expect(await roleManager.isAuthorizedMultisig(user1.address)).to.be.false;
    });
  });

  describe("合规管理测试", function () {
    it("应该正确管理白名单", async function () {
      await complianceManager.connect(whitelister).addToWhitelist(user1.address);
      expect(await complianceManager.isWhitelisted(user1.address)).to.be.true;
      
      await complianceManager.connect(whitelister).removeFromWhitelist(user1.address);
      expect(await complianceManager.isWhitelisted(user1.address)).to.be.false;
    });

    it("应该正确管理黑名单", async function () {
      await complianceManager.connect(blacklister).addToBlacklist(user1.address);
      expect(await complianceManager.isBlacklisted(user1.address)).to.be.true;
      
      await complianceManager.connect(blacklister).removeFromBlacklist(user1.address);
      expect(await complianceManager.isBlacklisted(user1.address)).to.be.false;
    });

    it("应该正确管理地址冻结", async function () {
      await complianceManager.connect(freezer).freezeAddress(user1.address);
      expect(await complianceManager.isFrozen(user1.address)).to.be.true;
      
      await complianceManager.connect(freezer).unfreezeAddress(user1.address);
      expect(await complianceManager.isFrozen(user1.address)).to.be.false;
    });
  });

  describe("专利资产管理测试", function () {
    it("应该正确添加专利资产", async function () {
      const patentNumber = "US123456789";
      const title = "Test Patent";
      const inventors = ["Alice", "Bob"];
      const valuationUSD = ethers.parseEther("1000000");
      const weight = 1000;
      const ipfsMetadata = "QmTest123";
      
      await patentAssetManager.connect(patentManager).addPatent(
        patentNumber, title, inventors, valuationUSD, weight, ipfsMetadata
      );
      
      const patent = await patentAssetManager.getPatent(patentNumber);
      expect(patent.patentNumber).to.equal(patentNumber);
      expect(patent.title).to.equal(title);
      expect(patent.valuationUSD).to.equal(valuationUSD);
      expect(patent.active).to.be.true;
    });

    it("应该正确计算总专利估值", async function () {
      // 添加多个专利
      await patentAssetManager.connect(patentManager).addPatent(
        "US123456789", "Patent 1", ["Alice"], ethers.parseEther("1000000"), 1000, "QmTest1"
      );
      await patentAssetManager.connect(patentManager).addPatent(
        "US987654321", "Patent 2", ["Bob"], ethers.parseEther("2000000"), 2000, "QmTest2"
      );
      
      const totalValuation = await patentAssetManager.getTotalPatentValuation();
      expect(totalValuation).to.equal(ethers.parseEther("3000000"));
    });
  });

  describe("储备资产管理测试", function () {
    it("应该正确更新储备资产", async function () {
      const tokenAddress = user1.address; // 模拟代币地址
      const amount = ethers.parseEther("1000");
      const valueUSD = ethers.parseEther("1000000");
      
      await reserveAssetManager.connect(reserveManager).updateReserveAsset(
        tokenAddress, amount, valueUSD
      );
      
      const asset = await reserveAssetManager.getReserveAsset(tokenAddress);
      expect(asset.tokenAddress).to.equal(tokenAddress);
      expect(asset.amount).to.equal(amount);
      expect(asset.valueUSD).to.equal(valueUSD);
      expect(asset.isActive).to.be.true;
    });

    it("应该正确计算支撑比率", async function () {
      const tokenAddress = user1.address;
      const valueUSD = ethers.parseEther("2000000");
      const totalSupply = ethers.parseEther("1000000");
      
      await reserveAssetManager.connect(reserveManager).updateReserveAsset(
        tokenAddress, ethers.parseEther("1000"), valueUSD
      );
      
      const backingRatio = await reserveAssetManager.getBackingRatio(totalSupply);
      expect(backingRatio).to.equal(ethers.parseEther("2")); // 200%
    });
  });

  describe("代币铸造与销毁测试", function () {
    it("应该正确铸造代币", async function () {
      const amount = ethers.parseEther("1000");
      await vitaCoin.connect(minter).mint(user1.address, amount);
      
      expect(await vitaCoin.balanceOf(user1.address)).to.equal(amount);
      expect(await vitaCoin.totalSupply()).to.equal(amount);
    });

    it("应该正确销毁代币", async function () {
      const amount = ethers.parseEther("1000");
      await vitaCoin.connect(minter).mint(user1.address, amount);
      
      await vitaCoin.connect(burner).burnFrom(user1.address, amount);
      expect(await vitaCoin.balanceOf(user1.address)).to.equal(0);
      expect(await vitaCoin.totalSupply()).to.equal(0);
    });
  });

  describe("暂停与恢复测试", function () {
    it("应该正确暂停合约", async function () {
      await vitaCoin.connect(pauser).pause();
      expect(await vitaCoin.paused()).to.be.true;
    });

    it("应该正确恢复合约", async function () {
      await vitaCoin.connect(pauser).pause();
      await vitaCoin.connect(resumer).unpause();
      expect(await vitaCoin.paused()).to.be.false;
    });
  });

  describe("访问控制测试", function () {
    it("应该拒绝未授权的多签钱包调用", async function () {
      await expect(
        vitaCoin.connect(user1).mint(user1.address, ethers.parseEther("1000"))
      ).to.be.revertedWith("VITA: caller does not have required role");
    });
  });

  describe("边界条件测试", function () {
    it("应该拒绝零地址操作", async function () {
      await expect(
        vitaCoin.connect(minter).mint(ethers.ZeroAddress, ethers.parseEther("1000"))
      ).to.be.revertedWith("VITA: cannot mint to zero address");
    });

    it("应该拒绝零金额操作", async function () {
      await expect(
        vitaCoin.connect(minter).mint(user1.address, 0)
      ).to.be.revertedWith("VITA: amount must be greater than 0");
    });
  });

  describe("事件测试", function () {
    it("应该正确发出铸造事件", async function () {
      const amount = ethers.parseEther("1000");
      await expect(vitaCoin.connect(minter).mint(user1.address, amount))
        .to.emit(vitaCoin, "TokensMinted")
        .withArgs(user1.address, amount, minter.address);
    });

    it("应该正确发出暂停事件", async function () {
      await expect(vitaCoin.connect(pauser).pause())
        .to.emit(vitaCoin, "ContractPaused")
        .withArgs(pauser.address);
    });
  });

  describe("查询函数测试", function () {
    it("应该正确返回合约状态", async function () {
      const amount = ethers.parseEther("1000");
      await vitaCoin.connect(minter).mint(user1.address, amount);
      
      expect(await vitaCoin.totalSupply()).to.equal(amount);
      expect(await vitaCoin.balanceOf(user1.address)).to.equal(amount);
      expect(await vitaCoin.getPatentCount()).to.equal(0);
      expect(await vitaCoin.getReserveAssetCount()).to.equal(0);
    });
  });
});
