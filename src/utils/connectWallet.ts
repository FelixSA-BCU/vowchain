
import "viem/window";
import { createWalletClient, custom, type Address } from "viem";
import { sepolia } from "viem/chains";

export async function connectMetaMask(): Promise<Address> {
  // Check that MetaMask is installed
  const provider = window.ethereum;

  if (!provider) {
    throw new Error("MetaMask is not installed.");
  }

  // Check that MetaMask is connected to Sepolia
  const chainId = await provider.request({
    method: "eth_chainId",
  });

  if (Number(chainId) !== sepolia.id) {
    throw new Error("Please switch MetaMask to Ethereum Sepolia.");
  }

  // Create a wallet client using MetaMask
  const walletClient = createWalletClient({
    chain: sepolia,
    transport: custom(provider),
  });

  // Request permission to connect
  const [address] = await walletClient.requestAddresses();

  if (!address) {
    throw new Error("No wallet account selected.");
  }

  return address;
}
