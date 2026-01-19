import prisma from "../db/prisma";
import { config } from "../config";
import {
    provider,
    vendorRegistryContract,
    productRegistryContract,
    orderManagerContract,
} from "./contracts";
import axios from "axios";

interface VendorMetadata {
    name: string;
    description?: string;
    logo?: string;
    address?: string;
    phone?: string;
    email?: string;
    categories?: string[];
}

interface ProductMetadata {
    name: string;
    description?: string;
    image?: string;
    category?: string;
    unit?: string;
    weight?: string;
}

interface DeliveryMetadata {
    address: string;
    city?: string;
    state?: string;
    zipCode?: string;
    phone?: string;
    instructions?: string;
}

class EventIndexer {
    private isRunning = false;
    private lastProcessedBlock = 0;
    private pollingInterval: NodeJS.Timeout | null = null;

    async start() {
        if (this.isRunning) {
            console.log("Event indexer is already running");
            return;
        }

        this.isRunning = true;
        this.lastProcessedBlock = config.startBlock;

        console.log("Starting event indexer from block:", this.lastProcessedBlock);

        // Initial sync
        await this.indexPastEvents();

        // Start polling instead of using event listeners to avoid filter timeouts
        this.startPolling();
    }

    private startPolling() {
        if (this.pollingInterval) clearInterval(this.pollingInterval);

        this.pollingInterval = setInterval(async () => {
            try {
                await this.indexPastEvents();
            } catch (error) {
                console.error("Polling error:", error);
            }
        }, 15000); // Poll every 15 seconds

        console.log("Started polling for new blockchain events every 15s");
    }

    private async indexPastEvents() {
        try {
            const currentBlock = await provider.getBlockNumber();
            if (!currentBlock) return;

            if (this.lastProcessedBlock >= currentBlock) return;

            // We sync from lastProcessedBlock + 1 to avoid re-processing the same block
            const fromBlock = this.lastProcessedBlock + 1;
            console.log(`Syncing events from block ${fromBlock} to ${currentBlock}`);

            const CHUNK_SIZE = 10000;
            for (let from = fromBlock; from <= currentBlock; from += CHUNK_SIZE) {
                const to = Math.min(from + CHUNK_SIZE - 1, currentBlock);
                console.log(`Processing block chunk: ${from} to ${to}`);

                // Index VendorRegistry events
                await this.indexVendorEvents(from, to);

                // Index ProductRegistry events
                await this.indexProductEvents(from, to);

                // Index OrderManager events
                await this.indexOrderEvents(from, to);

                this.lastProcessedBlock = to;
            }
        } catch (error) {
            console.error("Failed to index events:", error);
        }
    }

    private async indexVendorEvents(fromBlock: number, toBlock: number) {
        // VendorRegistered events
        const registeredFilter = vendorRegistryContract.filters.VendorRegistered();
        const registeredEvents = await vendorRegistryContract.queryFilter(
            registeredFilter,
            fromBlock,
            toBlock
        );
        if (registeredEvents.length > 0) console.log(`Found ${registeredEvents.length} VendorRegistered events`);

        for (const event of registeredEvents) {
            try {
                await this.handleVendorRegistered(event);
            } catch (error) {
                console.error("Error handling VendorRegistered event:", error);
            }
        }

        // VendorMetadataUpdated events
        const metadataFilter = vendorRegistryContract.filters.VendorMetadataUpdated();
        const metadataEvents = await vendorRegistryContract.queryFilter(
            metadataFilter,
            fromBlock,
            toBlock
        );
        if (metadataEvents.length > 0) console.log(`Found ${metadataEvents.length} VendorMetadataUpdated events`);

        for (const event of metadataEvents) {
            try {
                await this.handleVendorMetadataUpdated(event);
            } catch (error) {
                console.error("Error handling VendorMetadataUpdated event:", error);
            }
        }

        // VendorStatusChanged events
        const statusFilter = vendorRegistryContract.filters.VendorStatusChanged();
        const statusEvents = await vendorRegistryContract.queryFilter(
            statusFilter,
            fromBlock,
            toBlock
        );
        if (statusEvents.length > 0) console.log(`Found ${statusEvents.length} VendorStatusChanged events`);

        for (const event of statusEvents) {
            try {
                await this.handleVendorStatusChanged(event);
            } catch (error) {
                console.error("Error handling VendorStatusChanged event:", error);
            }
        }
    }

