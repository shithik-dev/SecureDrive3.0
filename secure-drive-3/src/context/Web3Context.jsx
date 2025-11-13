import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import Web3 from 'web3';

const Web3Context = createContext(null);

const connectToMetaMask = async () => {
  if (!window.ethereum) {
    throw new Error('MetaMask is not installed. Install it to continue.');
  }

  const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
  return accounts;
};

export const Web3Provider = ({ children }) => {
  const [web3, setWeb3] = useState(null);
  const [account, setAccount] = useState(null);
  const [networkId, setNetworkId] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState(null);

  const handleAccountsChanged = useCallback(
    (accounts) => {
      if (!accounts?.length) {
        setAccount(null);
        setWeb3(null);
        return;
      }
      setAccount(Web3.utils.toChecksumAddress(accounts[0]));
      setWeb3(new Web3(window.ethereum));
    },
    [setAccount],
  );

  const handleChainChanged = useCallback(() => {
    window.location.reload();
  }, []);

  const connectWallet = useCallback(async () => {
    setIsConnecting(true);
    setError(null);
    try {
      const accounts = await connectToMetaMask();
      handleAccountsChanged(accounts);
      const id = await window.ethereum.request({ method: 'eth_chainId' });
      setNetworkId(Web3.utils.hexToNumber(id));
    } catch (err) {
      console.error('MetaMask connection error:', err);
      setError(err.message || 'Failed to connect wallet.');
    } finally {
      setIsConnecting(false);
    }
  }, [handleAccountsChanged]);

  useEffect(() => {
    if (!window.ethereum) {
      return undefined;
    }

    window.ethereum.request({ method: 'eth_accounts' }).then((accounts) => {
      if (accounts.length) {
        handleAccountsChanged(accounts);
        window.ethereum
          .request({ method: 'eth_chainId' })
          .then((id) => setNetworkId(Web3.utils.hexToNumber(id)))
          .catch((err) => console.error('Failed to fetch chain ID', err));
      }
    });

    window.ethereum.on('accountsChanged', handleAccountsChanged);
    window.ethereum.on('chainChanged', handleChainChanged);

    return () => {
      window.ethereum?.removeListener('accountsChanged', handleAccountsChanged);
      window.ethereum?.removeListener('chainChanged', handleChainChanged);
    };
  }, [handleAccountsChanged, handleChainChanged]);

  const value = useMemo(
    () => ({
      web3,
      account,
      networkId,
      connectWallet,
      isConnecting,
      error,
      isMetaMaskInstalled: Boolean(window.ethereum),
    }),
    [web3, account, networkId, connectWallet, isConnecting, error],
  );

  return <Web3Context.Provider value={value}>{children}</Web3Context.Provider>;
};

export const useWeb3 = () => {
  const context = useContext(Web3Context);
  if (!context) {
    throw new Error('useWeb3 must be used within a Web3Provider');
  }
  return context;
};

