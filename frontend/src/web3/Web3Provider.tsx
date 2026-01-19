import { createWeb3Modal } from '@web3modal/wagmi/react'
import { defaultWagmiConfig } from '@web3modal/wagmi/react/config'

import { WagmiConfig } from 'wagmi'
import { mainnet, polygon, base } from 'wagmi/chains'

// 1. Get projectId at https://cloud.walletconnect.com
const projectId = import.meta.env.VITE_WALLET_CONNECT_PROJECT_ID || 'YOUR_PROJECT_ID'

// 2. Create wagmiConfig
const metadata = {
    name: 'Blinkit Dapp',
    description: 'Decentralized Grocery Delivery',
    url: 'https://blinkit-dapp.com',
    icons: ['https://avatars.githubusercontent.com/u/37784886']
}

const chains = [mainnet, polygon, base]
const config = defaultWagmiConfig({
    chains,
    projectId,
    metadata,
})

// 3. Create modal
createWeb3Modal({ wagmiConfig: config, projectId, chains })

export function Web3Provider({ children }: { children: React.ReactNode }) {
    return (
        <WagmiConfig config={config}>
            {children}
        </WagmiConfig>
    )
}
