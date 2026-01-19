// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "./VendorRegistry.sol";

/**
 * @title ProductRegistry
 * @notice Manages product listings for vendors
 * @dev Implements product CRUD operations with vendor validation
 */
contract ProductRegistry is Ownable, Pausable, ReentrancyGuard {
    /// @notice Product information structure
    struct Product {
        uint256 id;
        uint256 vendorId;
        string metadataURI;
        uint256 price;
        uint256 stock;
        bool available;
        uint256 createdAt;
        uint256 updatedAt;
    }

    /// @notice Reference to VendorRegistry contract
    VendorRegistry public vendorRegistry;

    /// @notice Mapping from product ID to Product struct
    mapping(uint256 => Product) public products;

    /// @notice Mapping from vendor ID to array of product IDs
    mapping(uint256 => uint256[]) public vendorProducts;

    /// @notice Counter for product IDs
    uint256 public productCount;

    /// @notice Emitted when a new product is created
    event ProductCreated(
        uint256 indexed productId,
        uint256 indexed vendorId,
        string metadataURI,
        uint256 price,
        uint256 stock,
        uint256 timestamp
    );

    /// @notice Emitted when product is updated
    event ProductUpdated(
        uint256 indexed productId,
        string metadataURI,
        uint256 price,
        uint256 stock,
        uint256 timestamp
    );

    /// @notice Emitted when product availability changes
    event ProductAvailabilityChanged(
        uint256 indexed productId,
        bool available,
        uint256 timestamp
    );

    /// @notice Emitted when product stock is updated
    event ProductStockUpdated(
        uint256 indexed productId,
        uint256 oldStock,
        uint256 newStock,
        uint256 timestamp
    );

    error ProductNotFound();
    error UnauthorizedProductAccess();
    error VendorNotActive();
    error InvalidPrice();
    error InvalidMetadataURI();
    error InsufficientStock();

    /**
     * @notice Constructor
     * @param _vendorRegistry Address of VendorRegistry contract
     */
    constructor(address _vendorRegistry) Ownable(msg.sender) {
        vendorRegistry = VendorRegistry(_vendorRegistry);
    }

    /**
     * @notice Create a new product
     * @param _metadataURI IPFS URI containing product details
     * @param _price Product price in wei
     * @param _stock Initial stock quantity
     */
    function createProduct(
        string calldata _metadataURI,
        uint256 _price,
        uint256 _stock
    ) external whenNotPaused nonReentrant returns (uint256) {
        uint256 vendorId = vendorRegistry.vendorByOwner(msg.sender);
        if (vendorId == 0) revert VendorNotActive();
        if (!vendorRegistry.isVendorActive(vendorId)) revert VendorNotActive();
        if (_price == 0) revert InvalidPrice();
        if (bytes(_metadataURI).length == 0) revert InvalidMetadataURI();

        productCount++;
        uint256 productId = productCount;

        products[productId] = Product({
            id: productId,
            vendorId: vendorId,
            metadataURI: _metadataURI,
            price: _price,
            stock: _stock,
            available: true,
            createdAt: block.timestamp,
            updatedAt: block.timestamp
        });

        vendorProducts[vendorId].push(productId);

        emit ProductCreated(
            productId,
            vendorId,
            _metadataURI,
            _price,
            _stock,
            block.timestamp
        );

        return productId;
    }

    /**
     * @notice Update product details
     * @param _productId Product ID
     * @param _metadataURI New metadata URI
     * @param _price New price
     * @param _stock New stock quantity
     */
    function updateProduct(
        uint256 _productId,
        string calldata _metadataURI,
        uint256 _price,
        uint256 _stock
    ) external whenNotPaused {
        Product storage product = products[_productId];
        if (product.id == 0) revert ProductNotFound();

        uint256 vendorId = vendorRegistry.vendorByOwner(msg.sender);
        if (product.vendorId != vendorId) revert UnauthorizedProductAccess();
        if (_price == 0) revert InvalidPrice();
        if (bytes(_metadataURI).length == 0) revert InvalidMetadataURI();

        product.metadataURI = _metadataURI;
        product.price = _price;
        product.stock = _stock;
        product.updatedAt = block.timestamp;

        emit ProductUpdated(
            _productId,
            _metadataURI,
            _price,
            _stock,
            block.timestamp
        );
    }

    /**
     * @notice Toggle product availability
     * @param _productId Product ID
     */
    function toggleProductAvailability(uint256 _productId) external {
        Product storage product = products[_productId];
        if (product.id == 0) revert ProductNotFound();

        uint256 vendorId = vendorRegistry.vendorByOwner(msg.sender);
        if (product.vendorId != vendorId) revert UnauthorizedProductAccess();

        product.available = !product.available;
        product.updatedAt = block.timestamp;

        emit ProductAvailabilityChanged(_productId, product.available, block.timestamp);
    }

    /**
     * @notice Update product stock (called by OrderManager)
     * @param _productId Product ID
     * @param _quantity Quantity to deduct
     */
    function decreaseStock(uint256 _productId, uint256 _quantity) 
        external 
        onlyOwner 
    {
        Product storage product = products[_productId];
        if (product.id == 0) revert ProductNotFound();
        if (product.stock < _quantity) revert InsufficientStock();

        uint256 oldStock = product.stock;
        product.stock -= _quantity;
        product.updatedAt = block.timestamp;

        emit ProductStockUpdated(_productId, oldStock, product.stock, block.timestamp);
    }

    /**
     * @notice Increase product stock
     * @param _productId Product ID
     * @param _quantity Quantity to add
     */
    function increaseStock(uint256 _productId, uint256 _quantity) external {
        Product storage product = products[_productId];
        if (product.id == 0) revert ProductNotFound();

        // Allow both the owner (OrderManager) and the vendor to increase stock
        if (msg.sender != owner()) {
            uint256 vendorId = vendorRegistry.vendorByOwner(msg.sender);
            if (product.vendorId != vendorId) revert UnauthorizedProductAccess();
        }

        uint256 oldStock = product.stock;
        product.stock += _quantity;
        product.updatedAt = block.timestamp;

        emit ProductStockUpdated(_productId, oldStock, product.stock, block.timestamp);
    }

    /**
     * @notice Get product details
     * @param _productId Product ID
     * @return Product struct
     */
    function getProduct(uint256 _productId) external view returns (Product memory) {
        if (products[_productId].id == 0) revert ProductNotFound();
        return products[_productId];
    }

    /**
     * @notice Get all products for a vendor
     * @param _vendorId Vendor ID
     * @return Array of product IDs
     */
    function getVendorProducts(uint256 _vendorId) 
        external 
        view 
        returns (uint256[] memory) 
    {
        return vendorProducts[_vendorId];
    }

    /**
     * @notice Check if product is available for purchase
     * @param _productId Product ID
     * @param _quantity Desired quantity
     * @return bool Availability status
     */
    function isProductAvailable(uint256 _productId, uint256 _quantity) 
        external 
        view 
        returns (bool) 
    {
        Product memory product = products[_productId];
        return product.available && product.stock >= _quantity;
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
