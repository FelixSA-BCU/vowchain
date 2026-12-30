import "viem/window";
import { createWalletClient, custom, type Address } from "viem";
import { sepolia } from "viem/chains";

export async function connectMetaMask(): Promise<Address> {
  
  const provider = window.ethereum;

  if (!provider) {
    throw new Error("MetaMask is not installed.");
  }

  const chainId = await provider.request({
    method: "eth_chainId",
  });

  if (Number(chainId) !== sepolia.id) {
    throw new Error("Please switch MetaMask to Ethereum Sepolia.");
  }

  const walletClient = createWalletClient({
    chain: sepolia,
    transport: custom(provider),
  });

  const [address] = await walletClient.requestAddresses();

  if (!address) {
    throw new Error("No wallet account selected.");
  }

  return address;
}
