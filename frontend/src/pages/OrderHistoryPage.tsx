import { useState, useEffect } from "react";
import { useAccount } from "wagmi";
import { api } from "../services/api";
import { formatEther } from "viem";
import { ORDER_STATUS_LABELS } from "@blinkit-dapp/shared/src/constants";

export const OrderHistoryPage = () => {
    const { address, isConnected } = useAccount();
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (isConnected && address) {
            loadOrders();
        }
    }, [isConnected, address]);

    const loadOrders = async () => {
        setLoading(true);
        try {
            const response = await api.orders.getByBuyer(address!, 1, 50);
            if (response.success) {
                setOrders(response.data.orders);
            }
        } catch (error) {
            console.error("Failed to load orders:", error);
        } finally {
            setLoading(false);
        }
    };

    if (!isConnected) {
        return (
            <div className="container" style={{ padding: "40px 0", textAlign: "center" }}>
                <h2>Please connect your wallet to view order history</h2>
            </div>
        );
    }

    return (
        <div className="container" style={{ padding: "40px 0" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "32px" }}>
                <h1 style={{ margin: 0 }}>Order History</h1>
                <button onClick={loadOrders} disabled={loading} className="btn-secondary" style={{ padding: "8px 16px" }}>
                    {loading ? "Refreshing..." : "Refresh"}
                </button>
            </div>

            {loading ? (
                <div className="loading">Loading orders...</div>
            ) : orders.length === 0 ? (
                <div className="empty-cart">
                    <p>No orders found.</p>
                </div>
            ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
                    {orders.map((order) => (
                        <div
                            key={order.orderId}
                            style={{
                                background: "var(--bg-primary)",
                                padding: "24px",
                                borderRadius: "var(--radius)",
                                boxShadow: "var(--shadow)",
                                border: "1px solid var(--border)"
                            }}
                        >
                            <div
                                style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    marginBottom: "16px",
                                    borderBottom: "1px solid var(--border)",
                                    paddingBottom: "12px",
                                }}
                            >
                                <div>
                                    <span style={{ fontWeight: "600", marginRight: "12px" }}>
                                        Order #{order.orderId}
                                    </span>
                                    <span
                                        style={{
                                            fontSize: "14px",
                                            color: "var(--text-secondary)",
                                        }}
                                    >
                                        {new Date(order.orderCreatedAt).toLocaleDateString()}
                                    </span>
                                </div>
                                <div>
                                    <span
                                        style={{
                                            padding: "4px 12px",
                                            borderRadius: "12px",
                                            fontSize: "12px",
                                            fontWeight: "600",
                                            background:
                                                order.status === 2 // Delivered
                                                    ? "var(--success)"
                                                    : order.status === 3 // Cancelled
                                                        ? "var(--danger)"
                                                        : "var(--primary)",
                                            color: "white",
                                        }}
                                    >
                                        {ORDER_STATUS_LABELS[order.status] || "Unknown"}
                                    </span>
                                </div>
                            </div>

                            <div style={{ marginBottom: "16px" }}>
                                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                                    {order.items.map((item: any) => (
                                        <div key={item.id} style={{ display: "flex", justifyContent: "space-between", fontSize: "14px" }}>
                                            <span>{item.quantity}x {item.product?.name || "Product " + (item.productId || "")}</span>
                                            <span>{formatEther(BigInt(item.price || 0))} ETH</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div
                                style={{
                                    display: "flex",
                                    justifyContent: "flex-end",
                                    borderTop: "1px solid var(--border)",
                                    paddingTop: "12px",
                                }}
                            >
                                <div style={{ textAlign: "right" }}>
                                    <p style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
                                        Total Amount
                                    </p>
                                    <p
                                        style={{
                                            fontSize: "18px",
                                            fontWeight: "700",
                                            color: "var(--primary)",
                                        }}
                                    >
                                        {formatEther(BigInt(order.totalAmount))} ETH
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};
