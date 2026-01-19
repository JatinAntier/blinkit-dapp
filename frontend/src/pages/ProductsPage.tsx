import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../services/api";
import { ProductCard } from "../components/ProductCard";

export const ProductsPage = () => {
    const [searchParams] = useSearchParams();
    const vendorId = searchParams.get("vendorId");

    const [products, setProducts] = useState<any[]>([]);
    const [categories, setCategories] = useState<string[]>([]);
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, [selectedCategory, vendorId]);

    const loadData = async () => {
        setLoading(true);
        try {
            let productsRes;

            if (vendorId) {
                productsRes = await api.products.getByVendor(vendorId, 1, 50);
            } else if (selectedCategory) {
                productsRes = await api.products.getByCategory(selectedCategory, 1, 50);
            } else {
                productsRes = await api.products.getAll({ page: 1, pageSize: 50, available: true });
            }

            const categoriesRes = await api.products.getCategories();

            if (productsRes.success) {
                // If it's getByVendor, the structure might be different
                if (vendorId) {
                    setProducts(productsRes.data.products || []);
                } else {
                    setProducts(productsRes.data.products);
                }
            }

            if (categoriesRes.success) {
                setCategories(categoriesRes.data);
            }
        } catch (error) {
            console.error("Failed to load products:", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="products-page container" style={{ padding: "40px 0" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "32px" }}>
                <div>
                    <h1>{vendorId ? "Vendor Products" : "All Products"}</h1>
                    <p style={{ color: "var(--text-secondary)", marginTop: "8px" }}>
                        Browse through our selection of fresh items
                    </p>
                </div>
            </div>

            <section className="categories" style={{ marginBottom: "32px" }}>
                <div className="category-filters" style={{ display: "flex", gap: "12px", overflowX: "auto", paddingBottom: "8px" }}>
                    <button
                        onClick={() => setSelectedCategory(null)}
                        className={`category-btn ${!selectedCategory ? "active" : ""}`}
                        style={{ whiteSpace: "nowrap" }}
                    >
                        All Categories
                    </button>
                    {categories.map((category) => (
                        <button
                            key={category}
                            onClick={() => setSelectedCategory(category)}
                            className={`category-btn ${selectedCategory === category ? "active" : ""}`}
                            style={{ whiteSpace: "nowrap" }}
                        >
                            {category}
                        </button>
                    ))}
                </div>
            </section>

            <section className="products">
                {loading ? (
                    <div className="loading">Loading products...</div>
                ) : (
                    <div className="products-grid">
                        {products.length === 0 ? (
                            <div style={{ textAlign: "center", padding: "40px", width: "100%" }}>
                                <p style={{ fontSize: "18px", color: "var(--text-secondary)" }}>No products found.</p>
                            </div>
                        ) : (
                            products.map((product) => (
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
        </div>
    );
};
