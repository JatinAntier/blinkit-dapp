export const VendorRegistryABI = [
    {
        inputs: [{ internalType: "string", name: "_metadataURI", type: "string" }],
        name: "registerVendor",
        outputs: [],
        stateMutability: "payable",
        type: "function",
    },
    {
        inputs: [
            { internalType: "uint256", name: "_vendorId", type: "uint256" },
            { internalType: "string", name: "_metadataURI", type: "string" },
        ],
        name: "updateVendorMetadata",
        outputs: [],
        stateMutability: "nonpayable",
        type: "function",
    },
    {
        inputs: [{ internalType: "uint256", name: "_vendorId", type: "uint256" }],
        name: "toggleVendorStatus",
        outputs: [],
        stateMutability: "nonpayable",
        type: "function",
    },
    {
        inputs: [{ internalType: "uint256", name: "_vendorId", type: "uint256" }],
        name: "getVendor",
        outputs: [
            {
                components: [
                    { internalType: "address", name: "owner", type: "address" },
                    { internalType: "string", name: "metadataURI", type: "string" },
                    { internalType: "bool", name: "active", type: "bool" },
                    { internalType: "uint256", name: "registeredAt", type: "uint256" },
                    { internalType: "uint256", name: "totalOrders", type: "uint256" },
                    { internalType: "uint256", name: "totalRevenue", type: "uint256" },
                ],
                internalType: "struct VendorRegistry.Vendor",
                name: "",
                type: "tuple",
            },
        ],
        stateMutability: "view",
        type: "function",
    },
    {
        inputs: [],
        name: "registrationFee",
        outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
        stateMutability: "view",
        type: "function",
    },
    {
        inputs: [{ internalType: "address", name: "", type: "address" }],
        name: "vendorByOwner",
        outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
        stateMutability: "view",
        type: "function",
    },
] as const;

export const ProductRegistryABI = [
    {
        inputs: [
            { internalType: "string", name: "_metadataURI", type: "string" },
            { internalType: "uint256", name: "_price", type: "uint256" },
            { internalType: "uint256", name: "_stock", type: "uint256" },
        ],
        name: "createProduct",
        outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
        stateMutability: "nonpayable",
        type: "function",
    },
    {
        inputs: [
            { internalType: "uint256", name: "_productId", type: "uint256" },
            { internalType: "string", name: "_metadataURI", type: "string" },
            { internalType: "uint256", name: "_price", type: "uint256" },
            { internalType: "uint256", name: "_stock", type: "uint256" },
        ],
        name: "updateProduct",
        outputs: [],
        stateMutability: "nonpayable",
        type: "function",
    },
    {
        inputs: [{ internalType: "uint256", name: "_productId", type: "uint256" }],
        name: "toggleProductAvailability",
        outputs: [],
        stateMutability: "nonpayable",
        type: "function",
    },
    {
        inputs: [
            { internalType: "uint256", name: "_productId", type: "uint256" },
            { internalType: "uint256", name: "_quantity", type: "uint256" },
        ],
        name: "increaseStock",
        outputs: [],
        stateMutability: "nonpayable",
        type: "function",
    },
    {
        inputs: [{ internalType: "uint256", name: "_productId", type: "uint256" }],
        name: "getProduct",
        outputs: [
            {
                components: [
                    { internalType: "uint256", name: "id", type: "uint256" },
                    { internalType: "uint256", name: "vendorId", type: "uint256" },
                    { internalType: "string", name: "metadataURI", type: "string" },
                    { internalType: "uint256", name: "price", type: "uint256" },
                    { internalType: "uint256", name: "stock", type: "uint256" },
                    { internalType: "bool", name: "available", type: "bool" },
                    { internalType: "uint256", name: "createdAt", type: "uint256" },
                    { internalType: "uint256", name: "updatedAt", type: "uint256" },
                ],
                internalType: "struct ProductRegistry.Product",
                name: "",
                type: "tuple",
            },
        ],
        stateMutability: "view",
        type: "function",
    },
] as const;

export const OrderManagerABI = [
    {
        inputs: [
            { internalType: "uint256", name: "_vendorId", type: "uint256" },
            { internalType: "uint256[]", name: "_productIds", type: "uint256[]" },
            { internalType: "uint256[]", name: "_quantities", type: "uint256[]" },
            { internalType: "string", name: "_deliveryMetadataURI", type: "string" },
        ],
        name: "createOrder",
        outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
        stateMutability: "payable",
        type: "function",
    },
    {
        inputs: [{ internalType: "uint256", name: "_orderId", type: "uint256" }],
        name: "confirmOrder",
        outputs: [],
        stateMutability: "nonpayable",
        type: "function",
    },
    {
        inputs: [{ internalType: "uint256", name: "_orderId", type: "uint256" }],
        name: "markDelivered",
        outputs: [],
        stateMutability: "nonpayable",
        type: "function",
    },
    {
        inputs: [{ internalType: "uint256", name: "_orderId", type: "uint256" }],
        name: "cancelOrder",
        outputs: [],
        stateMutability: "nonpayable",
        type: "function",
    },
    {
        inputs: [{ internalType: "uint256", name: "_orderId", type: "uint256" }],
        name: "getOrder",
        outputs: [
            { internalType: "uint256", name: "id", type: "uint256" },
            { internalType: "address", name: "buyer", type: "address" },
            { internalType: "uint256", name: "vendorId", type: "uint256" },
            { internalType: "uint256", name: "totalAmount", type: "uint256" },
            { internalType: "uint256", name: "platformFee", type: "uint256" },
            { internalType: "uint256", name: "vendorAmount", type: "uint256" },
            { internalType: "uint8", name: "status", type: "uint8" },
            { internalType: "uint256", name: "createdAt", type: "uint256" },
            { internalType: "uint256", name: "updatedAt", type: "uint256" },
            { internalType: "string", name: "deliveryMetadataURI", type: "string" },
        ],
        stateMutability: "view",
        type: "function",
    },
    {
        inputs: [{ internalType: "uint256", name: "_orderId", type: "uint256" }],
        name: "getOrderItems",
        outputs: [
            {
                components: [
                    { internalType: "uint256", name: "productId", type: "uint256" },
                    { internalType: "uint256", name: "quantity", type: "uint256" },
                    { internalType: "uint256", name: "price", type: "uint256" },
                ],
                internalType: "struct OrderManager.OrderItem[]",
                name: "",
                type: "tuple[]",
            },
        ],
        stateMutability: "view",
        type: "function",
    },
    {
        inputs: [],
        name: "platformFeePercentage",
        outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
        stateMutability: "view",
        type: "function",
    },
] as const;
