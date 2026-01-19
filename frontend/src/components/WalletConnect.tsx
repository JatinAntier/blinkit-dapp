import { useAccount, useConnect, useDisconnect } from "wagmi";
import { injected, walletConnect } from "wagmi/connectors";

export const WalletConnect = () => {
    const { address, isConnected } = useAccount();
    const { connect } = useConnect();
    const { disconnect } = useDisconnect();

    const handleConnectMetaMask = () => {
        connect({ connector: injected() });
    };

    const handleConnectWalletConnect = () => {
        console.log(import.meta.env.VITE_WALLETCONNECT_PROJECT_ID);
        const projectId = import.meta.env.VITE_WALLETCONNECT_PROJECT_ID || "";
        connect({
            connector: walletConnect({
                projectId,
                showQrModal: true,
            }),
        });
    };

    if (isConnected && address) {
        return (
            <div className="wallet-connected">
                <div className="wallet-address">
                    {address.slice(0, 6)}...{address.slice(-4)}
                </div>
                <button onClick={() => disconnect()} className="btn-disconnect">
                    Disconnect
                </button>
            </div>
        );
    }

    return (
        <div className="wallet-connect">
            <h2>Connect Your Wallet</h2>
            <div className="wallet-options">
                <button onClick={handleConnectMetaMask} className="btn-wallet">
                    <span>🦊</span>
                    <span>MetaMask</span>
                </button>
                <button onClick={handleConnectWalletConnect} className="btn-wallet">
                    <span>🔗</span>
                    <span>WalletConnect</span>
                </button>
            </div>
        </div>
    );
};
