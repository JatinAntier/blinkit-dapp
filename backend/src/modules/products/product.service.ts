import prisma from "../../db/prisma";
import { config } from "../../config";

export class ProductService {
    async getAllProducts(page = 1, pageSize = 20, available?: boolean, category?: string) {
        const skip = (page - 1) * pageSize;

        const where: any = {
            chainId: config.chainId,
        };

        if (available !== undefined) {
            where.available = available;
        }

        if (category) {
            where.category = category;
        }

        const [products, total] = await Promise.all([
            prisma.product.findMany({
                where,
                skip,
                take: pageSize,
                orderBy: { createdAt: "desc" },
                include: {
                    vendor: {
                        select: {
                            vendorId: true,
                            name: true,
                            logo: true,
                        },
                    },
                },
            }),
            prisma.product.count({ where }),
        ]);

        return {
            products,
            total,
            page,
            pageSize,
            totalPages: Math.ceil(total / pageSize),
        };
    }

    async getProductById(productId: string) {
        const product = await prisma.product.findUnique({
            where: {
                chainId_productId: {
                    chainId: config.chainId,
                    productId,
                },
            },
            include: {
                vendor: true,
            },
        });

        return product;
    }

    async getProductsByVendor(vendorId: string, page = 1, pageSize = 20) {
        const skip = (page - 1) * pageSize;

        const [products, total] = await Promise.all([
            prisma.product.findMany({
                where: {
                    chainId: config.chainId,
                    vendorId,
                },
                skip,
                take: pageSize,
                orderBy: { createdAt: "desc" },
                include: {
                    vendor: {
                        select: {
                            vendorId: true,
                            name: true,
                            logo: true,
                        },
                    },
                },
            }),
            prisma.product.count({
                where: {
                    chainId: config.chainId,
                    vendorId,
                },
            }),
        ]);

        return {
            products,
            total,
            page,
            pageSize,
            totalPages: Math.ceil(total / pageSize),
        };
    }

    async searchProducts(query: string, page = 1, pageSize = 20) {
        const skip = (page - 1) * pageSize;

        const where = {
            chainId: config.chainId,
            available: true,
            OR: [
                { name: { contains: query, mode: "insensitive" as const } },
                { description: { contains: query, mode: "insensitive" as const } },
                { category: { contains: query, mode: "insensitive" as const } },
            ],
        };

        const [products, total] = await Promise.all([
            prisma.product.findMany({
                where,
                skip,
                take: pageSize,
                orderBy: { createdAt: "desc" },
                include: {
                    vendor: {
                        select: {
                            vendorId: true,
                            name: true,
                            logo: true,
                        },
                    },
                },
            }),
            prisma.product.count({ where }),
        ]);

        return {
            products,
            total,
            page,
            pageSize,
            totalPages: Math.ceil(total / pageSize),
        };
    }

    async getProductsByCategory(category: string, page = 1, pageSize = 20) {
        const skip = (page - 1) * pageSize;

        const [products, total] = await Promise.all([
            prisma.product.findMany({
                where: {
                    chainId: config.chainId,
                    category,
                    available: true,
                },
                skip,
                take: pageSize,
                orderBy: { createdAt: "desc" },
                include: {
                    vendor: {
                        select: {
                            vendorId: true,
                            name: true,
                            logo: true,
                        },
                    },
                },
            }),
            prisma.product.count({
                where: {
                    chainId: config.chainId,
                    category,
                    available: true,
                },
            }),
        ]);

        return {
            products,
            total,
            page,
            pageSize,
            totalPages: Math.ceil(total / pageSize),
        };
    }

    async getCategories() {
        const categories = await prisma.product.findMany({
            where: {
                chainId: config.chainId,
                category: { not: null },
            },
            select: {
                category: true,
            },
            distinct: ["category"],
        });

        return categories.map((c) => c.category).filter(Boolean);
    }
}
