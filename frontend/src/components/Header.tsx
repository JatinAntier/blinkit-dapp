import { Link } from "react-router-dom";
import { useAccount } from "wagmi";
import { WalletConnect } from "./WalletConnect";
import { useCartStore } from "../store/cartStore";

export const Header = () => {
    const { isConnected } = useAccount();
    const itemCount = useCartStore((state) => state.getItemCount());

    return (
        <header className="header">
            <div className="container">
                <div className="header-content">
                    <Link to="/" className="logo">
                        <span className="logo-icon">🛒</span>
                        <span className="logo-text">BlinkitDApp</span>
                    </Link>

                    <nav className="nav">
                        <Link to="/" className="nav-link">
                            Home
                        </Link>
                        <Link to="/products" className="nav-link">
                            Products
                        </Link>
                        {isConnected && (
                            <>
                                <Link to="/orders" className="nav-link">
                                    My Orders
                                </Link>
                                <Link to="/vendor-dashboard" className="nav-link">
                                    Admin
                                </Link>
                            </>
                        )}
                    </nav>

                    <div className="header-actions">
                        <Link to="/cart" className="cart-button">
                            <span className="cart-icon">🛒</span>
                            {itemCount > 0 && <span className="cart-badge">{itemCount}</span>}
                        </Link>
                        <WalletConnect />
                    </div>
                </div>
            </div>
        </header>
    );
};
