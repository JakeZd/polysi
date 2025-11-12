'use client';

/**
 * Web3Provider - Configuration for Web3Modal wallet connection
 * Supports MetaMask, WalletConnect, Coinbase Wallet, and more
 */

import { createWeb3Modal, defaultConfig } from '@web3modal/ethers/react';
import { ReactNode } from 'react';

// 1. Get projectId from https://cloud.walletconnect.com
const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID;

// 2. Set chains - Ethereum Mainnet and Polygon
const mainnet = {
  chainId: 1,
  name: 'Ethereum',
  currency: 'ETH',
  explorerUrl: 'https://etherscan.io',
  rpcUrl: 'https://eth.llamarpc.com' // Free public RPC
};

const polygon = {
  chainId: 137,
  name: 'Polygon',
  currency: 'MATIC',
  explorerUrl: 'https://polygonscan.com',
  rpcUrl: 'https://polygon.llamarpc.com' // Free public RPC
};

// 3. Create a metadata object
const metadata = {
  name: 'PolySynapse',
  description: 'AI-Powered Prediction Markets on Polymarket',
  url: typeof window !== 'undefined' ? window.location.origin : 'https://polysynapse.ai',
  icons: ['https://avatars.githubusercontent.com/u/37784886']
};

// 4. Create Ethers config
const ethersConfig = defaultConfig({
  metadata,
  enableEIP6963: true, // Enable EIP-6963 for better wallet detection
  enableInjected: true, // Enable injected wallets (MetaMask, Rabby, etc.)
  enableCoinbase: true, // Enable Coinbase Wallet
  rpcUrl: 'https://eth.llamarpc.com', // Free public RPC for read-only operations
  defaultChainId: 1,
});

// 5. Create a Web3Modal instance only if projectId is valid
// This prevents initialization errors when environment variables are not set
if (projectId && projectId !== 'placeholder_get_real_id_from_walletconnect') {
  try {
    createWeb3Modal({
      ethersConfig,
      chains: [mainnet, polygon],
      projectId,
      enableAnalytics: false,
      themeMode: 'dark',
      themeVariables: {
        '--w3m-accent': '#6366f1',
        '--w3m-border-radius-master': '4px',
      }
    });
  } catch (error) {
    console.warn('Web3Modal initialization failed:', error);
    console.warn('Wallet connection will not be available. Please set NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID in .env.local');
  }
} else {
  console.warn('WalletConnect Project ID not configured. Get yours at https://cloud.walletconnect.com');
  console.warn('Wallet connection features will be limited.');
}

export function Web3Provider({ children }: { children: ReactNode }) {
  return children;
}
