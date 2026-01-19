export enum OrderStatus {
    Pending = 0,
    Confirmed = 1,
    Delivered = 2,
    Cancelled = 3,
    Disputed = 4,
}

export interface Vendor {
    id: string;
    owner: string;
    metadataURI: string;
    active: boolean;
    registeredAt: number;
    totalOrders: number;
    totalRevenue: string;
}

export interface VendorMetadata {
    name: string;
    description: string;
    logo: string;
    address: string;
    phone: string;
    email: string;
    categories: string[];
}

export interface Product {
    id: string;
    vendorId: string;
    metadataURI: string;
    price: string;
    stock: number;
    available: boolean;
    createdAt: number;
    updatedAt: number;
}

export interface ProductMetadata {
    name: string;
    description: string;
    image: string;
    category: string;
    unit: string;
    weight?: string;
    nutritionInfo?: Record<string, string>;
}

export interface OrderItem {
    productId: string;
    quantity: number;
    price: string;
}

export interface Order {
    id: string;
    buyer: string;
    vendorId: string;
    items: OrderItem[];
    totalAmount: string;
    platformFee: string;
    vendorAmount: string;
    status: OrderStatus;
    createdAt: number;
    updatedAt: number;
    deliveryMetadataURI: string;
}

export interface DeliveryMetadata {
    address: string;
    city: string;
    state: string;
    zipCode: string;
    phone: string;
    instructions?: string;
    coordinates?: {
        lat: number;
        lng: number;
    };
}

export interface ContractAddresses {
    VendorRegistry: string;
    ProductRegistry: string;
    OrderManager: string;
    PlatformTreasury: string;
}

export interface ChainConfig {
    chainId: number;
    name: string;
    rpcUrl: string;
    blockExplorer: string;
    contracts: ContractAddresses;
}

export interface WalletState {
    address: string | null;
    chainId: number | null;
    isConnected: boolean;
    isConnecting: boolean;
    error: string | null;
}

export interface CartItem {
    product: Product;
    productMetadata: ProductMetadata;
    quantity: number;
}

export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
}

export interface PaginatedResponse<T> {
    items: T[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
}
