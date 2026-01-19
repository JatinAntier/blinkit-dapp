// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title PlatformTreasury
 * @notice Manages platform fees and withdrawals
 * @dev Implements pull-payment pattern for secure fund management
 */
contract PlatformTreasury is Ownable, Pausable, ReentrancyGuard {
    /// @notice Total fees collected
    uint256 public totalFeesCollected;

    /// @notice Total fees withdrawn
    uint256 public totalFeesWithdrawn;

    /// @notice Mapping of authorized withdrawers
    mapping(address => bool) public authorizedWithdrawers;

    /// @notice Emitted when fees are received
    event FeesReceived(
        address indexed from,
        uint256 amount,
        uint256 timestamp
    );

    /// @notice Emitted when fees are withdrawn
    event FeesWithdrawn(
        address indexed to,
        uint256 amount,
        uint256 timestamp
    );

    /// @notice Emitted when withdrawer authorization changes
    event WithdrawerAuthorizationChanged(
        address indexed withdrawer,
        bool authorized,
        uint256 timestamp
    );

    error UnauthorizedWithdrawer();
    error InsufficientBalance();
    error TransferFailed();

    constructor() Ownable(msg.sender) {}

    /**
     * @notice Receive function to accept platform fees
     */
    receive() external payable {
        totalFeesCollected += msg.value;
        emit FeesReceived(msg.sender, msg.value, block.timestamp);
    }

    /**
     * @notice Authorize a withdrawer
     * @param _withdrawer Address to authorize
     */
    function authorizeWithdrawer(address _withdrawer) external onlyOwner {
        authorizedWithdrawers[_withdrawer] = true;
        emit WithdrawerAuthorizationChanged(_withdrawer, true, block.timestamp);
    }

    /**
     * @notice Revoke withdrawer authorization
     * @param _withdrawer Address to revoke
     */
    function revokeWithdrawer(address _withdrawer) external onlyOwner {
        authorizedWithdrawers[_withdrawer] = false;
        emit WithdrawerAuthorizationChanged(_withdrawer, false, block.timestamp);
    }

    /**
     * @notice Withdraw fees
     * @param _amount Amount to withdraw
     */
    function withdrawFees(uint256 _amount) external nonReentrant {
        if (!authorizedWithdrawers[msg.sender] && msg.sender != owner()) {
            revert UnauthorizedWithdrawer();
        }
        if (address(this).balance < _amount) revert InsufficientBalance();

        totalFeesWithdrawn += _amount;

        (bool success, ) = payable(msg.sender).call{value: _amount}("");
        if (!success) revert TransferFailed();

        emit FeesWithdrawn(msg.sender, _amount, block.timestamp);
    }

    /**
     * @notice Get available balance
     * @return Available balance
     */
    function getAvailableBalance() external view returns (uint256) {
        return address(this).balance;
    }

    /**
     * @notice Pause contract
     */
    function pause() external onlyOwner {
        _pause();
    }

    /**
     * @notice Unpause contract
     */
    function unpause() external onlyOwner {
        _unpause();
    }
}
