'use client';

/**
 * useWeb3Wallet - Custom hook for Web3 wallet operations
 * Handles wallet connection, signing, and integration with our auth system
 */

import { useWeb3Modal, useWeb3ModalAccount, useWeb3ModalProvider } from '@web3modal/ethers/react';
import { BrowserProvider } from 'ethers';
import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { authApi } from '@/api';
import { useAuthStore } from '@/store/authStore.base';

export function useWeb3Wallet() {
  const [web3ModalAvailable, setWeb3ModalAvailable] = useState(true);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const login = useAuthStore((state) => state.login);

  // Try to use Web3Modal hooks, but handle if they're not available
  let open: any = null;
  let address: string | undefined = undefined;
  let isConnected = false;
  let walletProvider: any = null;

  try {
    const modal = useWeb3Modal();
    const account = useWeb3ModalAccount();
    const provider = useWeb3ModalProvider();

    open = modal.open;
    address = account.address;
    isConnected = account.isConnected;
    walletProvider = provider.walletProvider;
  } catch (error) {
    // Web3Modal not initialized - this is okay, we'll handle it gracefully
    if (web3ModalAvailable) {
      console.warn('Web3Modal hooks not available:', error);
      setWeb3ModalAvailable(false);
    }
  }

  /**
   * Connect wallet and authenticate with backend
   */
  const connectAndAuth = async () => {
    try {
      setIsAuthenticating(true);

      // Check if Web3Modal is available
      if (!web3ModalAvailable || !open) {
        throw new Error('Wallet connection not available. Please configure NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID in .env.local');
      }

      // Step 1: Open Web3Modal to connect wallet if not connected
      if (!isConnected) {
        toast.loading('Opening wallet selector...', { id: 'auth' });
        await open();
        // Wait for connection to establish
        await new Promise(resolve => setTimeout(resolve, 1500));
      }

      // Step 2: Verify we have the connected address and provider
      // We need to get fresh values after connection
      let currentAddress = address;
      let currentProvider = walletProvider;

      // If still no address after connecting, wait a bit more
      if (!currentAddress && isConnected) {
        await new Promise(resolve => setTimeout(resolve, 1000));
        currentAddress = address;
        currentProvider = walletProvider;
      }

      if (!currentAddress) {
        throw new Error('No wallet address found. Please make sure your wallet is connected.');
      }

      if (!currentProvider) {
        throw new Error('No wallet provider found. Please reconnect your wallet.');
      }

      // Step 3: Request message to sign from backend
      toast.loading('Requesting signature...', { id: 'auth' });
      const { message } = await authApi.generateMessage(currentAddress);

      // Step 4: Sign the message with the wallet
      toast.loading('Please sign the message in your wallet...', { id: 'auth' });

      // Create provider without making RPC calls
      const ethersProvider = new BrowserProvider(currentProvider, 'any');
      const signer = await ethersProvider.getSigner();
      const signature = await signer.signMessage(message);

      // Step 5: Verify signature with backend
      toast.loading('Verifying signature...', { id: 'auth' });
      const response = await authApi.verifySignature(currentAddress, signature, message);

      // Step 6: Store auth data
      login(response.token, response.user);

      toast.success(
        response.user.isNew ? 'Welcome to PolySynapse!' : 'Welcome back!',
        { id: 'auth' }
      );

      return response;
    } catch (error: any) {
      console.error('Auth error:', error);

      // Handle user rejection
      if (error.code === 'ACTION_REJECTED' || error.code === 4001) {
        toast.error('Signature rejected. Click the button to try again.', { id: 'auth' });
      } else if (error.code === 'UNKNOWN_ERROR' || error.code === -32603) {
        toast.error('Network error. Please try again or switch networks.', { id: 'auth' });
      } else if (error.message?.includes('could not coalesce error')) {
        toast.error('Network connection issue. Please try again.', { id: 'auth' });
      } else {
        toast.error(error.message || 'Authentication failed. Please try again.', { id: 'auth' });
      }

      throw error;
    } finally {
      setIsAuthenticating(false);
    }
  };

  /**
   * Just open the wallet modal without auth
   */
  const openWalletModal = async () => {
    try {
      if (!web3ModalAvailable || !open) {
        toast.error('Wallet connection not available. Please configure WalletConnect Project ID.');
        return;
      }
      await open();
    } catch (error) {
      console.error('Failed to open wallet modal:', error);
      toast.error('Failed to open wallet selector');
    }
  };

  /**
   * Sign a message for check-in
   */
  const signCheckin = async () => {
    try {
      if (!address || !isConnected) {
        throw new Error('Wallet not connected');
      }

      if (!walletProvider) {
        throw new Error('No wallet provider found');
      }

      // Create check-in message
      const message = `PolySynapse Daily Check-in\nDate: ${new Date().toISOString().split('T')[0]}\nWallet: ${address}`;

      // Sign the message
      const ethersProvider = new BrowserProvider(walletProvider, 'any');
      const signer = await ethersProvider.getSigner();
      const signature = await signer.signMessage(message);

      return { message, signature };
    } catch (error: any) {
      console.error('Check-in signature error:', error);

      // Handle user rejection
      if (error.code === 'ACTION_REJECTED' || error.code === 4001) {
        toast.error('Signature rejected');
      } else {
        toast.error(error.message || 'Failed to sign check-in message');
      }

      throw error;
    }
  };

  /**
   * Disconnect wallet and logout
   */
  const disconnect = async () => {
    try {
      const { logout } = useAuthStore.getState();

      // Logout from our auth system
      logout();

      // Disconnect from Web3Modal
      await open({ view: 'Account' });

      toast.success('Wallet disconnected');
    } catch (error) {
      console.error('Failed to disconnect:', error);
      toast.error('Failed to disconnect wallet');
    }
  };

  return {
    // State
    address,
    isConnected,
    isAuthenticating,
    web3ModalAvailable,

    // Actions
    connectAndAuth,
    openWalletModal,
    open: openWalletModal,
    signCheckin,
    disconnect,
  };
}
