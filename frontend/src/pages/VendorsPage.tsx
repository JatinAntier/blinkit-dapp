import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";

export const VendorsPage = () => {
    const [vendors, setVendors] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadVendors();
    }, []);

    const loadVendors = async () => {
        setLoading(true);
        try {
            const res = await api.vendors.getAll();
            if (res.success) {
                setVendors(res.data.vendors);
            }
        } catch (error) {
            console.error("Failed to load vendors:", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="vendors-page container" style={{ padding: "40px 0" }}>
            <h1 style={{ marginBottom: "32px" }}>Local Vendors</h1>

            {loading ? (
                <div className="loading">Loading vendors...</div>
            ) : (
                <div className="vendors-grid" style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
                    gap: "24px"
                }}>
                    {vendors.length === 0 ? (
                        <p>No vendors found.</p>
                    ) : (
                        vendors.map((vendor) => (
                            <div key={vendor.id} className="vendor-card" style={{
                                background: "var(--bg-primary)",
                                padding: "24px",
                                borderRadius: "var(--radius)",
                                boxShadow: "var(--shadow)",
                                border: "1px solid var(--border)",
                                transition: "transform 0.2s"
                            }}>
                                <div style={{ display: "flex", gap: "16px", marginBottom: "16px" }}>
                                    {vendor.logo ? (
                                        <img src={vendor.logo} alt={vendor.name} style={{ width: "64px", height: "64px", borderRadius: "8px", objectFit: "cover" }} />
                                    ) : (
                                        <div style={{ width: "64px", height: "64px", borderRadius: "8px", background: "var(--bg-tertiary)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "24px" }}>🏪</div>
                                    )}
                                    <div>
                                        <h2 style={{ fontSize: "18px", marginBottom: "4px" }}>{vendor.name}</h2>
                                        <p style={{ fontSize: "14px", color: "var(--text-secondary)" }}>{vendor.address}</p>
                                    </div>
                                </div>
                                <p style={{ fontSize: "14px", color: "var(--text-secondary)", marginBottom: "20px", display: "-webkit-box", WebkitLineClamp: "2", WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                                    {vendor.description || "Leading local vendor providing quality products."}
                                </p>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                    <div style={{ display: "flex", gap: "8px" }}>
                                        {vendor.categories?.slice(0, 2).map((cat: string) => (
                                            <span key={cat} style={{ fontSize: "12px", background: "var(--bg-tertiary)", padding: "2px 8px", borderRadius: "4px" }}>{cat}</span>
                                        ))}
                                    </div>
                                    <Link to={`/products?vendorId=${vendor.vendorId}`} className="btn-primary" style={{ padding: "8px 16px", fontSize: "14px" }}>
                                        View Products
                                    </Link>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>
    );
};
