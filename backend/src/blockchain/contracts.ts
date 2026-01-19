import { ethers } from "ethers";
import { config } from "../config";

const fetchRequest = new ethers.FetchRequest(config.rpcUrl);
fetchRequest.setHeader("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36");

export const provider = new ethers.JsonRpcProvider(fetchRequest, {
    chainId: Number(config.chainId),
    name: 'qubetics-testnet'
}, {
    staticNetwork: true
});

export const getContract = (address: string, abi: any) => {
    return new ethers.Contract(address, abi, provider);
};

export const VendorRegistryABI = [
    "event VendorRegistered(uint256 indexed vendorId, address indexed owner, string metadataURI, uint256 timestamp)",
    "event VendorMetadataUpdated(uint256 indexed vendorId, string newMetadataURI, uint256 timestamp)",
    "event VendorStatusChanged(uint256 indexed vendorId, bool active, uint256 timestamp)",
    "event VendorStatsUpdated(uint256 indexed vendorId, uint256 totalOrders, uint256 totalRevenue)",
    "function vendors(uint256) view returns (address owner, string metadataURI, bool active, uint256 registeredAt, uint256 totalOrders, uint256 totalRevenue)",
    "function getVendor(uint256 vendorId) view returns (tuple(address owner, string metadataURI, bool active, uint256 registeredAt, uint256 totalOrders, uint256 totalRevenue))",
];

export const ProductRegistryABI = [
    "event ProductCreated(uint256 indexed productId, uint256 indexed vendorId, string metadataURI, uint256 price, uint256 stock, uint256 timestamp)",
    "event ProductUpdated(uint256 indexed productId, string metadataURI, uint256 price, uint256 stock, uint256 timestamp)",
    "event ProductAvailabilityChanged(uint256 indexed productId, bool available, uint256 timestamp)",
    "event ProductStockUpdated(uint256 indexed productId, uint256 oldStock, uint256 newStock, uint256 timestamp)",
    "function products(uint256) view returns (uint256 id, uint256 vendorId, string metadataURI, uint256 price, uint256 stock, bool available, uint256 createdAt, uint256 updatedAt)",
    "function getProduct(uint256 productId) view returns (tuple(uint256 id, uint256 vendorId, string metadataURI, uint256 price, uint256 stock, bool available, uint256 createdAt, uint256 updatedAt))",
];

export const OrderManagerABI = [
    "event OrderCreated(uint256 indexed orderId, address indexed buyer, uint256 indexed vendorId, uint256 totalAmount, uint256 timestamp)",
    "event OrderStatusChanged(uint256 indexed orderId, uint8 oldStatus, uint8 newStatus, uint256 timestamp)",
    "event OrderDelivered(uint256 indexed orderId, uint256 vendorAmount, uint256 platformFee, uint256 timestamp)",
    "event OrderCancelled(uint256 indexed orderId, uint256 refundAmount, uint256 timestamp)",
    "function getOrder(uint256 orderId) view returns (uint256 id, address buyer, uint256 vendorId, uint256 totalAmount, uint256 platformFee, uint256 vendorAmount, uint8 status, uint256 createdAt, uint256 updatedAt, string deliveryMetadataURI)",
    "function getOrderItems(uint256 orderId) view returns (tuple(uint256 productId, uint256 quantity, uint256 price)[])",
];

export const vendorRegistryContract = getContract(
    config.contractAddresses.vendorRegistry,
    VendorRegistryABI
);

export const productRegistryContract = getContract(
    config.contractAddresses.productRegistry,
    ProductRegistryABI
);

export const orderManagerContract = getContract(
    config.contractAddresses.orderManager,
    OrderManagerABI
);
