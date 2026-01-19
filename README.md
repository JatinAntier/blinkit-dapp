# Blinkit DApp - Decentralized Grocery Delivery Platform

A production-ready decentralized grocery delivery application built with Web3 technologies.

## 🏗️ Architecture

### Tech Stack

**Smart Contracts:**
- Solidity ^0.8.20
- Hardhat
- OpenZeppelin Contracts

**Backend:**
- Node.js + TypeScript
- Express
- Prisma ORM
- PostgreSQL
- Ethers.js

**Frontend:**
- React 18 + TypeScript
- Vite
- Wagmi + Viem
- WalletConnect v2
- Zustand
- Tailwind CSS

## 📁 Project Structure

```
blinkit-dapp/
├── contracts/          # Smart contracts
├── backend/            # Backend API
├── frontend/           # React frontend
├── shared/             # Shared types and constants
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js >= 18
- PostgreSQL
- MetaMask or WalletConnect compatible wallet

### 1. Install Dependencies

```bash
# Install root dependencies
npm install

# Install contract dependencies
cd contracts && npm install

# Install backend dependencies
cd ../backend && npm install

# Install frontend dependencies
cd ../frontend && npm install
```

### 2. Setup Environment Variables

**Contracts (.env):**
```bash
cd contracts
cp .env.example .env
# Edit .env with your values
```

**Backend (.env):**
```bash
cd backend
cp .env.example .env
# Edit .env with your database URL and other values
```

**Frontend (.env):**
```bash
cd frontend
cp .env.example .env
# Edit .env with your WalletConnect project ID
```


### 3. Setup Database

**Using Docker (Recommended):**
```bash
# Start PostgreSQL and PGAdmin
docker-compose up -d

# Check if running
docker ps
```

**Run Migrations:**
```bash
cd backend
npm run prisma:migrate
```

### 4. Deploy Smart Contracts

**Local Development:**
```bash
# Terminal 1: Start local blockchain
cd contracts
npm run node

# Terminal 2: Deploy contracts
npm run deploy:local
```

**Testnet (Sepolia):**
```bash
cd contracts
npm run deploy:sepolia
```

### 5. Update Contract Addresses

After deployment, update the contract addresses in:
- `backend/.env`
- `frontend/src/web3/contracts.ts`

### 6. Start Backend

```bash
cd backend
npm run dev
```

### 7. Start Frontend

```bash
cd frontend
npm run dev
```

## 📝 Smart Contracts

### VendorRegistry
Manages vendor registration and verification.

**Key Functions:**
- `registerVendor(metadataURI)` - Register as a vendor
- `updateVendorMetadata(vendorId, metadataURI)` - Update vendor info
- `toggleVendorStatus(vendorId)` - Enable/disable vendor

### ProductRegistry
Manages product listings.

**Key Functions:**
- `createProduct(metadataURI, price, stock)` - Create new product
- `updateProduct(productId, metadataURI, price, stock)` - Update product
- `toggleProductAvailability(productId)` - Enable/disable product

### OrderManager
Handles order lifecycle and escrow.

**Key Functions:**
- `createOrder(vendorId, productIds, quantities, deliveryMetadataURI)` - Place order
- `confirmOrder(orderId)` - Vendor confirms order
- `markDelivered(orderId)` - Mark order as delivered
- `cancelOrder(orderId)` - Cancel order

### PlatformTreasury
Manages platform fees.

**Key Functions:**
- `withdrawFees(amount)` - Withdraw collected fees

## 🔐 Security Features

- ✅ ReentrancyGuard on all state-changing functions
- ✅ Pausable contracts for emergency stops
- ✅ Pull-payment pattern for fund withdrawals
- ✅ Checks-Effects-Interactions pattern
- ✅ Input validation on all functions
- ✅ Event emission for all state changes

## 🎯 Key Features

### For Buyers
- Browse products from multiple vendors
- Add items to cart
- Place orders with crypto payments
- Track order status
- Cancel pending orders

### For Vendors
- Register as a vendor
- List products with metadata
- Manage inventory
- Confirm and fulfill orders
- Track revenue and statistics

### Platform
- Configurable platform fee (default 2.5%)
- Event indexing for off-chain data
- RESTful API for frontend
- IPFS support for metadata

## 🧪 Testing

```bash
# Test contracts
cd contracts
npm test

# Test backend
cd backend
npm test

# Test frontend
cd frontend
npm test
```

## 📦 Deployment

### Production Deployment

1. **Deploy Contracts:**
```bash
cd contracts
npm run deploy:polygon  # or your target network
npm run verify:polygon  # verify on block explorer
```

2. **Setup Database:**
```bash
cd backend
npm run prisma:push
```

3. **Build Backend:**
```bash
cd backend
npm run build
npm start
```

4. **Build Frontend:**
```bash
cd frontend
npm run build
npm run preview
```

## 🔧 Configuration

### Platform Fee
Default: 2.5% (250 basis points)

To change, call `setPlatformFee(newFeePercentage)` on OrderManager contract.

### Registration Fee
Default: 0.01 ETH

To change, call `setRegistrationFee(newFee)` on VendorRegistry contract.

## 📚 API Documentation

### Vendors
- `GET /api/vendors` - Get all vendors
- `GET /api/vendors/:vendorId` - Get vendor by ID
- `GET /api/vendors/owner/:owner` - Get vendor by owner address
- `GET /api/vendors/search?q=query` - Search vendors
- `GET /api/vendors/:vendorId/stats` - Get vendor statistics

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:productId` - Get product by ID
- `GET /api/products/vendor/:vendorId` - Get products by vendor
- `GET /api/products/search?q=query` - Search products
- `GET /api/products/category/:category` - Get products by category
- `GET /api/products/categories` - Get all categories

### Orders
- `GET /api/orders` - Get all orders
- `GET /api/orders/:orderId` - Get order by ID
- `GET /api/orders/buyer/:buyer` - Get orders by buyer
- `GET /api/orders/vendor/:vendorId` - Get orders by vendor
- `GET /api/orders/stats` - Get order statistics

## 🤝 Contributing

This is a production-ready template. Feel free to customize and extend.

## 📄 License

MIT

## 🆘 Support

For issues and questions, please open a GitHub issue.

---

**Built with ❤️ by Antigravity**
