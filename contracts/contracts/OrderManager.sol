// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "./VendorRegistry.sol";
import "./ProductRegistry.sol";
import "./PlatformTreasury.sol";

/**
 * @title OrderManager
 * @notice Manages order lifecycle and escrow payments
 * @dev Implements secure order processing with escrow and platform fees
 */
contract OrderManager is Ownable, Pausable, ReentrancyGuard {
    /// @notice Order status enumeration
    enum OrderStatus {
        Pending,
        Confirmed,
        Delivered,
        Cancelled,
        Disputed
    }

    /// @notice Order item structure
    struct OrderItem {
        uint256 productId;
        uint256 quantity;
        uint256 price;
    }

    /// @notice Order structure
    struct Order {
        uint256 id;
        address buyer;
        uint256 vendorId;
        OrderItem[] items;
        uint256 totalAmount;
        uint256 platformFee;
        uint256 vendorAmount;
        OrderStatus status;
        uint256 createdAt;
        uint256 updatedAt;
        string deliveryMetadataURI;
    }

    /// @notice Reference contracts
    VendorRegistry public vendorRegistry;
    ProductRegistry public productRegistry;
    PlatformTreasury public platformTreasury;

    /// @notice Mapping from order ID to Order struct
    mapping(uint256 => Order) public orders;

    /// @notice Mapping from buyer to order IDs
    mapping(address => uint256[]) public buyerOrders;

    /// @notice Mapping from vendor ID to order IDs
    mapping(uint256 => uint256[]) public vendorOrders;

    /// @notice Mapping from order ID to escrow balance
    mapping(uint256 => uint256) public escrowBalances;

    /// @notice Total number of orders
    uint256 public orderCount;

    /// @notice Platform fee percentage (in basis points, 100 = 1%)
    uint256 public platformFeePercentage;

    /// @notice Constant for basis points calculations
    uint256 public constant BASIS_POINTS = 10000;

    /// @notice Mapping from vendor address to pending withdrawal amount
    mapping(address => uint256) public pendingWithdrawals;

    /// @notice Emitted when a new order is created
    event OrderCreated(
        uint256 indexed orderId,
        address indexed buyer,
        uint256 indexed vendorId,
        uint256 totalAmount,
        uint256 timestamp
    );

    /// @notice Emitted when funds are withdrawn
    event FundsWithdrawn(
        address indexed recipient,
        uint256 amount,
        uint256 timestamp
    );

    error NoFundsToWithdraw();
    error WithdrawalFailed();

    /// @notice Emitted when order status changes
    event OrderStatusChanged(
        uint256 indexed orderId,
        OrderStatus oldStatus,
        OrderStatus newStatus,
        uint256 timestamp
    );

    /// @notice Emitted when order is delivered
    event OrderDelivered(
        uint256 indexed orderId,
        uint256 vendorAmount,
        uint256 platformFee,
        uint256 timestamp
    );

    /// @notice Emitted when order is cancelled
    event OrderCancelled(
        uint256 indexed orderId,
        uint256 refundAmount,
        uint256 timestamp
    );

    /// @notice Emitted when platform fee is updated
    event PlatformFeeUpdated(
        uint256 oldFee,
        uint256 newFee,
        uint256 timestamp
    );

    error OrderNotFound();
    error UnauthorizedOrderAccess();
    error InvalidOrderStatus();
    error InsufficientPayment();
    error InvalidProductQuantity();
    error ProductNotAvailable();
    error InvalidFeePercentage();
    error EscrowTransferFailed();

    /**
     * @notice Constructor
     * @param _vendorRegistry VendorRegistry contract address
     * @param _productRegistry ProductRegistry contract address
     * @param _platformTreasury PlatformTreasury contract address
     * @param _platformFeePercentage Initial platform fee percentage
     */
    constructor(
        address _vendorRegistry,
        address _productRegistry,
        address payable _platformTreasury,
        uint256 _platformFeePercentage
    ) Ownable(msg.sender) {
        vendorRegistry = VendorRegistry(_vendorRegistry);
        productRegistry = ProductRegistry(_productRegistry);
        platformTreasury = PlatformTreasury(_platformTreasury);
        platformFeePercentage = _platformFeePercentage;
    }

    /**
     * @notice Create a new order
     * @param _vendorId Vendor ID
     * @param _productIds Array of product IDs
     * @param _quantities Array of quantities
     * @param _deliveryMetadataURI Delivery information URI
     */
    function createOrder(
        uint256 _vendorId,
        uint256[] calldata _productIds,
        uint256[] calldata _quantities,
        string calldata _deliveryMetadataURI
    ) external payable whenNotPaused nonReentrant returns (uint256) {
        if (_productIds.length == 0 || _productIds.length != _quantities.length) {
            revert InvalidProductQuantity();
        }
        if (!vendorRegistry.isVendorActive(_vendorId)) {
            revert UnauthorizedOrderAccess();
        }

        uint256 totalAmount = _validateProductsAndCalculateTotal(_vendorId, _productIds, _quantities);

        if (msg.value < totalAmount) revert InsufficientPayment();

        orderCount++;
        uint256 orderId = orderCount;

        {
            // Calculate and set order details in a separate scope to save stack space
            uint256 platformFee = (totalAmount * platformFeePercentage) / BASIS_POINTS;
            uint256 vendorAmount = totalAmount - platformFee;

            Order storage order = orders[orderId];
            order.id = orderId;
            order.buyer = msg.sender;
            order.vendorId = _vendorId;
            order.totalAmount = totalAmount;
            order.platformFee = platformFee;
            order.vendorAmount = vendorAmount;
            order.status = OrderStatus.Pending;
            order.createdAt = block.timestamp;
            order.updatedAt = block.timestamp;
            order.deliveryMetadataURI = _deliveryMetadataURI;
        }

        // Add order items and decrease stock
        _addItemsAndDecreaseStock(orderId, _productIds, _quantities);

        // Store in escrow
        escrowBalances[orderId] = totalAmount;

        // Track orders
        buyerOrders[msg.sender].push(orderId);
        vendorOrders[_vendorId].push(orderId);

        // Refund excess payment
        if (msg.value > totalAmount) {
            (bool success, ) = payable(msg.sender).call{value: msg.value - totalAmount}("");
            require(success, "Refund failed");
        }

        emit OrderCreated(orderId, msg.sender, _vendorId, totalAmount, block.timestamp);

        return orderId;
    }

    /**
     * @notice Helper to validate products and calculate total amount
     * @dev Reduces stack depth in createOrder
     */
    function _validateProductsAndCalculateTotal(
        uint256 _vendorId,
        uint256[] calldata _productIds,
        uint256[] calldata _quantities
    ) internal view returns (uint256) {
        uint256 total = 0;
        for (uint256 i = 0; i < _productIds.length; i++) {
            ProductRegistry.Product memory product = productRegistry.getProduct(_productIds[i]);
            
            if (product.vendorId != _vendorId) revert UnauthorizedOrderAccess();
            if (!productRegistry.isProductAvailable(_productIds[i], _quantities[i])) {
                revert ProductNotAvailable();
            }

            total += product.price * _quantities[i];
        }
        return total;
    }

    /**
     * @notice Helper to add items and decrease stock
     * @dev Reduces stack depth in createOrder
     */
    function _addItemsAndDecreaseStock(
        uint256 _orderId,
        uint256[] calldata _productIds,
        uint256[] calldata _quantities
    ) internal {
        Order storage order = orders[_orderId];
        for (uint256 i = 0; i < _productIds.length; i++) {
            ProductRegistry.Product memory product = productRegistry.getProduct(_productIds[i]);
            order.items.push(OrderItem({
                productId: _productIds[i],
                quantity: _quantities[i],
                price: product.price
            }));

            // Decrease stock
            productRegistry.decreaseStock(_productIds[i], _quantities[i]);
        }
    }

    /**
     * @notice Confirm order (vendor action)
     * @param _orderId Order ID
     */
    function confirmOrder(uint256 _orderId) external whenNotPaused {
        Order storage order = orders[_orderId];
        if (order.id == 0) revert OrderNotFound();
        if (order.status != OrderStatus.Pending) revert InvalidOrderStatus();

        uint256 vendorId = vendorRegistry.vendorByOwner(msg.sender);
        if (order.vendorId != vendorId) revert UnauthorizedOrderAccess();

        OrderStatus oldStatus = order.status;
        order.status = OrderStatus.Confirmed;
        order.updatedAt = block.timestamp;

        emit OrderStatusChanged(_orderId, oldStatus, OrderStatus.Confirmed, block.timestamp);
    }

    /**
     * @notice Mark order as delivered (vendor action)
     * @param _orderId Order ID
     */
    function markDelivered(uint256 _orderId) external whenNotPaused nonReentrant {
        Order storage order = orders[_orderId];
        if (order.id == 0) revert OrderNotFound();
        if (order.status != OrderStatus.Confirmed && order.status != OrderStatus.Pending) revert InvalidOrderStatus();

        uint256 vendorId = vendorRegistry.vendorByOwner(msg.sender);
        if (order.vendorId != vendorId) revert UnauthorizedOrderAccess();

        OrderStatus oldStatus = order.status;
        order.status = OrderStatus.Delivered;
        order.updatedAt = block.timestamp;

        // Release escrow
        uint256 escrowAmount = escrowBalances[_orderId];
        escrowBalances[_orderId] = 0;


        // Transfer platform fee
        (bool platformSuccess, ) = payable(address(platformTreasury)).call{
            value: order.platformFee
        }("");
        if (!platformSuccess) revert EscrowTransferFailed();

        // Update pending withdrawals for vendor
        VendorRegistry.Vendor memory vendor = vendorRegistry.getVendor(vendorId);
        pendingWithdrawals[vendor.owner] += order.vendorAmount;

        // Update vendor stats
        vendorRegistry.updateVendorStats(vendorId, order.totalAmount);

        emit OrderStatusChanged(_orderId, oldStatus, OrderStatus.Delivered, block.timestamp);
        emit OrderDelivered(_orderId, order.vendorAmount, order.platformFee, block.timestamp);
    }

    /**
     * @notice Withdraw pending funds for vendor
     */
    function withdrawFunds() external nonReentrant {
        uint256 amount = pendingWithdrawals[msg.sender];
        if (amount == 0) revert NoFundsToWithdraw();

        pendingWithdrawals[msg.sender] = 0;

        (bool success, ) = payable(msg.sender).call{value: amount}("");
        if (!success) {
            pendingWithdrawals[msg.sender] = amount; // Restore balance on failure
            revert WithdrawalFailed();
        }

        emit FundsWithdrawn(msg.sender, amount, block.timestamp);
    }

    /**
     * @notice Cancel order
     * @param _orderId Order ID
     */
    function cancelOrder(uint256 _orderId) external whenNotPaused nonReentrant {
        Order storage order = orders[_orderId];
        if (order.id == 0) revert OrderNotFound();
        if (order.status != OrderStatus.Pending && order.status != OrderStatus.Confirmed) {
            revert InvalidOrderStatus();
        }

        // Only buyer or vendor can cancel
        uint256 vendorId = vendorRegistry.vendorByOwner(msg.sender);
        if (msg.sender != order.buyer && vendorId != order.vendorId) {
            revert UnauthorizedOrderAccess();
        }

        OrderStatus oldStatus = order.status;
        order.status = OrderStatus.Cancelled;
        order.updatedAt = block.timestamp;

        // Refund escrow to buyer
        uint256 refundAmount = escrowBalances[_orderId];
        escrowBalances[_orderId] = 0;

        // Restore stock
        for (uint256 i = 0; i < order.items.length; i++) {
            productRegistry.increaseStock(order.items[i].productId, order.items[i].quantity);
        }

        (bool success, ) = payable(order.buyer).call{value: refundAmount}("");
        if (!success) revert EscrowTransferFailed();

        emit OrderStatusChanged(_orderId, oldStatus, OrderStatus.Cancelled, block.timestamp);
        emit OrderCancelled(_orderId, refundAmount, block.timestamp);
    }

    /**
     * @notice Set platform fee percentage
     * @param _newFeePercentage New fee percentage in basis points
     */
    function setPlatformFee(uint256 _newFeePercentage) external onlyOwner {
        if (_newFeePercentage > 1000) revert InvalidFeePercentage(); // Max 10%

        uint256 oldFee = platformFeePercentage;
        platformFeePercentage = _newFeePercentage;

        emit PlatformFeeUpdated(oldFee, _newFeePercentage, block.timestamp);
    }

    /**
     * @notice Get order details
     * @param _orderId Order ID
     */
    function getOrder(uint256 _orderId) external view returns (
        uint256 id,
        address buyer,
        uint256 vendorId,
        uint256 totalAmount,
        uint256 platformFee,
        uint256 vendorAmount,
        OrderStatus status,
        uint256 createdAt,
        uint256 updatedAt,
        string memory deliveryMetadataURI
    ) {
        Order storage order = orders[_orderId];
        if (order.id == 0) revert OrderNotFound();

        return (
            order.id,
            order.buyer,
            order.vendorId,
            order.totalAmount,
            order.platformFee,
            order.vendorAmount,
            order.status,
            order.createdAt,
            order.updatedAt,
            order.deliveryMetadataURI
        );
    }

    /**
     * @notice Get order items
     * @param _orderId Order ID
     * @return Array of OrderItem structs
     */
    function getOrderItems(uint256 _orderId) external view returns (OrderItem[] memory) {
        if (orders[_orderId].id == 0) revert OrderNotFound();
        return orders[_orderId].items;
    }

    /**
     * @notice Get buyer orders
     * @param _buyer Buyer address
     * @return Array of order IDs
     */
    function getBuyerOrders(address _buyer) external view returns (uint256[] memory) {
        return buyerOrders[_buyer];
    }

    /**
     * @notice Get vendor orders
     * @param _vendorId Vendor ID
     * @return Array of order IDs
     */
    function getVendorOrders(uint256 _vendorId) external view returns (uint256[] memory) {
        return vendorOrders[_vendorId];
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
