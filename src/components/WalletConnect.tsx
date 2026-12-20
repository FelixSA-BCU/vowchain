
import { useEffect, useState } from "react";
import { connectMetaMask } from "../utils/connectWallet";

export default function WalletConnect() {
  const [address, setAddress] = useState("");
  const [error, setError] = useState("");
  const [isConnecting, setIsConnecting] = useState(false);

useEffect(() => {
  const provider = window.ethereum;

  if (!provider) return;

  function handleChainChanged(chainId: string) {
    // Clear the previous wallet connection
    setAddress("");

    if (Number(chainId) !== 11155111) {
      setError("Please switch MetaMask to Ethereum Sepolia.");
    } else {
      setError("Network changed. Please reconnect your wallet.");
    }
  }

  function handleAccountsChanged(accounts: string[]) {
    // Clear the previous wallet connection
    setAddress("");

    if (accounts.length === 0) {
      setError("Wallet disconnected. Please connect again.");
    } else {
      setError("MetaMask account changed. Please reconnect your wallet.");
    }
  }

  provider.on("chainChanged", handleChainChanged);
  provider.on("accountsChanged", handleAccountsChanged);

  return () => {
    provider.removeListener("chainChanged", handleChainChanged);
    provider.removeListener("accountsChanged", handleAccountsChanged);
  };
}, []);

  async function handleConnect() {
    setError("");
    setIsConnecting(true);

    try {
      const walletAddress = await connectMetaMask();
      setAddress(walletAddress);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to connect wallet."
      );
    } finally {
      setIsConnecting(false);
    }
  }

  async function handleDisconnect() {
    setError("");

    const provider = window.ethereum;

    if (!provider) {
      setError("MetaMask is not available.");
      return;
    }

    try {
      await provider.request({
        method: "wallet_revokePermissions",
        params: [{ eth_accounts: {} }],
      });

      setAddress("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to disconnect wallet."
      );
    }
  }

  return (
    <div>
      <h2>MetaMask Wallet</h2>

      {!address ? (
        <button
          onClick={handleConnect}
          disabled={isConnecting}
        >
          {isConnecting ? "Connecting..." : "Connect Wallet"}
        </button>
      ) : (
        <div>
          <p>Wallet authorized for VowChain:</p>
          <p style={{ overflowWrap: "anywhere" }}>
            {address}
          </p>
            <button onClick={handleDisconnect}>
              Disconnect Wallet
            </button>
        </div>
      )}

      {error && <p role="alert">{error}</p>}
    </div>
  );
}
