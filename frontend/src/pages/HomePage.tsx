import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";
import { ProductCard } from "../components/ProductCard";

export const HomePage = () => {
    const [featuredProducts, setFeaturedProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadFeatured();
    }, []);

    const loadFeatured = async () => {
        setLoading(true);
        try {
            const res = await api.products.getAll({ page: 1, pageSize: 8, available: true });
            if (res.success) {
                setFeaturedProducts(res.data.products);
            }
        } catch (error) {
            console.error("Failed to load featured products:", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="home-page">
            <section className="hero" style={{
                padding: "80px 0",
                background: "linear-gradient(135deg, var(--primary-light) 0%, var(--primary) 100%)",
                color: "white",
                marginBottom: "60px"
            }}>
                <div className="container" style={{ textAlign: "center", color: "black" }}>
                    <h1 className="hero-title" style={{ fontSize: "48px", fontWeight: "800", marginBottom: "24px" }}>
                        Groceries at your doorstep in minutes
                    </h1>
                    <p className="hero-subtitle" style={{ fontSize: "20px", opacity: "0.9", marginBottom: "40px", maxWidth: "700px", margin: "0 auto 40px" }}>
                        Buy fresh vegetables, fruits, dairy products and more from local vendors on the Qubetics blockchain.
                    </p>
                    {/* <div style={{ display: "flex", gap: "16px", justifyContent: "center" }}>
                        <Link to="/products" className="btn-primary" style={{ background: "white", color: "var(--primary)", padding: "14px 32px", fontSize: "18px" }}>
                            Shop Now
                        </Link>
                        <Link to="/vendors" className="btn-secondary" style={{ border: "2px solid white", color: "white", padding: "14px 32px", fontSize: "18px" }}>
                            View Vendors
                        </Link>
                    </div> */}
                </div>
            </section>

            <section className="featured-products container" style={{ marginBottom: "80px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "32px" }}>
                    <div>
                        <h2 style={{ fontSize: "32px" }}>Featured Products</h2>
                        <p style={{ color: "var(--text-secondary)", marginTop: "8px" }}>Handpicked fresh items for you</p>
                    </div>
                    <Link to="/products" style={{ color: "var(--primary)", fontWeight: "600" }}>View All Items →</Link>
                </div>

                {loading ? (
                    <div className="loading">Loading featured products...</div>
                ) : (
                    <div className="products-grid">
                        {featuredProducts.length === 0 ? (
                            <p>No products available yet.</p>
                        ) : (
                            featuredProducts.map((product) => (
                                <ProductCard
                                    key={product.id}
                                    productId={product.productId}
                                    name={product.name}
                                    image={product.image}
                                    price={product.price}
                                    stock={product.stock}
                                    category={product.category}
                                    vendorId={product.vendor.vendorId}
                                    vendorName={product.vendor.name}
                                />
                            ))
                        )}
                    </div>
                )}
            </section>

            <section className="why-us" style={{ background: "var(--bg-tertiary)", padding: "80px 0" }}>
                <div className="container">
                    <h2 style={{ textAlign: "center", fontSize: "32px", marginBottom: "48px" }}>Why Decentralized Blinkit?</h2>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "32px" }}>
                        <div style={{ background: "white", padding: "32px", borderRadius: "16px", boxShadow: "var(--shadow)" }}>
                            <div style={{ fontSize: "40px", marginBottom: "16px" }}>⚡</div>
                            <h3 style={{ fontSize: "20px", marginBottom: "12px" }}>Ultra Fast Delivery</h3>
                            <p style={{ color: "var(--text-secondary)" }}>Get your groceries delivered in 10-20 minutes from the nearest vendor.</p>
                        </div>
                        <div style={{ background: "white", padding: "32px", borderRadius: "16px", boxShadow: "var(--shadow)" }}>
                            <div style={{ fontSize: "40px", marginBottom: "16px" }}>🛡️</div>
                            <h3 style={{ fontSize: "20px", marginBottom: "12px" }}>Blockchain Security</h3>
                            <p style={{ color: "var(--text-secondary)" }}>Payments are secured by smart contracts. Funds only released when you confirm delivery.</p>
                        </div>
                        <div style={{ background: "white", padding: "32px", borderRadius: "16px", boxShadow: "var(--shadow)" }}>
                            <div style={{ fontSize: "40px", marginBottom: "16px" }}>🥬</div>
                            <h3 style={{ fontSize: "20px", marginBottom: "12px" }}>Fresh Quality</h3>
                            <p style={{ color: "var(--text-secondary)" }}>Products sourced directly from local vendors ensuring maximum freshness.</p>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};
