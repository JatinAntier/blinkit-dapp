// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title VendorRegistry
 * @notice Manages vendor registration and verification
 * @dev Implements vendor lifecycle management with metadata storage
 */
contract VendorRegistry is Ownable, Pausable, ReentrancyGuard {
    /// @notice Vendor information structure
    struct Vendor {
        address owner;
        string metadataURI;
        bool active;
        uint256 registeredAt;
        uint256 totalOrders;
        uint256 totalRevenue;
    }

    /// @notice Mapping from vendor ID to Vendor struct
    mapping(uint256 => Vendor) public vendors;
    
    /// @notice Mapping from vendor owner address to vendor ID
    mapping(address => uint256) public vendorByOwner;
    
    /// @notice Counter for vendor IDs
    uint256 public vendorCount;
    
    /// @notice Registration fee in wei
    uint256 public registrationFee;

    /// @notice Emitted when a new vendor is registered
    event VendorRegistered(
        uint256 indexed vendorId,
        address indexed owner,
        string metadataURI,
        uint256 timestamp
    );

    /// @notice Emitted when vendor metadata is updated
    event VendorMetadataUpdated(
        uint256 indexed vendorId,
        string newMetadataURI,
        uint256 timestamp
    );

    /// @notice Emitted when vendor status changes
    event VendorStatusChanged(
        uint256 indexed vendorId,
        bool active,
        uint256 timestamp
    );

    /// @notice Emitted when registration fee is updated
    event RegistrationFeeUpdated(
        uint256 oldFee,
        uint256 newFee,
        uint256 timestamp
    );

    /// @notice Emitted when vendor stats are updated
    event VendorStatsUpdated(
        uint256 indexed vendorId,
        uint256 totalOrders,
        uint256 totalRevenue
    );

    error VendorAlreadyRegistered();
    error VendorNotFound();
    error InsufficientRegistrationFee();
    error UnauthorizedVendorAccess();
    error VendorNotActive();
    error InvalidMetadataURI();

    /**
     * @notice Constructor
     * @param _registrationFee Initial registration fee
     */
    constructor(string memory _metadataURI) Ownable(msg.sender) {
        vendorCount++;
        uint256 vendorId = vendorCount;

        vendors[vendorId] = Vendor({
            owner: msg.sender,
            metadataURI: _metadataURI,
            active: true,
            registeredAt: block.timestamp,
            totalOrders: 0,
            totalRevenue: 0
        });

        vendorByOwner[msg.sender] = vendorId;

        emit VendorRegistered(vendorId, msg.sender, _metadataURI, block.timestamp);
    }

    /**
     * @notice Register a new vendor
     * @param _metadataURI IPFS URI containing vendor details
     */
    function registerVendor(string calldata _metadataURI) 
        external 
        onlyOwner
        whenNotPaused 
        nonReentrant 
    {
        if (vendorByOwner[msg.sender] != 0) revert VendorAlreadyRegistered();
        if (bytes(_metadataURI).length == 0) revert InvalidMetadataURI();

        vendorCount++;
        uint256 vendorId = vendorCount;

        vendors[vendorId] = Vendor({
            owner: msg.sender,
            metadataURI: _metadataURI,
            active: true,
            registeredAt: block.timestamp,
            totalOrders: 0,
            totalRevenue: 0
        });

        vendorByOwner[msg.sender] = vendorId;

        emit VendorRegistered(vendorId, msg.sender, _metadataURI, block.timestamp);
    }

    /**
     * @notice Update vendor metadata
     * @param _vendorId Vendor ID
     * @param _metadataURI New metadata URI
     */
    function updateVendorMetadata(uint256 _vendorId, string calldata _metadataURI) 
        external 
        whenNotPaused 
    {
        Vendor storage vendor = vendors[_vendorId];
        if (vendor.owner == address(0)) revert VendorNotFound();
        if (vendor.owner != msg.sender) revert UnauthorizedVendorAccess();
        if (bytes(_metadataURI).length == 0) revert InvalidMetadataURI();

        vendor.metadataURI = _metadataURI;

        emit VendorMetadataUpdated(_vendorId, _metadataURI, block.timestamp);
    }

    /**
     * @notice Toggle vendor active status
     * @param _vendorId Vendor ID
     */
    function toggleVendorStatus(uint256 _vendorId) external {
        Vendor storage vendor = vendors[_vendorId];
        if (vendor.owner == address(0)) revert VendorNotFound();
        if (vendor.owner != msg.sender) revert UnauthorizedVendorAccess();

        vendor.active = !vendor.active;

        emit VendorStatusChanged(_vendorId, vendor.active, block.timestamp);
    }

    /**
     * @notice Update vendor statistics (only callable by OrderManager)
     * @param _vendorId Vendor ID
     * @param _orderAmount Order amount to add to revenue
     */
    function updateVendorStats(uint256 _vendorId, uint256 _orderAmount) 
        external 
        onlyOwner 
    {
        Vendor storage vendor = vendors[_vendorId];
        if (vendor.owner == address(0)) revert VendorNotFound();

        vendor.totalOrders++;
        vendor.totalRevenue += _orderAmount;

        emit VendorStatsUpdated(_vendorId, vendor.totalOrders, vendor.totalRevenue);
    }

    /**
     * @notice Set registration fee
     * @param _newFee New registration fee
     */
    function setRegistrationFee(uint256 _newFee) external onlyOwner {
        uint256 oldFee = registrationFee;
        registrationFee = _newFee;

        emit RegistrationFeeUpdated(oldFee, _newFee, block.timestamp);
    }

    /**
     * @notice Check if vendor is active
     * @param _vendorId Vendor ID
     * @return bool Active status
     */
    function isVendorActive(uint256 _vendorId) external view returns (bool) {
        return vendors[_vendorId].active;
    }

    /**
     * @notice Get vendor details
     * @param _vendorId Vendor ID
     * @return Vendor struct
     */
    function getVendor(uint256 _vendorId) external view returns (Vendor memory) {
        if (vendors[_vendorId].owner == address(0)) revert VendorNotFound();
        return vendors[_vendorId];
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

    /**
     * @notice Withdraw collected fees
     */
    function withdrawFees() external onlyOwner nonReentrant {
        uint256 balance = address(this).balance;
        (bool success, ) = payable(owner()).call{value: balance}("");
        require(success, "Transfer failed");
    }
}
