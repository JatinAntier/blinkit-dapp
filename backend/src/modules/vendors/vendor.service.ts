import prisma from "../../db/prisma";
import { config } from "../../config";

export class VendorService {
    async getAllVendors(page = 1, pageSize = 20, active?: boolean) {
        const skip = (page - 1) * pageSize;

        const where: any = {
            chainId: config.chainId,
        };

        if (active !== undefined) {
            where.active = active;
        }

        const [vendors, total] = await Promise.all([
            prisma.vendor.findMany({
                where,
                skip,
                take: pageSize,
                orderBy: { createdAt: "desc" },
            }),
            prisma.vendor.count({ where }),
        ]);

        return {
            vendors,
            total,
            page,
            pageSize,
            totalPages: Math.ceil(total / pageSize),
        };
    }

    async getVendorById(vendorId: string) {
        const vendor = await prisma.vendor.findUnique({
            where: {
                chainId_vendorId: {
                    chainId: config.chainId,
                    vendorId,
                },
            },
            include: {
                products: {
                    where: { available: true },
                    take: 10,
                },
            },
        });

        return vendor;
    }

    async getVendorByOwner(owner: string) {
        const vendor = await prisma.vendor.findFirst({
            where: {
                chainId: config.chainId,
                owner: owner.toLowerCase(),
            },
        });

        return vendor;
    }

    async searchVendors(query: string, page = 1, pageSize = 20) {
        const skip = (page - 1) * pageSize;

        const where = {
            chainId: config.chainId,
            active: true,
            OR: [
                { name: { contains: query, mode: "insensitive" as const } },
                { description: { contains: query, mode: "insensitive" as const } },
                { categories: { has: query } },
            ],
        };

        const [vendors, total] = await Promise.all([
            prisma.vendor.findMany({
                where,
                skip,
                take: pageSize,
                orderBy: { totalOrders: "desc" },
            }),
            prisma.vendor.count({ where }),
        ]);

        return {
            vendors,
            total,
            page,
            pageSize,
            totalPages: Math.ceil(total / pageSize),
        };
    }

    async getVendorStats(vendorId: string) {
        const vendor = await prisma.vendor.findUnique({
            where: {
                chainId_vendorId: {
                    chainId: config.chainId,
                    vendorId,
                },
            },
            include: {
                _count: {
                    select: {
                        products: true,
                        orders: true,
                    },
                },
            },
        });

        if (!vendor) {
            return null;
        }

        const recentOrders = await prisma.order.findMany({
            where: {
                chainId: config.chainId,
                vendorId,
            },
            orderBy: { orderCreatedAt: "desc" },
            take: 10,
        });

        return {
            vendor,
            stats: {
                totalProducts: vendor._count.products,
                totalOrders: vendor._count.orders,
                totalRevenue: vendor.totalRevenue,
                recentOrders,
            },
        };
    }
}
