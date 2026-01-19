import prisma from "../../db/prisma";
import { config } from "../../config";

export class OrderService {
    async getAllOrders(page = 1, pageSize = 20, status?: number) {
        const skip = (page - 1) * pageSize;

        const where: any = {
            chainId: config.chainId,
        };

        if (status !== undefined) {
            where.status = status;
        }

        const [orders, total] = await Promise.all([
            prisma.order.findMany({
                where,
                skip,
                take: pageSize,
                orderBy: { orderCreatedAt: "desc" },
                include: {
                    vendor: {
                        select: {
                            vendorId: true,
                            name: true,
                            logo: true,
                        },
                    },
                    items: {
                        include: {
                            product: {
                                select: {
                                    productId: true,
                                    name: true,
                                    image: true,
                                },
                            },
                        },
                    },
                },
            }),
            prisma.order.count({ where }),
        ]);

        return {
            orders,
            total,
            page,
            pageSize,
            totalPages: Math.ceil(total / pageSize),
        };
    }

    async getOrderById(orderId: string) {
        const order = await prisma.order.findUnique({
            where: {
                chainId_orderId: {
                    chainId: config.chainId,
                    orderId,
                },
            },
            include: {
                vendor: true,
                items: {
                    include: {
                        product: true,
                    },
                },
            },
        });

        return order;
    }

    async getOrdersByBuyer(buyer: string, page = 1, pageSize = 20) {
        const skip = (page - 1) * pageSize;

        const [orders, total] = await Promise.all([
            prisma.order.findMany({
                where: {
                    chainId: config.chainId,
                    buyer: buyer.toLowerCase(),
                },
                skip,
                take: pageSize,
                orderBy: { orderCreatedAt: "desc" },
                include: {
                    vendor: {
                        select: {
                            vendorId: true,
                            name: true,
                            logo: true,
                        },
                    },
                    items: {
                        include: {
                            product: {
                                select: {
                                    productId: true,
                                    name: true,
                                    image: true,
                                },
                            },
                        },
                    },
                },
            }),
            prisma.order.count({
                where: {
                    chainId: config.chainId,
                    buyer: buyer.toLowerCase(),
                },
            }),
        ]);

        return {
            orders,
            total,
            page,
            pageSize,
            totalPages: Math.ceil(total / pageSize),
        };
    }

    async getOrdersByVendor(vendorId: string, page = 1, pageSize = 20, status?: number) {
        const skip = (page - 1) * pageSize;

        const where: any = {
            chainId: config.chainId,
            vendorId,
        };

        if (status !== undefined) {
            where.status = status;
        }

        const [orders, total] = await Promise.all([
            prisma.order.findMany({
                where,
                skip,
                take: pageSize,
                orderBy: { orderCreatedAt: "desc" },
                include: {
                    items: {
                        include: {
                            product: {
                                select: {
                                    productId: true,
                                    name: true,
                                    image: true,
                                },
                            },
                        },
                    },
                },
            }),
            prisma.order.count({ where }),
        ]);

        return {
            orders,
            total,
            page,
            pageSize,
            totalPages: Math.ceil(total / pageSize),
        };
    }

    async getOrderStats(vendorId?: string) {
        const where: any = {
            chainId: config.chainId,
        };

        if (vendorId) {
            where.vendorId = vendorId;
        }

        const [totalOrders, pendingOrders, confirmedOrders, deliveredOrders, cancelledOrders] =
            await Promise.all([
                prisma.order.count({ where }),
                prisma.order.count({ where: { ...where, status: 0 } }),
                prisma.order.count({ where: { ...where, status: 1 } }),
                prisma.order.count({ where: { ...where, status: 2 } }),
                prisma.order.count({ where: { ...where, status: 3 } }),
            ]);

        return {
            totalOrders,
            pendingOrders,
            confirmedOrders,
            deliveredOrders,
            cancelledOrders,
        };
    }
}
