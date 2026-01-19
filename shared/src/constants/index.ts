import { ChainConfig } from "../types";

export const SUPPORTED_CHAINS: Record<number, ChainConfig> = {
    9029: {
        chainId: 9029,
        name: "Qubetics Testnet",
        rpcUrl: "https://rpc-testnet.qubetics.work/",
        blockExplorer: "https://explorer.qubetics.work",
        contracts: {
            VendorRegistry: "0x97fc1236ce8f3C8d578AEE0496aF3EA8aEF5adE9",
            ProductRegistry: "0x12Bd8331f229f8BeaDF0B69dE2962cA630621dB2",
            OrderManager: "0x568fb54A4EeeF9AECDd77dBe1cAe0c43AF61A0aE",
            PlatformTreasury: "0x60111C06cfe8Ab133cB251dFF28676502fbf7A3E",
        },
    },
    31337: {
        chainId: 31337,
        name: "Hardhat Local",
        rpcUrl: "http://127.0.0.1:8545",
        blockExplorer: "",
        contracts: {
            VendorRegistry: "",
            ProductRegistry: "",
            OrderManager: "",
            PlatformTreasury: "",
        },
    },
    11155111: {
        chainId: 11155111,
        name: "Sepolia",
        rpcUrl: "https://sepolia.infura.io/v3/",
        blockExplorer: "https://sepolia.etherscan.io",
        contracts: {
            VendorRegistry: "",
            ProductRegistry: "",
            OrderManager: "",
            PlatformTreasury: "",
        },
    },
    80001: {
        chainId: 80001,
        name: "Mumbai",
        rpcUrl: "https://polygon-mumbai.infura.io/v3/",
        blockExplorer: "https://mumbai.polygonscan.com",
        contracts: {
            VendorRegistry: "",
            ProductRegistry: "",
            OrderManager: "",
            PlatformTreasury: "",
        },
    },
    137: {
        chainId: 137,
        name: "Polygon",
        rpcUrl: "https://polygon-mainnet.infura.io/v3/",
        blockExplorer: "https://polygonscan.com",
        contracts: {
            VendorRegistry: "",
            ProductRegistry: "",
            OrderManager: "",
            PlatformTreasury: "",
        },
    },
};

export const DEFAULT_CHAIN_ID = 9029;

export const PLATFORM_FEE_PERCENTAGE = 250; // 2.5% in basis points
export const REGISTRATION_FEE = "0.01"; // ETH

export const API_ENDPOINTS = {
    VENDORS: "/api/vendors",
    PRODUCTS: "/api/products",
    ORDERS: "/api/orders",
    METADATA: "/api/metadata",
};

export const ITEMS_PER_PAGE = 20;

export const ORDER_STATUS_LABELS: Record<number, string> = {
    0: "Pending",
    1: "Accepted",
    2: "Delivered",
    3: "Rejected",
    4: "Disputed",
};

export const PRODUCT_CATEGORIES = [
    "Fruits & Vegetables",
    "Dairy & Eggs",
    "Meat & Seafood",
    "Bakery",
    "Beverages",
    "Snacks",
    "Pantry",
    "Personal Care",
    "Household",
    "Baby Care",
];

export const UNITS = ["kg", "g", "L", "ml", "piece", "dozen", "pack"];
