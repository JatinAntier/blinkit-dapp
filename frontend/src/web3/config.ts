import { createConfig, http } from "wagmi";
import { mainnet, sepolia, polygon, polygonMumbai, hardhat } from "wagmi/chains";
import { injected, walletConnect } from "wagmi/connectors";
import { defineChain } from "viem";

export const qubeticsTestnet = defineChain({
    id: 9029,
    name: 'Qubetics Testnet',
    nativeCurrency: { name: 'Qubetics', symbol: 'TICS', decimals: 18 },
    rpcUrls: {
        default: { http: ['https://rpc-testnet.qubetics.work/'] },
    },
    blockExplorers: {
        default: { name: 'Qubetics Explorer', url: 'https://explorer.qubetics.work' },
    },
    testnet: true,
});

const projectId = import.meta.env.VITE_WALLETCONNECT_PROJECT_ID || "";

export const config = createConfig({
    chains: [qubeticsTestnet, hardhat, sepolia, polygonMumbai, polygon, mainnet],
    connectors: [
        injected(),
        walletConnect({
            projectId,
            showQrModal: true,
        }),
    ],
    transports: {
        [qubeticsTestnet.id]: http(),
        [hardhat.id]: http("http://127.0.0.1:8545"),
        [sepolia.id]: http(),
        [polygonMumbai.id]: http(),
        [polygon.id]: http(),
        [mainnet.id]: http(),
    },
});