    private async indexProductEvents(fromBlock: number, toBlock: number) {
        // ProductCreated events
        const createdFilter = productRegistryContract.filters.ProductCreated();
        const createdEvents = await productRegistryContract.queryFilter(
            createdFilter,
            fromBlock,
            toBlock
        );
        if (createdEvents.length > 0) console.log(`Found ${createdEvents.length} ProductCreated events`);

        for (const event of createdEvents) {
            try {
                await this.handleProductCreated(event);
            } catch (error) {
                console.error("Error handling ProductCreated event:", error);
            }
        }

        // ProductUpdated events
        const updatedFilter = productRegistryContract.filters.ProductUpdated();
        const updatedEvents = await productRegistryContract.queryFilter(
            updatedFilter,
            fromBlock,
            toBlock
        );
        if (updatedEvents.length > 0) console.log(`Found ${updatedEvents.length} ProductUpdated events`);

        for (const event of updatedEvents) {
            try {
                await this.handleProductUpdated(event);
            } catch (error) {
                console.error("Error handling ProductUpdated event:", error);
            }
        }

        // ProductAvailabilityChanged events
        const availabilityFilter = productRegistryContract.filters.ProductAvailabilityChanged();
        const availabilityEvents = await productRegistryContract.queryFilter(
            availabilityFilter,
            fromBlock,
            toBlock
        );
        if (availabilityEvents.length > 0) console.log(`Found ${availabilityEvents.length} ProductAvailabilityChanged events`);

        for (const event of availabilityEvents) {
            try {
                await this.handleProductAvailabilityChanged(event);
            } catch (error) {
                console.error("Error handling ProductAvailabilityChanged event:", error);
            }
        }
    }

    private async indexOrderEvents(fromBlock: number, toBlock: number) {
        // OrderCreated events
        const createdFilter = orderManagerContract.filters.OrderCreated();
        const createdEvents = await orderManagerContract.queryFilter(
            createdFilter,
            fromBlock,
            toBlock
        );
        if (createdEvents.length > 0) console.log(`Found ${createdEvents.length} OrderCreated events`);

        for (const event of createdEvents) {
            try {
                await this.handleOrderCreated(event);
            } catch (error) {
                console.error("Error handling OrderCreated event:", error);
            }
        }

        // OrderStatusChanged events
        const statusFilter = orderManagerContract.filters.OrderStatusChanged();
        const statusEvents = await orderManagerContract.queryFilter(
            statusFilter,
            fromBlock,
            toBlock
        );
        if (statusEvents.length > 0) console.log(`Found ${statusEvents.length} OrderStatusChanged events`);

        for (const event of statusEvents) {
            try {
                await this.handleOrderStatusChanged(event);
            } catch (error) {
                console.error("Error handling OrderStatusChanged event:", error);
            }
        }
    }



    private async ensureVendorExists(vendorId: string) {
        let vendor = await prisma.vendor.findUnique({
            where: {
                chainId_vendorId: {
                    chainId: config.chainId,
                    vendorId,
                },
            },
        });

        if (!vendor) {
            console.log(`Vendor ${vendorId} not found in DB, fetching from contract...`);
            try {
                const vendorData = await vendorRegistryContract.vendors(vendorId);
                const metadata = await this.fetchMetadata<VendorMetadata>(vendorData.metadataURI);

                vendor = await prisma.vendor.create({
                    data: {
                        chainId: config.chainId,
                        vendorId,
                        owner: vendorData.owner.toLowerCase(),
                        metadataURI: vendorData.metadataURI,
                        name: metadata?.name || "Unknown Vendor",
                        description: metadata?.description,
                        logo: metadata?.logo,
                        address: metadata?.address,
                        phone: metadata?.phone,
                        email: metadata?.email,
                        categories: metadata?.categories || [],
                        active: vendorData.active,
                        registeredAt: new Date(Number(vendorData.registeredAt) * 1000),
                    },
                });
                console.log(`Vendor ${vendorId} created on demand`);
            } catch (error) {
                console.error(`Failed to fetch vendor ${vendorId} from contract:`, error);
                return null;
            }
        }
        return vendor;
    }

