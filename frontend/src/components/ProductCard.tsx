import { useCartStore } from "../store/cartStore";
import { formatEther } from "viem";

interface ProductCardProps {
    productId: string;
    name: string;
    image: string;
    price: string;
    stock: number;
    category?: string;
    vendorId: string;
    vendorName: string;
}

export const ProductCard = ({
    productId,
    name,
    image,
    price,
    stock,
    category,
    vendorId,
    vendorName,
}: ProductCardProps) => {
    const addItem = useCartStore((state) => state.addItem);

    const handleAddToCart = () => {
        addItem({
            productId,
            name,
            image,
            price,
            quantity: 1,
            stock,
            vendorId,
            vendorName,
        });
    };

    return (
        <div className="product-card">
            <div className="product-image">
                <img src={image || "/placeholder-product.png"} alt={name} />
                {category && <span className="product-category">{category}</span>}
            </div>
            <div className="product-info">
                <h3 className="product-name">{name}</h3>
                <div className="product-footer">
                    <div className="product-price">
                        <span className="price-value">{formatEther(BigInt(price))}</span>
                        <span className="price-currency">ETH</span>
                    </div>
                    <button
                        onClick={handleAddToCart}
                        disabled={stock === 0}
                        className="btn-add-to-cart"
                    >
                        {stock === 0 ? "Out of Stock" : "Add to Cart"}
                    </button>
                </div>
                {stock > 0 && stock < 10 && (
                    <p className="product-stock-warning">Only {stock} left!</p>
                )}
            </div>
        </div>
    );
};
