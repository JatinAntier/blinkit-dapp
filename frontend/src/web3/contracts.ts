export const CONTRACT_ADDRESSES: Record<number, {
    vendorRegistry: `0x${string}`;
    productRegistry: `0x${string}`;
    orderManager: `0x${string}`;
    platformTreasury: `0x${string}`;
}> = {
    // Qubetics Testnet
    9029: {
        vendorRegistry: "0x97fc1236ce8f3C8d578AEE0496aF3EA8aEF5adE9" as `0x${string}`,
        productRegistry: "0x12Bd8331f229f8BeaDF0B69dE2962cA630621dB2" as `0x${string}`,
        orderManager: "0x568fb54A4EeeF9AECDd77dBe1cAe0c43AF61A0aE" as `0x${string}`,
        platformTreasury: "0x60111C06cfe8Ab133cB251dFF28676502fbf7A3E" as `0x${string}`,
    },
    // Hardhat local
    31337: {
        vendorRegistry: "0x5FbDB2315678afecb367f032d93F642f64180aa3" as `0x${string}`,
        productRegistry: "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512" as `0x${string}`,
        orderManager: "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0" as `0x${string}`,
        platformTreasury: "0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9" as `0x${string}`,
    },
    // Sepolia
    11155111: {
        vendorRegistry: "0x0000000000000000000000000000000000000000" as `0x${string}`,
        productRegistry: "0x0000000000000000000000000000000000000000" as `0x${string}`,
        orderManager: "0x0000000000000000000000000000000000000000" as `0x${string}`,
        platformTreasury: "0x0000000000000000000000000000000000000000" as `0x${string}`,
    },
    // Mumbai
    80001: {
        vendorRegistry: "0x0000000000000000000000000000000000000000" as `0x${string}`,
        productRegistry: "0x0000000000000000000000000000000000000000" as `0x${string}`,
        orderManager: "0x0000000000000000000000000000000000000000" as `0x${string}`,
        platformTreasury: "0x0000000000000000000000000000000000000000" as `0x${string}`,
    },
};

export const getContractAddresses = (chainId: number) => {
    return CONTRACT_ADDRESSES[chainId] || CONTRACT_ADDRESSES[31337];
};
