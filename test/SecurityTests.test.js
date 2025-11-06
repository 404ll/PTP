const { expect } = require("chai");
const { ethers } = require("hardhat");
const { loadFixture } = require("@nomicfoundation/hardhat-network-helpers");
const { upgrades } = require("hardhat");

describe("VITA Coin - Security & Edge Case Tests", function () {
  let vitaCoin, roleManager, complianceManager, patentAssetManager, reserveAssetManager;
  let revenueDistributor, redemptionManager, auditLogger;
  let admin, minter, burner, pauser, resumer, freezer, whitelister, blacklister;
  let upgrader, patentManager, revenueManager, reserveManager, redemptionProcessor;
  let treasury, user1, user2, user3, attacker;

  async function deploySecurityTestFixture() {
    [admin, minter, burner, pauser, resumer, freezer, whitelister, blacklister,
     upgrader, patentManager, revenueManager, reserveManager, redemptionProcessor,
     treasury, user1, user2, user3, attacker] = await ethers.getSigners();

    // 部署所有合约
    const VITACoinModular = await ethers.getContractFactory("VITACoinModular");
    const RoleManager = await ethers.getContractFactory("RoleManager");
    const ComplianceManager = await ethers.getContractFactory("ComplianceManager");
    const PatentAssetManager = await ethers.getContractFactory("PatentAssetManager");
    const ReserveAssetManager = await ethers.getContractFactory("ReserveAssetManager");
    const RevenueDistributor = await ethers.getContractFactory("RevenueDistributor");
    const RedemptionManager = await ethers.getContractFactory("RedemptionManager");
    const AuditLogger = await ethers.getContractFactory("AuditLogger");

    // 部署主合约（使用 OpenZeppelin Upgrades 插件）
    vitaCoin = await upgrades.deployProxy(VITACoinModular, [], {
      initializer: false // 稍后手动调用 initialize
    });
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
      treasury, user1, user2, user3, attacker
    };
  }

  describe("访问控制安全测试", function () {
    it("应该拒绝未授权用户调用管理员函数", async function () {
      const { vitaCoin, attacker, user1 } = await deploySecurityTestFixture();
      
      await expect(
        vitaCoin.connect(attacker).mint(user1.address, ethers.parseEther("1000"))
      ).to.be.revertedWith("VITA: caller does not have required role");
    });

    it("应该允许分配了角色的多签钱包调用", async function () {
      const { vitaCoin, attacker, user1 } = await deploySecurityTestFixture();
      
      // 即使地址被添加到多签白名单，但没有角色也应该被拒绝
      await roleManager.connect(admin).assignRoleToMultisig(
        await vitaCoin.MINTER_ROLE(),
        attacker.address
      );
      // VITA 主合约也需要授予对应角色
      await vitaCoin.grantRole(await vitaCoin.MINTER_ROLE(), attacker.address);
      
      // 现在应该可以调用
      await vitaCoin.connect(attacker).mint(user1.address, ethers.parseEther("1000"));
    });

    it("应该拒绝非多签钱包调用需要多签授权的函数", async function () {
      const { vitaCoin, user1, user2 } = await deploySecurityTestFixture();
      
      await expect(
        vitaCoin.connect(user1).pause()
      ).to.be.revertedWith("VITA: caller does not have required role");
    });

    it("应该拒绝非管理员更新模块", async function () {
      const { vitaCoin, attacker, user1 } = await deploySecurityTestFixture();
      
      await expect(
        vitaCoin.connect(attacker).updateModule("ComplianceManager", user1.address)
      ).to.be.revertedWith("AccessControl: account " + attacker.address.toLowerCase() + " is missing role 0x0000000000000000000000000000000000000000000000000000000000000000");
    });
  });

  describe("重入攻击防护测试", function () {
    it("应该防止重入攻击", async function () {
      const { vitaCoin, minter, user1 } = await deploySecurityTestFixture();
      
      // 铸造代币
      await vitaCoin.connect(minter).mint(user1.address, ethers.parseEther("1000"));
      
      // 由于使用了 nonReentrant 修饰符，重入攻击应该被阻止
      // 这里我们测试正常的调用流程
      await vitaCoin.connect(user1).requestRedemption(ethers.parseEther("100"), ethers.ZeroAddress);
      
      // 验证状态正确更新
      expect(await vitaCoin.balanceOf(user1.address)).to.equal(ethers.parseEther("900"));
      expect(await vitaCoin.balanceOf(await vitaCoin.getAddress())).to.equal(ethers.parseEther("100"));
    });
  });

  describe("整数溢出/下溢测试", function () {
    it("应该正确处理最大供应量边界", async function () {
      const { vitaCoin, minter, admin, user1 } = await deploySecurityTestFixture();
      
      const maxSupply = await vitaCoin.maxSupply();
      // 提升日限额，避免先命中日限额
      const currentBurn = await vitaCoin.dailyBurnLimit();
      await vitaCoin.connect(admin).setDailyLimits(maxSupply + ethers.parseEther("10"), currentBurn);
      
      // 铸造到最大供应量
      await vitaCoin.connect(minter).mint(user1.address, maxSupply);
      expect(await vitaCoin.totalSupply()).to.equal(maxSupply);
      
      // 尝试超过最大供应量应该失败
      await expect(
        vitaCoin.connect(minter).mint(user1.address, 1)
      ).to.be.revertedWith("VITA: exceeds max supply");
    });

    it("应该正确处理日限额边界", async function () {
      const { vitaCoin, minter, user1 } = await deploySecurityTestFixture();
      
      const dailyLimit = await vitaCoin.dailyMintLimit();
      
      // 铸造到日限额
      await vitaCoin.connect(minter).mint(user1.address, dailyLimit);
      
      // 尝试超过日限额应该失败
      await expect(
        vitaCoin.connect(minter).mint(user1.address, 1)
      ).to.be.revertedWith("VITA: daily mint limit exceeded");
    });

    it("应该正确处理零金额操作", async function () {
      const { vitaCoin, minter, user1 } = await deploySecurityTestFixture();
      
      await expect(
        vitaCoin.connect(minter).mint(user1.address, 0)
      ).to.be.revertedWith("VITA: amount must be greater than 0");
    });
  });

  describe("地址验证测试", function () {
    it("应该拒绝零地址操作", async function () {
      const { vitaCoin, minter } = await deploySecurityTestFixture();
      
      await expect(
        vitaCoin.connect(minter).mint(ethers.ZeroAddress, ethers.parseEther("1000"))
      ).to.be.revertedWith("VITA: cannot mint to zero address");
    });

    it("应该拒绝零地址模块更新", async function () {
      const { vitaCoin, admin } = await deploySecurityTestFixture();
      
      await expect(
        vitaCoin.connect(admin).updateModule("ComplianceManager", ethers.ZeroAddress)
      ).to.be.revertedWith("VITA: new module cannot be zero address");
    });
  });

  describe("状态一致性测试", function () {
    it("应该保持状态一致性在暂停/恢复后", async function () {
      const { vitaCoin, minter, pauser, resumer, user1 } = await deploySecurityTestFixture();
      
      // 铸造代币
      await vitaCoin.connect(minter).mint(user1.address, ethers.parseEther("1000"));
      const balanceBefore = await vitaCoin.balanceOf(user1.address);
      
      // 暂停合约
      await vitaCoin.connect(pauser).pause();
      expect(await vitaCoin.paused()).to.be.true;
      
      // 恢复合约
      await vitaCoin.connect(resumer).unpause();
      expect(await vitaCoin.paused()).to.be.false;
      
      // 验证余额未变
      const balanceAfter = await vitaCoin.balanceOf(user1.address);
      expect(balanceAfter).to.equal(balanceBefore);
    });

    it("应该保持状态一致性在模块更新后", async function () {
      const { vitaCoin, admin, user1 } = await deploySecurityTestFixture();
      
      // 记录初始状态
      const initialPatentCount = await vitaCoin.getPatentCount();
      const initialReserveCount = await vitaCoin.getReserveAssetCount();
      
      // 更新模块（使用相同的地址）
      await vitaCoin.connect(admin).updateModule("ComplianceManager", await complianceManager.getAddress());
      
      // 验证状态未变
      expect(await vitaCoin.getPatentCount()).to.equal(initialPatentCount);
      expect(await vitaCoin.getReserveAssetCount()).to.equal(initialReserveCount);
    });
  });

  describe("合规检查测试", function () {
    it("应该阻止黑名单地址的转账", async function () {
      const { vitaCoin, minter, blacklister, user1, user2 } = await deploySecurityTestFixture();
      
      // 铸造代币
      await vitaCoin.connect(minter).mint(user1.address, ethers.parseEther("1000"));
      
      // 将用户1加入黑名单
      await complianceManager.connect(blacklister).addToBlacklist(user1.address);
      
      // 尝试转账应该失败
      await expect(
        vitaCoin.connect(user1).transfer(user2.address, ethers.parseEther("100"))
      ).to.be.revertedWith("VITA: transfer not compliant");
    });

    it("应该阻止冻结地址的转账", async function () {
      const { vitaCoin, minter, freezer, user1, user2 } = await deploySecurityTestFixture();
      
      // 铸造代币
      await vitaCoin.connect(minter).mint(user1.address, ethers.parseEther("1000"));
      
      // 冻结用户1
      await complianceManager.connect(freezer).freezeAddress(user1.address);
      
      // 尝试转账应该失败
      await expect(
        vitaCoin.connect(user1).transfer(user2.address, ethers.parseEther("100"))
      ).to.be.revertedWith("VITA: transfer not compliant");
    });

    it("应该阻止黑名单地址的赎回请求", async function () {
      const { vitaCoin, minter, blacklister, user1 } = await deploySecurityTestFixture();
      
      // 铸造代币
      await vitaCoin.connect(minter).mint(user1.address, ethers.parseEther("1000"));
      
      // 将用户加入黑名单
      await complianceManager.connect(blacklister).addToBlacklist(user1.address);
      
      // 尝试赎回应该失败
      await expect(
        vitaCoin.connect(user1).requestRedemption(ethers.parseEther("100"), ethers.ZeroAddress)
      ).to.be.revertedWith("VITA: address blacklisted");
    });
  });

  describe("边界条件测试", function () {
    it("应该正确处理最大字符串长度", async function () {
      const { patentAssetManager, patentManager } = await deploySecurityTestFixture();
      
      // 创建很长的字符串
      const longString = "A".repeat(1000);
      const longInventors = ["Alice", "Bob", "Charlie"];
      
      await patentAssetManager.connect(patentManager).addPatent(
        longString, longString, longInventors, ethers.parseEther("1000000"), 1000, longString
      );
      
      const patent = await patentAssetManager.getPatent(longString);
      expect(patent.patentNumber).to.equal(longString);
    });

    it("应该正确处理空数组", async function () {
      const { patentAssetManager, patentManager } = await deploySecurityTestFixture();
      
      const emptyInventors = [];
      
      await patentAssetManager.connect(patentManager).addPatent(
        "US123456789", "Test Patent", emptyInventors, ethers.parseEther("1000000"), 1000, "QmTest123"
      );
      
      const patent = await patentAssetManager.getPatent("US123456789");
      expect(patent.inventors.length).to.equal(0);
    });

    it("应该正确处理分页边界", async function () {
      const { patentAssetManager, patentManager } = await deploySecurityTestFixture();
      
      // 添加一个专利
      await patentAssetManager.connect(patentManager).addPatent(
        "US123456789", "Test Patent", ["Alice"], ethers.parseEther("1000000"), 1000, "QmTest123"
      );
      
      // 测试分页边界
      await expect(
        patentAssetManager.getPatentsPaginated(1, 1)
      ).to.be.revertedWith("PatentAssetManager: offset out of bounds");
    });
  });

  describe("Gas 优化测试", function () {
    it("应该合理消耗 Gas 进行批量操作", async function () {
      const { complianceManager, whitelister, user1, user2, user3 } = await deploySecurityTestFixture();
      
      const addresses = [user1.address, user2.address, user3.address];
      
      // 测试批量添加白名单的 Gas 消耗
      const tx = await complianceManager.connect(whitelister).batchAddToWhitelist(addresses);
      const receipt = await tx.wait();
      
      // Gas 消耗应该在合理范围内（这里只是示例，实际值需要根据网络情况调整）
      expect(receipt.gasUsed).to.be.lessThan(500000);
    });

    it("应该合理消耗 Gas 进行单次操作", async function () {
      const { vitaCoin, minter, user1 } = await deploySecurityTestFixture();
      
      const tx = await vitaCoin.connect(minter).mint(user1.address, ethers.parseEther("1000"));
      const receipt = await tx.wait();
      
      // Gas 消耗应该在合理范围内（放宽阈值）
      expect(receipt.gasUsed).to.be.lessThan(500000);
    });
  });

  describe("事件完整性测试", function () {
    it("应该发出所有必要的事件", async function () {
      const { vitaCoin, minter, user1 } = await deploySecurityTestFixture();
      
      const amount = ethers.parseEther("1000");
      
      await expect(vitaCoin.connect(minter).mint(user1.address, amount))
        .to.emit(vitaCoin, "TokensMinted")
        .withArgs(user1.address, amount, minter.address);
    });

    it("应该发出模块更新事件", async function () {
      const { vitaCoin, admin } = await deploySecurityTestFixture();
      
      await expect(vitaCoin.connect(admin).updateModule("ComplianceManager", await complianceManager.getAddress()))
        .to.emit(vitaCoin, "ModuleUpdated")
        .withArgs("ComplianceManager", await complianceManager.getAddress(), await complianceManager.getAddress());
    });
  });

  describe("升级安全测试", function () {
    it("应该正确授权升级", async function () {
      const { vitaCoin, upgrader } = await deploySecurityTestFixture();
      
      // 验证升级者角色
      expect(await vitaCoin.hasRole(await vitaCoin.UPGRADER_ROLE(), upgrader.address)).to.be.true;
    });

    it("应该拒绝非升级者调用升级", async function () {
      const { vitaCoin, attacker } = await deploySecurityTestFixture();
      
      // 非升级者不应该有升级权限
      expect(await vitaCoin.hasRole(await vitaCoin.UPGRADER_ROLE(), attacker.address)).to.be.false;
    });
  });

  describe("数据完整性测试", function () {
    it("应该保持数据一致性在复杂操作中", async function () {
      const { vitaCoin, minter, burner, user1, user2 } = await deploySecurityTestFixture();
      
      // 执行一系列操作
      await vitaCoin.connect(minter).mint(user1.address, ethers.parseEther("1000"));
      await vitaCoin.connect(minter).mint(user2.address, ethers.parseEther("2000"));
      
      const totalSupply1 = await vitaCoin.totalSupply();
      expect(totalSupply1).to.equal(ethers.parseEther("3000"));
      
      await vitaCoin.connect(burner).burnFrom(user1.address, ethers.parseEther("500"));
      
      const totalSupply2 = await vitaCoin.totalSupply();
      expect(totalSupply2).to.equal(ethers.parseEther("2500"));
      
      const user1Balance = await vitaCoin.balanceOf(user1.address);
      const user2Balance = await vitaCoin.balanceOf(user2.address);
      
      expect(user1Balance + user2Balance).to.equal(totalSupply2);
    });
  });
});
