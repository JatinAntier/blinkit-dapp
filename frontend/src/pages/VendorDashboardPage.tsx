import { useState, useEffect } from "react";
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { api } from "../services/api";
import { formatEther } from "viem";
import { ORDER_STATUS_LABELS } from "@blinkit-dapp/shared/src/constants";
import { OrderManagerABI, VendorRegistryABI, ProductRegistryABI } from "../web3/abis";
import { getContractAddresses } from "../web3/contracts";
import { parseEther } from "viem";

export const VendorDashboardPage = () => {
    const { address, isConnected, chainId } = useAccount();
    const [vendor, setVendor] = useState<any>(null);
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState<any>(null);
    const { writeContract, data: hash } = useWriteContract();
    const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

    // Product state
    const [prodName, setProdName] = useState("");
    const [prodPrice, setProdPrice] = useState("");
    const [prodStock, setProdStock] = useState("");
    const [prodImage, setProdImage] = useState("");
    const [prodCategory, setProdCategory] = useState("");
    useEffect(() => {
        if (isConnected && address) {
            loadVendorData();
        }
    }, [isConnected, address, isSuccess]); // Reload when transaction succeeds

    const loadVendorData = async () => {
        setLoading(true);
        try {
            // SINGLE VENDOR MODEL: We always use vendorId "1"
            const vId = "1";
            const vendorRes = await api.vendors.getById(vId);

            if (vendorRes.success && vendorRes.data) {
                const vendorData = vendorRes.data;
                setVendor(vendorData);

                // Check if current user is the owner
                if (vendorData.owner === address?.toLowerCase()) {
                    // Get vendor orders
                    const ordersRes = await api.orders.getByVendor(vId, 1, 50);
                    if (ordersRes.success) {
                        setOrders(ordersRes.data.orders);
                    }

                    // Get stats
                    const statsRes = await api.vendors.getStats(vId);
                    if (statsRes.success) {
                        setStats(statsRes.data.stats);
                    }
                }
            } else {
                // If vendor 1 doesn't exist, we will show the registration form to let the first admin create it
                setVendor(null);
            }
        } catch (error) {
            console.error("Failed to load admin data:", error);
        } finally {
            setLoading(false);
        }
    };



    const handleAddProduct = async () => {
        if (!chainId) return;
        const contracts = getContractAddresses(chainId);

        const metadata = {
            name: prodName,
            image: prodImage,
            category: prodCategory,
            description: "New product",
        };

        const metadataURI = `data:application/json;base64,${btoa(JSON.stringify(metadata))}`;

        try {
            writeContract({
                address: contracts.productRegistry,
                abi: ProductRegistryABI,
                functionName: "createProduct",
                args: [metadataURI, parseEther(prodPrice), BigInt(prodStock)],
            });
            // Clear form
            setProdName("");
            setProdPrice("");
            setProdStock("");
            setProdImage("");
            setProdCategory("");
        } catch (err) {
            console.error("Failed to add product", err);
            alert("Failed to add product");
        }
    };

    const handleStatusChange = async (orderId: string, action: "accept" | "reject" | "deliver") => {
        if (!chainId) return;
        const contracts = getContractAddresses(chainId);

        try {
            if (action === "accept") {
                writeContract({
                    address: contracts.orderManager,
                    abi: OrderManagerABI,
                    functionName: "confirmOrder",
                    args: [BigInt(orderId)],
                });
            } else if (action === "reject") {
                writeContract({
                    address: contracts.orderManager,
                    abi: OrderManagerABI,
                    functionName: "cancelOrder",
                    args: [BigInt(orderId)],
                });
            } else if (action === "deliver") {
                writeContract({
                    address: contracts.orderManager,
                    abi: OrderManagerABI,
                    functionName: "markDelivered",
                    args: [BigInt(orderId)],
                });
            }
        } catch (err) {
            console.error("Transaction failed", err);
            alert("Transaction failed");
        }
    };

    if (!isConnected) {
        return <div className="container" style={{ padding: "40px 0", textAlign: "center" }}>Please connect wallet</div>;
    }

    if (loading) {
        return <div className="loading">Loading admin dashboard...</div>;
    }

    if (!vendor) {
        return (
            <div className="container" style={{ padding: "40px 0", textAlign: "center" }}>
                <h2>Initializing Store...</h2>
                <p>Please wait while the platform store details are being synchronized from the blockchain.</p>
            </div>
        );
    }

    if (vendor.owner !== address?.toLowerCase()) {
        return (
            <div className="container" style={{ padding: "40px 0", textAlign: "center" }}>
                <h2>Access Denied</h2>
                <p>Only the platform administrator ({vendor.owner}) can access the Admin Dashboard.</p>
            </div>
        );
    }

    return (
        <div className="container" style={{ padding: "40px 0" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "32px" }}>
                <h1>Admin Dashboard</h1>
                <div style={{ background: "var(--bg-primary)", padding: "12px 24px", borderRadius: "var(--radius)", boxShadow: "var(--shadow)" }}>
                    <span style={{ color: "var(--text-secondary)" }}>Total Revenue: </span>
                    <span style={{ fontWeight: "700", color: "var(--primary)", fontSize: "18px" }}>
                        {formatEther(BigInt(stats?.totalRevenue || 0))} ETH
                    </span>
                </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "32px", marginBottom: "40px" }}>
                {/* Add Product Form */}
                <div style={{ background: "var(--bg-primary)", padding: "24px", borderRadius: "var(--radius)", boxShadow: "var(--shadow)", border: "1px solid var(--border)", height: "fit-content" }}>
                    <h2 style={{ fontSize: "18px", marginBottom: "20px" }}>Add New Product</h2>
                    <div style={{ display: "grid", gap: "12px" }}>
                        <input type="text" placeholder="Name" value={prodName} onChange={e => setProdName(e.target.value)} style={{ padding: "10px", borderRadius: "6px", border: "1px solid var(--border)" }} />
                        <input type="text" placeholder="Price (ETH)" value={prodPrice} onChange={e => setProdPrice(e.target.value)} style={{ padding: "10px", borderRadius: "6px", border: "1px solid var(--border)" }} />
                        <input type="number" placeholder="Stock" value={prodStock} onChange={e => setProdStock(e.target.value)} style={{ padding: "10px", borderRadius: "6px", border: "1px solid var(--border)" }} />
                        <input type="text" placeholder="Image URL" value={prodImage} onChange={e => setProdImage(e.target.value)} style={{ padding: "10px", borderRadius: "6px", border: "1px solid var(--border)" }} />
                        <input type="text" placeholder="Category" value={prodCategory} onChange={e => setProdCategory(e.target.value)} style={{ padding: "10px", borderRadius: "6px", border: "1px solid var(--border)" }} />
                        <button onClick={handleAddProduct} disabled={isConfirming || !prodName} className="btn-primary" style={{ marginTop: "8px" }}>
                            {isConfirming ? "Processing..." : "Add Product"}
                        </button>
                    </div>
                </div>

                {/* Recent Orders */}
                <div>
                    <h2 style={{ fontSize: "18px", marginBottom: "20px" }}>Pending Orders</h2>
                    {orders.filter((o: any) => o.status === 0).length === 0 ? (
                        <p style={{ color: "var(--text-secondary)" }}>No pending orders.</p>
                    ) : (
                        <div style={{ display: "grid", gap: "20px" }}>
                            {orders.filter((o: any) => o.status === 0).map(order => (
                                <div key={order.id} style={{ background: "var(--bg-primary)", padding: "20px", borderRadius: "var(--radius)", border: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                    <div>
                                        <h3 style={{ fontSize: "16px", marginBottom: "4px" }}>Order #{order.orderId}</h3>
                                        <p style={{ fontSize: "14px", color: "var(--text-secondary)" }}>{new Date(order.orderCreatedAt).toLocaleString()}</p>
                                        <div style={{ marginTop: "8px" }}>
                                            {order.items.map((item: any) => (
                                                <span key={item.id} style={{ display: "inline-block", background: "var(--bg-tertiary)", padding: "2px 8px", borderRadius: "4px", fontSize: "12px", marginRight: "8px" }}>
                                                    {item.quantity}x {item.product?.name || "Unknown"}
                                                </span>
                                            ))}
                                        </div>
                                    </div>

                                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "12px" }}>
                                        <span style={{ fontWeight: "700", color: "var(--primary)" }}>{formatEther(BigInt(order.totalAmount))} ETH</span>
                                        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                                            <div style={{ display: "flex", gap: "8px" }}>
                                                <button onClick={() => handleStatusChange(order.orderId, "deliver")} disabled={isConfirming} className="btn-primary" style={{ padding: "6px 12px", fontSize: "12px", backgroundColor: "#28a745" }}>Deliver</button>
                                                <button onClick={() => handleStatusChange(order.orderId, "reject")} disabled={isConfirming} className="btn-primary" style={{ padding: "6px 12px", fontSize: "12px", backgroundColor: "var(--error, #ff4d4d)" }}>Reject</button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