    private async handleVendorRegistered(event: any) {
        const { vendorId, owner, metadataURI, timestamp } = event.args;

        const metadata = await this.fetchMetadata<VendorMetadata>(metadataURI);

        await prisma.vendor.create({
            data: {
                chainId: config.chainId,
                vendorId: vendorId.toString(),
                owner: owner.toLowerCase(),
                metadataURI,
                name: metadata?.name || "Unknown Vendor",
                description: metadata?.description,
                logo: metadata?.logo,
                address: metadata?.address,
                phone: metadata?.phone,
                email: metadata?.email,
                categories: metadata?.categories || [],
                active: true,
                registeredAt: new Date(Number(timestamp) * 1000),
            },
        });

        console.log(`Vendor ${vendorId} registered`);
    }

    private async handleVendorMetadataUpdated(event: any) {
        const { vendorId, newMetadataURI } = event.args;

        const metadata = await this.fetchMetadata<VendorMetadata>(newMetadataURI);

        await prisma.vendor.updateMany({
            where: {
                chainId: config.chainId,
                vendorId: vendorId.toString(),
            },
            data: {
                metadataURI: newMetadataURI,
                name: metadata?.name || "Unknown Vendor",
                description: metadata?.description,
                logo: metadata?.logo,
                address: metadata?.address,
                phone: metadata?.phone,
                email: metadata?.email,
                categories: metadata?.categories || [],
            },
        });

        console.log(`Vendor ${vendorId} metadata updated`);
    }

    private async handleVendorStatusChanged(event: any) {
        const { vendorId, active } = event.args;

        await prisma.vendor.updateMany({
            where: {
                chainId: config.chainId,
                vendorId: vendorId.toString(),
            },
            data: {
                active,
            },
        });

        console.log(`Vendor ${vendorId} status changed to ${active}`);
    }

    private async handleProductCreated(event: any) {
        const { productId, vendorId, metadataURI, price, stock, timestamp } = event.args;

        const metadata = await this.fetchMetadata<ProductMetadata>(metadataURI);

        const vendor = await this.ensureVendorExists(vendorId.toString());

        if (!vendor) {
            console.error(`Vendor ${vendorId} not found for product ${productId}`);
            return;
        }

        await prisma.product.create({
            data: {
                chainId: config.chainId,
                productId: productId.toString(),
                vendorId: vendorId.toString(),
                vendorDbId: vendor.id,
                metadataURI,
                name: metadata?.name || "Unknown Product",
                description: metadata?.description,
                image: metadata?.image,
                category: metadata?.category,
                unit: metadata?.unit,
                weight: metadata?.weight,
                price: price.toString(),
                stock: Number(stock),
                available: true,
                productCreatedAt: new Date(Number(timestamp) * 1000),
                productUpdatedAt: new Date(Number(timestamp) * 1000),
            },
        });

        console.log(`Product ${productId} created`);
    }

    private async handleProductUpdated(event: any) {
        const { productId, metadataURI, price, stock, timestamp } = event.args;

        const metadata = await this.fetchMetadata<ProductMetadata>(metadataURI);

        await prisma.product.updateMany({
            where: {
                chainId: config.chainId,
                productId: productId.toString(),
            },
            data: {
                metadataURI,
                name: metadata?.name || "Unknown Product",
                description: metadata?.description,
                image: metadata?.image,
                category: metadata?.category,
                unit: metadata?.unit,
                weight: metadata?.weight,
                price: price.toString(),
                stock: Number(stock),
                productUpdatedAt: new Date(Number(timestamp) * 1000),
            },
        });

        console.log(`Product ${productId} updated`);
    }

    private async handleProductAvailabilityChanged(event: any) {
        const { productId, available } = event.args;

        await prisma.product.updateMany({
            where: {
                chainId: config.chainId,
                productId: productId.toString(),
            },
            data: {
                available,
            },
        });

        console.log(`Product ${productId} availability changed to ${available}`);
    }

