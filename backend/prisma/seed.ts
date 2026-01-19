import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('Cleaning up database...');
    await prisma.orderItem.deleteMany();
    await prisma.order.deleteMany();
    await prisma.product.deleteMany();
    await prisma.vendor.deleteMany();
    await prisma.eventLog.deleteMany();

    console.log('Seeding dummy data...');

    const chainId = 9029; // Local Hardhat chain ID

    // --- Create Vendors ---
    const vendors = [
        {
            vendorId: "1",
            name: "Fresh Groceries Central",
            owner: "0x8a2e89c48e290f745845c9b615c525f745237cb9", // Local Account #0
            metadataURI: "ipfs://vendor1",
            description: "Everything fresh from the farm",
            logo: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=200&h=200",
            active: true,
            registeredAt: new Date(),
            categories: ["Vegetables", "Fruits", "Dairy"],
        },
        {
            vendorId: "2",
            name: "Daily Needs Store",
            owner: "0x8a2e89c48e290f745845c9b615c525f745237cb9", // Using same owner for convenience
            metadataURI: "ipfs://vendor2",
            description: "Daily essentials at your doorstep",
            logo: "https://images.unsplash.com/photo-1534723452862-4c874018d66d?auto=format&fit=crop&w=200&h=200",
            active: true,
            registeredAt: new Date(),
            categories: ["Snacks", "Beverages", "Cleaning"],
        }
    ];

    const createdVendors = [];
    for (const v of vendors) {
        const vendor = await prisma.vendor.create({
            data: {
                ...v,
                chainId,
            }
        });
        createdVendors.push(vendor);
        console.log(`Created Vendor: ${v.name}`);
    }

    // --- Create Products ---
    const products = [
        // Products for Vendor 1
        {
            vendorDbId: createdVendors[0].id,
            vendorId: "1",
            productId: "1",
            name: "Organic Tomatoes",
            price: "2000000000000000", // 0.002 ETH
            stock: 100,
            category: "Vegetables",
            image: "https://images.unsplash.com/photo-1546473427-e1bc15550a7e?auto=format&fit=crop&w=400&h=400",
            description: "Juicy red organic tomatoes",
            unit: "kg",
            weight: "1.0",
            metadataURI: "ipfs://prod1",
            productCreatedAt: new Date(),
            productUpdatedAt: new Date(),
        },
        {
            vendorDbId: createdVendors[0].id,
            vendorId: "1",
            productId: "2",
            name: "Fresh Spinach",
            price: "1500000000000000", // 0.0015 ETH
            stock: 50,
            category: "Vegetables",
            image: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=400&h=400",
            description: "Greens full of iron",
            unit: "bunch",
            weight: "0.25",
            metadataURI: "ipfs://prod2",
            productCreatedAt: new Date(),
            productUpdatedAt: new Date(),
        },
        // Products for Vendor 2
        {
            vendorDbId: createdVendors[1].id,
            vendorId: "2",
            productId: "3",
            name: "Chocolate Cookies",
            price: "3000000000000000", // 0.003 ETH
            stock: 200,
            category: "Snacks",
            image: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=400&h=400",
            description: "Yummy chocolate chip cookies",
            unit: "pack",
            weight: "0.5",
            metadataURI: "ipfs://prod3",
            productCreatedAt: new Date(),
            productUpdatedAt: new Date(),
        },
        {
            vendorDbId: createdVendors[1].id,
            vendorId: "2",
            productId: "4",
            name: "Orange Juice",
            price: "4000000000000000", // 0.004 ETH
            stock: 80,
            category: "Beverages",
            image: "https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?auto=format&fit=crop&w=400&h=400",
            description: "Freshly squeezed oranges",
            unit: "liter",
            weight: "1.0",
            metadataURI: "ipfs://prod4",
            productCreatedAt: new Date(),
            productUpdatedAt: new Date(),
        }
    ];

    for (const p of products) {
        await prisma.product.create({
            data: {
                ...p,
                chainId,
            }
        });
        console.log(`Created Product: ${p.name}`);
    }

    console.log('Seeding finished!');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
