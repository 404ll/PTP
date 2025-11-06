// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "../abstract/BaseGuideCoinModule.sol";
import "../interfaces/IVITACoinModules.sol";

/**
 * @title RoleManager
 * @dev 管理GuideCoin的角色分配和多签钱包授权
 */
contract RoleManager is BaseGuideCoinModule, IRoleManager {
    // ============ 状态变量 ============
    mapping(bytes32 => address) public roleMultisigWallets;

    // 简化的角色管理（移除复杂的冲突检测）

    // ============ 事件 ============
    // 事件已在接口中定义

    // ============ 初始化函数 ============
    function initialize(
        address _guideCoinContract,
        address admin
    ) public initializer {
        __BaseGuideCoinModule_init(_guideCoinContract, admin);
    }

    // ============ 角色管理函数 ============
    /**
     * @dev 分配角色给多签钱包
     */
    function assignRoleToMultisig(
        bytes32 role,
        address multisigWallet
    ) external override onlyRole(DEFAULT_ADMIN_ROLE) {
        _assignRoleToMultisig(role, multisigWallet, msg.sender);
    }

    /**
     * @dev 重新分配角色的多签钱包
     */
    function reassignRoleMultisig(
        bytes32 role,
        address newMultisigWallet
    ) external override onlyRole(DEFAULT_ADMIN_ROLE) {
        _requireNonZeroAddress(
            newMultisigWallet,
            "RoleManager: new multisig cannot be zero address"
        );

        address oldMultisig = roleMultisigWallets[role];
        if (oldMultisig != address(0)) {
            _revokeRole(role, oldMultisig);
            authorizedMultisigs[oldMultisig] = false;
            emit MultisigWalletRevoked(role, oldMultisig, msg.sender);
        }

        _assignRoleToMultisig(role, newMultisigWallet, msg.sender);
    }

    /**
     * @dev 设置所有角色的多签钱包地址（用于部署脚本）
     */
    function setAllRoleMultisigs(
        address minterMultisig,
        address burnerMultisig,
        address pauserMultisig,
        address resumerMultisig,
        address freezerMultisig,
        address whitelisterMultisig,
        address blacklisterMultisig,
        address upgraderMultisig,
        address patentManagerMultisig,
        address revenueManagerMultisig,
        address reserveManagerMultisig,
        address redemptionProcessorMultisig
    ) external onlyRole(DEFAULT_ADMIN_ROLE) {
        roleMultisigWallets[MINTER_ROLE] = minterMultisig;
        roleMultisigWallets[BURNER_ROLE] = burnerMultisig;
        roleMultisigWallets[PAUSER_ROLE] = pauserMultisig;
        roleMultisigWallets[RESUME_ROLE] = resumerMultisig;
        roleMultisigWallets[FREEZER_ROLE] = freezerMultisig;
        roleMultisigWallets[WHITELISTER_ROLE] = whitelisterMultisig;
        roleMultisigWallets[BLACKLISTER_ROLE] = blacklisterMultisig;
        roleMultisigWallets[UPGRADER_ROLE] = upgraderMultisig;
        roleMultisigWallets[PATENT_MANAGER_ROLE] = patentManagerMultisig;
        roleMultisigWallets[REVENUE_MANAGER_ROLE] = revenueManagerMultisig;
        roleMultisigWallets[RESERVE_MANAGER_ROLE] = reserveManagerMultisig;
        roleMultisigWallets[REDEMPTION_PROCESSOR_ROLE] = redemptionProcessorMultisig;
    }

    /**
     * @dev 初始化后分配角色（用于部署脚本）
     */
    function assignInitialRoles() external onlyRole(DEFAULT_ADMIN_ROLE) {
        // 为所有已设置的多签钱包分配角色
        _assignRoleToMultisig(MINTER_ROLE, roleMultisigWallets[MINTER_ROLE], msg.sender);
        _assignRoleToMultisig(BURNER_ROLE, roleMultisigWallets[BURNER_ROLE], msg.sender);
        _assignRoleToMultisig(PAUSER_ROLE, roleMultisigWallets[PAUSER_ROLE], msg.sender);
        _assignRoleToMultisig(RESUME_ROLE, roleMultisigWallets[RESUME_ROLE], msg.sender);
        _assignRoleToMultisig(FREEZER_ROLE, roleMultisigWallets[FREEZER_ROLE], msg.sender);
        _assignRoleToMultisig(WHITELISTER_ROLE, roleMultisigWallets[WHITELISTER_ROLE], msg.sender);
        _assignRoleToMultisig(BLACKLISTER_ROLE, roleMultisigWallets[BLACKLISTER_ROLE], msg.sender);
        _assignRoleToMultisig(UPGRADER_ROLE, roleMultisigWallets[UPGRADER_ROLE], msg.sender);
        _assignRoleToMultisig(PATENT_MANAGER_ROLE, roleMultisigWallets[PATENT_MANAGER_ROLE], msg.sender);
        _assignRoleToMultisig(REVENUE_MANAGER_ROLE, roleMultisigWallets[REVENUE_MANAGER_ROLE], msg.sender);
        _assignRoleToMultisig(RESERVE_MANAGER_ROLE, roleMultisigWallets[RESERVE_MANAGER_ROLE], msg.sender);
        _assignRoleToMultisig(REDEMPTION_PROCESSOR_ROLE, roleMultisigWallets[REDEMPTION_PROCESSOR_ROLE], msg.sender);
    }

    // ============ 查询函数 ============
    /**
     * @dev 获取角色对应的多签钱包地址
     */
    function getRoleMultisigWallet(
        bytes32 role
    ) external view override returns (address) {
        return roleMultisigWallets[role];
    }

    /**
     * @dev 检查地址是否为授权的多签钱包
     */
    function isAuthorizedMultisig(
        address wallet
    ) external view override(BaseGuideCoinModule, IRoleManager) returns (bool) {
        return authorizedMultisigs[wallet];
    }

    // 简化的查询函数，移除复杂的角色冲突检测

    // ============ 内部函数 ============
    /**
     * @dev 内部函数：分配角色给多签钱包
     */
    function _assignRoleToMultisig(
        bytes32 role,
        address multisigWallet,
        address assigner
    ) internal {
        _requireNonZeroAddress(
            multisigWallet,
            "RoleManager: multisig cannot be zero address"
        );

        _grantRole(role, multisigWallet);
        roleMultisigWallets[role] = multisigWallet;
        authorizedMultisigs[multisigWallet] = true;

        emit MultisigWalletAssigned(role, multisigWallet, assigner);
    }

    // 简化的角色管理，移除复杂的冲突检测逻辑

    /**
     * @dev 获取模块版本
     */
    function moduleVersion() external pure override returns (string memory) {
        return "1.0.0-RoleManager";
    }
}
