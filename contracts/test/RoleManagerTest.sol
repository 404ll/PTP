// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts-upgradeable/access/AccessControlEnumerableUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/proxy/utils/Initializable.sol";
import "@openzeppelin/contracts-upgradeable/security/ReentrancyGuardUpgradeable.sol";

contract RoleManagerTest is
    Initializable,
    AccessControlEnumerableUpgradeable,
    ReentrancyGuardUpgradeable
{
    // 角色定义
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
    bytes32 public constant BURNER_ROLE = keccak256("BURNER_ROLE");
    bytes32 public constant PAUSER_ROLE = keccak256("PAUSER_ROLE");
    bytes32 public constant RESUME_ROLE = keccak256("RESUME_ROLE");
    bytes32 public constant FREEZER_ROLE = keccak256("FREEZER_ROLE");
    bytes32 public constant WHITELISTER_ROLE = keccak256("WHITELISTER_ROLE");
    bytes32 public constant BLACKLISTER_ROLE = keccak256("BLACKLISTER_ROLE");
    bytes32 public constant UPGRADER_ROLE = keccak256("UPGRADER_ROLE");
    bytes32 public constant PATENT_MANAGER_ROLE = keccak256("PATENT_MANAGER_ROLE");
    bytes32 public constant REVENUE_MANAGER_ROLE = keccak256("REVENUE_MANAGER_ROLE");
    bytes32 public constant RESERVE_MANAGER_ROLE = keccak256("RESERVE_MANAGER_ROLE");
    bytes32 public constant REDEMPTION_PROCESSOR_ROLE = keccak256("REDEMPTION_PROCESSOR_ROLE");

    // 状态变量
    address public guideCoinContract;
    mapping(address => bool) public authorizedMultisigs;
    mapping(bytes32 => address) public roleMultisigWallets;

    // 事件
    event MultisigWalletAssigned(bytes32 indexed role, address indexed multisigWallet, address indexed assigner);

    function initialize(
        address _guideCoinContract,
        address admin
    ) public initializer {
        __AccessControlEnumerable_init();
        __ReentrancyGuard_init();

        require(
            _guideCoinContract != address(0),
            "BaseModule: GuideCoin contract cannot be zero address"
        );
        require(
            admin != address(0),
            "BaseModule: admin cannot be zero address"
        );

        guideCoinContract = _guideCoinContract;
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
    }

    function getRoleMultisigWallet(bytes32 role) external view returns (address) {
        return roleMultisigWallets[role];
    }

    function isAuthorizedMultisig(address wallet) external view returns (bool) {
        return authorizedMultisigs[wallet];
    }
}
