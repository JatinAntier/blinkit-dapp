import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { useCartStore } from "../store/cartStore";
import { formatEther } from "viem";
import { getContractAddresses } from "../web3/contracts";
import { OrderManagerABI } from "../web3/abis";

export const CartPage = () => {
    const navigate = useNavigate();
    const { address, chainId } = useAccount();
    const items = useCartStore((state) => state.items);
    const removeItem = useCartStore((state) => state.removeItem);
    const updateQuantity = useCartStore((state) => state.updateQuantity);
    const clearCart = useCartStore((state) => state.clearCart);
    const getTotalAmount = useCartStore((state) => state.getTotalAmount());

    const [deliveryAddress, setDeliveryAddress] = useState("");
    const [deliveryCity, setDeliveryCity] = useState("");
    const [deliveryState, setDeliveryState] = useState("");
    const [deliveryZipCode, setDeliveryZipCode] = useState("");
    const [deliveryPhone, setDeliveryPhone] = useState("");

    const { writeContract, data: hash, error: writeError, isError: isWriteError } = useWriteContract();
    const { isLoading: isConfirming, isSuccess, isError: isConfirmError, error: confirmError } = useWaitForTransactionReceipt({ hash });

    useEffect(() => {
        if (isWriteError) {
            alert(`Failed to send transaction: ${writeError?.message}`);
        }
        if (isConfirmError) {
            alert(`Transaction failed: ${confirmError?.message}`);
        }
    }, [isWriteError, isConfirmError, writeError, confirmError]);

    useEffect(() => {
        if (isSuccess) {
            clearCart();
            navigate("/orders");
        }
    }, [isSuccess, navigate, clearCart]);

    const handleCheckout = async () => {
        if (!address || !chainId) {
            alert("Please connect your wallet");
            return;
        }

        if (items.length === 0) {
            alert("Cart is empty");
            return;
        }

        const vendorId = items[0].vendorId;
        const productIds = items.map((item) => BigInt(item.productId));
        const quantities = items.map((item) => BigInt(item.quantity));

        // Create delivery metadata (in production, upload to IPFS)
        const deliveryMetadata = {
            address: deliveryAddress,
            city: deliveryCity,
            state: deliveryState,
            zipCode: deliveryZipCode,
            phone: deliveryPhone,
        };

        const deliveryMetadataURI = `data:application/json;base64,${btoa(
            JSON.stringify(deliveryMetadata)
        )}`;

        const contracts = getContractAddresses(chainId);

        try {
            console.log(vendorId, productIds, quantities, deliveryMetadataURI);
            writeContract({
                address: contracts.orderManager,
                abi: OrderManagerABI,
                functionName: "createOrder",
                args: [BigInt(vendorId), productIds, quantities, deliveryMetadataURI],
                value: getTotalAmount,
            });
        } catch (error) {
            console.error("Failed to place order:", error);
            alert("Failed to place order");
        }
    };

    if (items.length === 0) {
        return (
            <div className="cart-page">
                <div className="container">
                    <h1>Shopping Cart</h1>
                    <div className="empty-cart">
                        <p>Your cart is empty</p>
                        <button onClick={() => navigate("/")} className="btn-primary">
                            Continue Shopping
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="cart-page">
            <div className="container">
                <h1>Shopping Cart</h1>

                <div className="cart-content">
                    <div className="cart-items">
                        {items.map((item) => (
                            <div key={item.productId} className="cart-item">
                                <img src={item.image || "/placeholder-product.png"} alt={item.name} />
                                <div className="cart-item-info">
                                    <h3>{item.name}</h3>
                                    <p className="price">{formatEther(BigInt(item.price))} ETH</p>
                                </div>
                                <div className="cart-item-quantity">
                                    <button
                                        onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                                        disabled={item.quantity <= 1}
                                    >
                                        -
                                    </button>
                                    <span>{item.quantity}</span>
                                    <button
                                        onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                                        disabled={item.quantity >= item.stock}
                                    >
                                        +
                                    </button>
                                </div>
                                <button
                                    onClick={() => removeItem(item.productId)}
                                    className="btn-remove"
                                >
                                    Remove
                                </button>
                            </div>
                        ))}
                    </div>

                    <div className="cart-checkout">
                        <h2>Delivery Information</h2>
                        <div className="form-group">
                            <input
                                type="text"
                                placeholder="Address"
                                value={deliveryAddress}
                                onChange={(e) => setDeliveryAddress(e.target.value)}
                                required
                            />
                            <input
                                type="text"
                                placeholder="City"
                                value={deliveryCity}
                                onChange={(e) => setDeliveryCity(e.target.value)}
                                required
                            />
                            <input
                                type="text"
                                placeholder="State"
                                value={deliveryState}
                                onChange={(e) => setDeliveryState(e.target.value)}
                                required
                            />
                            <input
                                type="text"
                                placeholder="Zip Code"
                                value={deliveryZipCode}
                                onChange={(e) => setDeliveryZipCode(e.target.value)}
                                required
                            />
                            <input
                                type="tel"
                                placeholder="Phone"
                                value={deliveryPhone}
                                onChange={(e) => setDeliveryPhone(e.target.value)}
                                required
                            />
                        </div>

                        <div className="cart-summary">
                            <div className="summary-row">
                                <span>Total:</span>
                                <span className="total-amount">
                                    {formatEther(getTotalAmount)} ETH
                                </span>
                            </div>
                        </div>

                        <button
                            onClick={handleCheckout}
                            disabled={isConfirming || !deliveryAddress}
                            className="btn-checkout"
                        >
                            {isConfirming ? "Processing..." : "Place Order"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