    private async handleOrderCreated(event: any) {
        const { orderId, buyer, vendorId, totalAmount, timestamp } = event.args;
        console.log(`Processing OrderCreated event: ID ${orderId}, Buyer ${buyer}, Vendor ${vendorId}`);

        const orderData = await orderManagerContract.getOrder(orderId);
        const orderItems = await orderManagerContract.getOrderItems(orderId);

        const deliveryMetadata = await this.fetchMetadata<DeliveryMetadata>(
            orderData.deliveryMetadataURI
        );

        const vendor = await this.ensureVendorExists(vendorId.toString());

        if (!vendor) {
            console.error(`Vendor ${vendorId} not found for order ${orderId}`);
            return;
        }

        const order = await prisma.order.create({
            data: {
                chainId: config.chainId,
                orderId: orderId.toString(),
                buyer: buyer.toLowerCase(),
                vendorId: vendorId.toString(),
                vendorDbId: vendor.id,
                totalAmount: totalAmount.toString(),
                platformFee: orderData.platformFee.toString(),
                vendorAmount: orderData.vendorAmount.toString(),
                status: Number(orderData.status),
                deliveryMetadataURI: orderData.deliveryMetadataURI,
                deliveryAddress: deliveryMetadata?.address,
                deliveryCity: deliveryMetadata?.city,
                deliveryState: deliveryMetadata?.state,
                deliveryZipCode: deliveryMetadata?.zipCode,
                deliveryPhone: deliveryMetadata?.phone,
                deliveryInstructions: deliveryMetadata?.instructions,
                orderCreatedAt: new Date(Number(timestamp) * 1000),
                orderUpdatedAt: new Date(Number(timestamp) * 1000),
            },
        });

        // Update vendor stats
        await prisma.vendor.update({
            where: { id: vendor.id },
            data: {
                totalOrders: { increment: 1 },
                totalRevenue: (BigInt(vendor.totalRevenue || "0") + BigInt(orderData.vendorAmount)).toString(),
            },
        });

        // Create order items
        for (const item of orderItems) {
            const product = await prisma.product.findUnique({
                where: {
                    chainId_productId: {
                        chainId: config.chainId,
                        productId: item.productId.toString(),
                    },
                },
            });

            if (product) {
                await prisma.orderItem.create({
                    data: {
                        orderId: order.id,
                        productId: product.id,
                        quantity: Number(item.quantity),
                        price: item.price.toString(),
                    },
                });
            }
        }

        console.log(`Order ${orderId} created`);
    }

    private async handleOrderStatusChanged(event: any) {
        const { orderId, newStatus, timestamp } = event.args;

        await prisma.order.updateMany({
            where: {
                chainId: config.chainId,
                orderId: orderId.toString(),
            },
            data: {
                status: Number(newStatus),
                orderUpdatedAt: new Date(Number(timestamp) * 1000),
            },
        });

        console.log(`Order ${orderId} status changed to ${newStatus}`);
    }

    private async fetchMetadata<T>(uri: string): Promise<T | null> {
        try {
            if (uri.startsWith("ipfs://")) {
                const cid = uri.replace("ipfs://", "");
                const url = `${config.ipfsGateway}${cid}`;
                const response = await axios.get(url, { timeout: 5000 });
                return response.data;
            } else if (uri.startsWith("http")) {
                const response = await axios.get(uri, { timeout: 5000 });
                return response.data;
            } else if (uri.startsWith("data:application/json;base64,")) {
                const base64 = uri.replace("data:application/json;base64,", "");
                const json = Buffer.from(base64, "base64").toString("utf8");
                return JSON.parse(json);
            }
            return null;
        } catch (error) {
            console.error(`Failed to fetch metadata from ${uri}:`, error);
            return null;
        }
    }

    stop() {
        this.isRunning = false;
        if (this.pollingInterval) {
            clearInterval(this.pollingInterval);
            this.pollingInterval = null;
        }
        console.log("Event indexer stopped");
    }
}

export const eventIndexer = new EventIndexer();
