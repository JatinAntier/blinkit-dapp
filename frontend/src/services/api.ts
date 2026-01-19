const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3001/api";

export const api = {
    // Vendors
    vendors: {
        getAll: async (params?: { page?: number; pageSize?: number; active?: boolean }) => {
            const query = new URLSearchParams(params as any).toString();
            const response = await fetch(`${API_BASE_URL}/vendors?${query}`);
            return response.json();
        },
        getById: async (vendorId: string) => {
            const response = await fetch(`${API_BASE_URL}/vendors/${vendorId}`);
            return response.json();
        },
        getByOwner: async (owner: string) => {
            const response = await fetch(`${API_BASE_URL}/vendors/owner/${owner}`);
            return response.json();
        },
        search: async (query: string, page = 1, pageSize = 20) => {
            const params = new URLSearchParams({ q: query, page: page.toString(), pageSize: pageSize.toString() });
            const response = await fetch(`${API_BASE_URL}/vendors/search?${params}`);
            return response.json();
        },
        getStats: async (vendorId: string) => {
            const response = await fetch(`${API_BASE_URL}/vendors/${vendorId}/stats`);
            return response.json();
        },
    },

    // Products
    products: {
        getAll: async (params?: { page?: number; pageSize?: number; available?: boolean; category?: string }) => {
            const query = new URLSearchParams(params as any).toString();
            const response = await fetch(`${API_BASE_URL}/products?${query}`);
            return response.json();
        },
        getById: async (productId: string) => {
            const response = await fetch(`${API_BASE_URL}/products/${productId}`);
            return response.json();
        },
        getByVendor: async (vendorId: string, page = 1, pageSize = 20) => {
            const params = new URLSearchParams({ page: page.toString(), pageSize: pageSize.toString() });
            const response = await fetch(`${API_BASE_URL}/products/vendor/${vendorId}?${params}`);
            return response.json();
        },
        search: async (query: string, page = 1, pageSize = 20) => {
            const params = new URLSearchParams({ q: query, page: page.toString(), pageSize: pageSize.toString() });
            const response = await fetch(`${API_BASE_URL}/products/search?${params}`);
            return response.json();
        },
        getByCategory: async (category: string, page = 1, pageSize = 20) => {
            const params = new URLSearchParams({ page: page.toString(), pageSize: pageSize.toString() });
            const response = await fetch(`${API_BASE_URL}/products/category/${category}?${params}`);
            return response.json();
        },
        getCategories: async () => {
            const response = await fetch(`${API_BASE_URL}/products/categories`);
            return response.json();
        },
    },

    // Orders
    orders: {
        getAll: async (params?: { page?: number; pageSize?: number; status?: number }) => {
            const query = new URLSearchParams(params as any).toString();
            const response = await fetch(`${API_BASE_URL}/orders?${query}`);
            return response.json();
        },
        getById: async (orderId: string) => {
            const response = await fetch(`${API_BASE_URL}/orders/${orderId}`);
            return response.json();
        },
        getByBuyer: async (buyer: string, page = 1, pageSize = 20) => {
            const params = new URLSearchParams({ page: page.toString(), pageSize: pageSize.toString() });
            const response = await fetch(`${API_BASE_URL}/orders/buyer/${buyer}?${params}`);
            return response.json();
        },
        getByVendor: async (vendorId: string, page = 1, pageSize = 20, status?: number) => {
            const params = new URLSearchParams({
                page: page.toString(),
                pageSize: pageSize.toString(),
                ...(status !== undefined && { status: status.toString() }),
            });
            const response = await fetch(`${API_BASE_URL}/orders/vendor/${vendorId}?${params}`);
            return response.json();
        },
        getStats: async (vendorId?: string) => {
            const params = vendorId ? `?vendorId=${vendorId}` : "";
            const response = await fetch(`${API_BASE_URL}/orders/stats${params}`);
            return response.json();
        },
    },
};
